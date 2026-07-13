/* =========================================================
   PULSE TM — SCRIPT PRINCIPAL
   Animations, année automatique et comportements généraux
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const currentYearElement = document.querySelector("#current-year");
    const revealElements = document.querySelectorAll(".reveal");
    const quoteButtons = document.querySelectorAll(
        ".quote-type-button[data-quote-choice]"
    );
    const quoteRadioInputs = document.querySelectorAll(
        'input[name="type_devis"]'
    );

    /**
     * Affiche automatiquement l’année actuelle dans le footer.
     */
    function setCurrentYear() {
        if (!currentYearElement) {
            return;
        }

        currentYearElement.textContent = new Date().getFullYear();
    }

    /**
     * Active les animations d’apparition au défilement.
     */
    function initializeRevealAnimations() {
        if (!revealElements.length) {
            return;
        }

        if (!("IntersectionObserver" in window)) {
            revealElements.forEach((element) => {
                element.classList.add("is-visible");
            });

            return;
        }

        const observer = new IntersectionObserver(
            (entries, currentObserver) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) {
                        return;
                    }

                    entry.target.classList.add("is-visible");
                    currentObserver.unobserve(entry.target);
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        revealElements.forEach((element) => {
            observer.observe(element);
        });
    }

    /**
     * Renvoie la valeur du devis correspondant au bouton du hero.
     */
    function getQuoteValueFromChoice(choice) {
        const values = {
            urgent: "Devis urgent",
            "48h": "Devis moins de 48 heures",
            standard: "Devis standard"
        };

        return values[choice] ?? "";
    }

    /**
     * Met à jour les boutons situés dans le hero.
     */
    function updateHeroQuoteButtons(selectedChoice) {
        quoteButtons.forEach((button) => {
            const isSelected =
                button.dataset.quoteChoice === selectedChoice;

            button.classList.toggle("active", isSelected);
            button.setAttribute(
                "aria-pressed",
                String(isSelected)
            );
        });
    }

    /**
     * Met à jour les cartes de choix dans le formulaire.
     */
    function updateFormQuoteChoices(selectedValue) {
        quoteRadioInputs.forEach((input) => {
            const label = input.closest(".quote-choice");
            const isSelected = input.value === selectedValue;

            input.checked = isSelected;
            label?.classList.toggle("active", isSelected);
        });
    }

    /**
     * Sélectionne le devis choisi dans le hero,
     * puis descend jusqu’au formulaire.
     */
    function handleHeroQuoteButtonClick(event) {
        const button = event.currentTarget;
        const selectedChoice = button.dataset.quoteChoice;
        const selectedValue = getQuoteValueFromChoice(selectedChoice);

        if (!selectedChoice || !selectedValue) {
            return;
        }

        updateHeroQuoteButtons(selectedChoice);
        updateFormQuoteChoices(selectedValue);

        const quoteSection = document.querySelector("#devis");
        const header = document.querySelector(".site-header");

        if (!quoteSection) {
            return;
        }

        const headerHeight = header?.offsetHeight ?? 0;
        const targetPosition =
            quoteSection.getBoundingClientRect().top +
            window.scrollY -
            headerHeight +
            2;

        window.scrollTo({
            top: targetPosition,
            behavior: "smooth"
        });
    }

    /**
     * Synchronise le choix du formulaire avec les boutons du hero.
     */
    function handleQuoteRadioChange(event) {
        const selectedInput = event.currentTarget;
        const selectedValue = selectedInput.value;

        const choiceByValue = {
            "Devis urgent": "urgent",
            "Devis moins de 48 heures": "48h",
            "Devis standard": "standard"
        };

        const selectedChoice = choiceByValue[selectedValue];

        document.querySelectorAll(".quote-choice").forEach((label) => {
            const input = label.querySelector(
                'input[name="type_devis"]'
            );

            label.classList.toggle(
                "active",
                Boolean(input?.checked)
            );
        });

        if (selectedChoice) {
            updateHeroQuoteButtons(selectedChoice);
        }
    }

    /**
     * Définit une date minimale dans le formulaire
     * pour éviter de choisir une date déjà passée.
     */
    function setMinimumTransportDate() {
        const dateInput = document.querySelector("#date-transport");

        if (!dateInput) {
            return;
        }

        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());

        const minimumDate = now
            .toISOString()
            .slice(0, 16);

        dateInput.min = minimumDate;
    }

    /**
     * Masque le texte de remplacement du logo
     * quand l’image du logo est bien chargée.
     */
    function manageLogoFallbacks() {
        document.querySelectorAll(".brand").forEach((brand) => {
            const image = brand.querySelector(".brand-logo");
            const fallback = brand.querySelector(
                ".brand-text-fallback"
            );

            if (!image || !fallback) {
                return;
            }

            function showImage() {
                fallback.style.display = "none";
                image.style.display = "block";
            }

            function showFallback() {
                image.style.display = "none";
                fallback.style.display = "flex";
            }

            if (image.complete) {
                if (image.naturalWidth > 0) {
                    showImage();
                } else {
                    showFallback();
                }
            }

            image.addEventListener("load", showImage);
            image.addEventListener("error", showFallback);
        });
    }

    /**
     * Ajoute une protection légère contre les doubles clics
     * sur les boutons de soumission.
     */
    function preventRapidSubmitClicks() {
        document
            .querySelectorAll(".form-submit-button")
            .forEach((button) => {
                button.addEventListener("dblclick", (event) => {
                    event.preventDefault();
                });
            });
    }

    quoteButtons.forEach((button) => {
        button.setAttribute("aria-pressed", "false");

        button.addEventListener(
            "click",
            handleHeroQuoteButtonClick
        );
    });

    quoteRadioInputs.forEach((input) => {
        input.addEventListener(
            "change",
            handleQuoteRadioChange
        );
    });

    setCurrentYear();
    initializeRevealAnimations();
    setMinimumTransportDate();
    manageLogoFallbacks();
    preventRapidSubmitClicks();

    updateHeroQuoteButtons("urgent");
    updateFormQuoteChoices("Devis urgent");
});