(() => {
    const nav = document.querySelector('#cs-navigation');
    const navToggle = nav?.querySelector('.cs-toggle');
    const navList = nav?.querySelector('.cs-ul');
    const body = document.body;

    function setNavOpen(isOpen) {
        if (!nav || !navToggle || !navList) return;

        navToggle.classList.toggle('cs-active', isOpen);
        nav.classList.toggle('cs-active', isOpen);
        body.classList.toggle('cs-open', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
        navList.setAttribute('aria-expanded', String(isOpen));
    }

    navToggle?.addEventListener('click', () => {
        setNavOpen(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    function sectionForPath(pathname) {
        const sectionId = pathname.replace(/^\/+|\/+$/g, '') || 'home';
        return document.getElementById(sectionId);
    }

    function scrollToCurrentSection(behavior = 'smooth') {
        const section = sectionForPath(window.location.pathname);
        section?.scrollIntoView({ behavior });
    }

    document.querySelectorAll('a[href^="/"]').forEach(link => {
        link.addEventListener('click', event => {
            const section = sectionForPath(link.pathname);
            if (!section) return;

            event.preventDefault();
            setNavOpen(false);
            section.scrollIntoView({ behavior: 'smooth' });

            // Local file URLs may not allow pushState; scrolling should still work.
            if (window.location.protocol !== 'file:') {
                try {
                    window.history.pushState(null, '', link.pathname);
                } catch (error) {
                    // Keep section navigation working if the URL cannot be updated.
                }
            }
        });
    });

    window.addEventListener('popstate', () => {
        scrollToCurrentSection('auto');
    });

    if (window.location.pathname !== '/') {
        scrollToCurrentSection('auto');
    }

    const heroVideo = document.querySelector('#hero-video');
    if (heroVideo) {
        const revealHeroVideo = () => heroVideo.classList.add('is-playing');
        heroVideo.addEventListener('playing', revealHeroVideo, { once: true });
        if (!heroVideo.paused && heroVideo.readyState >= 2) revealHeroVideo();
    }

    const year = document.querySelector('#year');
    if (year) year.textContent = new Date().getFullYear();

    if (nav) {
        let idleTimer;
        let mouseMoveDebounce;

        function startIdleTimer() {
            window.clearTimeout(idleTimer);
            idleTimer = window.setTimeout(() => {
                if (!nav.classList.contains('cs-active')) {
                    nav.classList.add('cs-hidden');
                }
            }, 2000);
        }

        function showNav() {
            nav.classList.remove('cs-hidden');
            startIdleTimer();
        }

        function onMouseMove() {
            nav.classList.remove('cs-hidden');
            window.clearTimeout(mouseMoveDebounce);
            mouseMoveDebounce = window.setTimeout(startIdleTimer, 200);
        }

        ['scroll', 'touchstart', 'touchmove', 'keydown', 'click', 'pointerdown'].forEach(event => {
            window.addEventListener(event, showNav, { passive: true });
        });

        window.addEventListener('mousemove', onMouseMove, { passive: true });
        startIdleTimer();
    }
})();

// Direct file previews need the filename that the web server normally resolves.
if (window.location.protocol === 'file:') {
    document.querySelectorAll('a[data-local-href]').forEach(link => {
        link.href = link.dataset.localHref;
    });
}
