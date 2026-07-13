/* =========================================================
   PULSE TM — NAVIGATION
   Menu mobile, liens actifs et défilement fluide
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;
    const header = document.querySelector(".site-header");
    const menuButton = document.querySelector(".mobile-menu-button");
    const navigation = document.querySelector(".main-navigation");
    const navigationLinks = document.querySelectorAll(".navigation-link");

    /**
     * Ouvre ou ferme le menu mobile.
     */
    function toggleMobileMenu() {
        if (!menuButton || !navigation) {
            return;
        }

        const isOpen = navigation.classList.toggle("is-open");

        menuButton.classList.toggle("is-active", isOpen);
        menuButton.setAttribute("aria-expanded", String(isOpen));
        body.classList.toggle("menu-open", isOpen);
    }

    /**
     * Ferme le menu mobile.
     */
    function closeMobileMenu() {
        if (!menuButton || !navigation) {
            return;
        }

        navigation.classList.remove("is-open");
        menuButton.classList.remove("is-active");
        menuButton.setAttribute("aria-expanded", "false");
        body.classList.remove("menu-open");
    }

    /**
     * Ajoute un style plus compact au header lors du défilement.
     */
    function updateHeaderOnScroll() {
        if (!header) {
            return;
        }

        header.classList.toggle("is-scrolled", window.scrollY > 20);
    }

    /**
     * Met en évidence le lien correspondant à la section visible.
     */
    function updateActiveNavigationLink() {
        const sections = document.querySelectorAll("main section[id]");

        if (!sections.length || !navigationLinks.length) {
            return;
        }

        const scrollPosition = window.scrollY + 150;
        let currentSectionId = "accueil";

        sections.forEach((section) => {
            if (scrollPosition >= section.offsetTop) {
                currentSectionId = section.id;
            }
        });

        navigationLinks.forEach((link) => {
            const targetId = link.getAttribute("href")?.replace("#", "");

            link.classList.toggle(
                "active",
                targetId === currentSectionId
            );
        });
    }

    /**
     * Défile vers une ancre en tenant compte du header fixe.
     */
    function handleAnchorClick(event) {
        const link = event.currentTarget;
        const href = link.getAttribute("href");

        if (!href || !href.startsWith("#")) {
            return;
        }

        const target = document.querySelector(href);

        if (!target) {
            return;
        }

        event.preventDefault();

        const headerHeight = header?.offsetHeight ?? 0;
        const targetPosition =
            target.getBoundingClientRect().top +
            window.scrollY -
            headerHeight +
            2;

        window.scrollTo({
            top: targetPosition,
            behavior: "smooth"
        });

        closeMobileMenu();
    }

    menuButton?.addEventListener("click", toggleMobileMenu);

    navigationLinks.forEach((link) => {
        link.addEventListener("click", handleAnchorClick);
    });

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        if (!link.classList.contains("navigation-link")) {
            link.addEventListener("click", handleAnchorClick);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMobileMenu();
        }
    });

    document.addEventListener("click", (event) => {
        if (!navigation || !menuButton) {
            return;
        }

        const clickedInsideNavigation = navigation.contains(event.target);
        const clickedMenuButton = menuButton.contains(event.target);

        if (
            navigation.classList.contains("is-open") &&
            !clickedInsideNavigation &&
            !clickedMenuButton
        ) {
            closeMobileMenu();
        }
    });

    window.addEventListener("scroll", () => {
        updateHeaderOnScroll();
        updateActiveNavigationLink();
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 980) {
            closeMobileMenu();
        }
    });

    updateHeaderOnScroll();
    updateActiveNavigationLink();
});