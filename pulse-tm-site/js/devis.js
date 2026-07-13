/* =========================================================
   PULSE TM — FORMULAIRE DE DEVIS
   Validation et préparation de la demande par e-mail
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("#quote-form");
    const submitButton = document.querySelector(".form-submit-button");
    const statusMessage = document.querySelector("#form-status-message");

    if (!form || !submitButton || !statusMessage) {
        return;
    }

    const requiredFields = [
        {
            selector: "#nom",
            message: "Veuillez renseigner votre nom."
        },
        {
            selector: "#telephone",
            message: "Veuillez renseigner votre numéro de téléphone."
        },
        {
            selector: "#email",
            message: "Veuillez renseigner une adresse e-mail valide."
        },
        {
            selector: "#adresse-depart",
            message: "Veuillez renseigner l’adresse de départ."
        },
        {
            selector: "#adresse-arrivee",
            message: "Veuillez renseigner l’adresse d’arrivée."
        },
        {
            selector: "#marchandise",
            message: "Veuillez préciser la nature de la marchandise."
        },
        {
            selector: "#poids",
            message: "Veuillez indiquer le poids, ou 0 pour des documents."
        },
        {
            selector: "#dimensions",
            message: "Veuillez indiquer les dimensions, ou 0 pour des documents."
        },
        {
            selector: "#date-transport",
            message: "Veuillez sélectionner une date et une heure."
        }
    ];

    /**
     * Affiche un message général sous le bouton.
     */
    function showStatus(message, type = "") {
        statusMessage.textContent = message;
        statusMessage.className = "form-status-message";

        if (type) {
            statusMessage.classList.add(type);
        }
    }

    /**
     * Récupère le groupe parent d’un champ.
     */
    function getFieldContainer(field) {
        return field.closest(".form-group") || field.parentElement;
    }

    /**
     * Affiche une erreur sous un champ.
     */
    function setFieldError(field, message) {
        const container = getFieldContainer(field);
        const errorElement = container?.querySelector(".field-error");

        container?.classList.add("has-error");
        container?.classList.remove("has-success");

        if (errorElement) {
            errorElement.textContent = message;
        }

        field.setAttribute("aria-invalid", "true");
    }

    /**
     * Retire l’erreur d’un champ.
     */
    function clearFieldError(field) {
        const container = getFieldContainer(field);
        const errorElement = container?.querySelector(".field-error");

        container?.classList.remove("has-error");

        if (errorElement) {
            errorElement.textContent = "";
        }

        field.removeAttribute("aria-invalid");
    }

    /**
     * Marque visuellement un champ valide.
     */
    function setFieldSuccess(field) {
        const container = getFieldContainer(field);

        container?.classList.remove("has-error");
        container?.classList.add("has-success");
        field.removeAttribute("aria-invalid");
    }

    /**
     * Vérifie le format de l’adresse e-mail.
     */
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    /**
     * Vérifie le format du téléphone.
     */
    function isValidPhone(phone) {
        const cleanedPhone = phone.replace(/[\s.-]/g, "");

        return /^(?:\+33|0)[1-9]\d{8}$/.test(cleanedPhone);
    }

    /**
     * Vérifie qu’une date sélectionnée n’est pas passée.
     */
    function isFutureDate(value) {
        if (!value) {
            return false;
        }

        const selectedDate = new Date(value);

        return selectedDate.getTime() >= Date.now() - 60000;
    }

    /**
     * Vérifie un champ précis.
     */
    function validateField(field, defaultMessage = "") {
        clearFieldError(field);

        const value = field.value.trim();

        if (field.hasAttribute("required") && value === "") {
            setFieldError(field, defaultMessage || "Ce champ est obligatoire.");
            return false;
        }

        if (field.type === "email" && value && !isValidEmail(value)) {
            setFieldError(
                field,
                "Le format de l’adresse e-mail n’est pas valide."
            );
            return false;
        }

        if (field.type === "tel" && value && !isValidPhone(value)) {
            setFieldError(
                field,
                "Le numéro de téléphone doit contenir 10 chiffres."
            );
            return false;
        }

        if (field.id === "poids" && value !== "") {
            const weight = Number(value);

            if (Number.isNaN(weight) || weight < 0) {
                setFieldError(
                    field,
                    "Le poids doit être égal ou supérieur à 0."
                );
                return false;
            }
        }

        if (field.id === "date-transport" && !isFutureDate(value)) {
            setFieldError(
                field,
                "La date et l’heure doivent être ultérieures à maintenant."
            );
            return false;
        }

        if (value !== "") {
            setFieldSuccess(field);
        }

        return true;
    }

    /**
     * Vérifie le consentement.
     */
    function validateConsent() {
        const consentInput = form.querySelector("#consentement");
        const consentContainer = consentInput?.closest(".form-consent");
        const errorElement = consentContainer?.querySelector(".field-error");

        if (!consentInput) {
            return true;
        }

        if (!consentInput.checked) {
            consentContainer?.classList.add("has-error");

            if (errorElement) {
                errorElement.textContent =
                    "Vous devez accepter l’utilisation de vos informations.";
            }

            return false;
        }

        consentContainer?.classList.remove("has-error");

        if (errorElement) {
            errorElement.textContent = "";
        }

        return true;
    }

    /**
     * Vérifie tout le formulaire.
     */
    function validateForm() {
        let isFormValid = true;
        let firstInvalidField = null;

        requiredFields.forEach(({ selector, message }) => {
            const field = form.querySelector(selector);

            if (!field) {
                return;
            }

            const fieldIsValid = validateField(field, message);

            if (!fieldIsValid) {
                isFormValid = false;

                if (!firstInvalidField) {
                    firstInvalidField = field;
                }
            }
        });

        if (!validateConsent()) {
            isFormValid = false;

            if (!firstInvalidField) {
                firstInvalidField = form.querySelector("#consentement");
            }
        }

        if (firstInvalidField) {
            firstInvalidField.focus({
                preventScroll: true
            });

            firstInvalidField.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }

        return isFormValid;
    }

    /**
     * Formate la date de transport en français.
     */
    function formatTransportDate(value) {
        if (!value) {
            return "Non précisée";
        }

        const date = new Date(value);

        return new Intl.DateTimeFormat("fr-FR", {
            dateStyle: "full",
            timeStyle: "short"
        }).format(date);
    }

    /**
     * Nettoie une valeur avant insertion dans le message.
     */
    function cleanValue(value, fallback = "Non renseigné") {
        const cleanedValue = String(value || "").trim();

        return cleanedValue || fallback;
    }

    /**
     * Récupère les valeurs du formulaire.
     */
    function getFormData() {
        const formData = new FormData(form);

        return {
            typeDevis: cleanValue(formData.get("type_devis")),
            nom: cleanValue(formData.get("nom")),
            entreprise: cleanValue(formData.get("entreprise")),
            telephone: cleanValue(formData.get("telephone")),
            email: cleanValue(formData.get("email")),
            depart: cleanValue(formData.get("adresse_depart")),
            arrivee: cleanValue(formData.get("adresse_arrivee")),
            marchandise: cleanValue(formData.get("marchandise")),
            poids: cleanValue(formData.get("poids")),
            dimensions: cleanValue(formData.get("dimensions")),
            dateTransport: cleanValue(formData.get("date_transport")),
            suivi: cleanValue(formData.get("suivi_temps_reel")),
            commentaire: cleanValue(formData.get("commentaire"))
        };
    }

    /**
     * Prépare le contenu de l’e-mail.
     */
    function buildEmailBody(data) {
        return [
            "Bonjour Pulse TM,",
            "",
            "Je souhaite obtenir un devis pour la mission suivante :",
            "",
            `TYPE DE DEVIS : ${data.typeDevis}`,
            "",
            "INFORMATIONS DU CLIENT",
            `Nom : ${data.nom}`,
            `Entreprise : ${data.entreprise}`,
            `Téléphone : ${data.telephone}`,
            `E-mail : ${data.email}`,
            "",
            "INFORMATIONS DE TRANSPORT",
            `Adresse de départ : ${data.depart}`,
            `Adresse d’arrivée : ${data.arrivee}`,
            `Nature de la marchandise : ${data.marchandise}`,
            `Poids : ${data.poids} kg`,
            `Dimensions : ${data.dimensions}`,
            `Date et heure souhaitées : ${formatTransportDate(data.dateTransport)}`,
            `Suivi en temps réel : ${data.suivi}`,
            "",
            "COMMENTAIRE",
            data.commentaire,
            "",
            "Merci de me recontacter dans les meilleurs délais."
        ].join("\n");
    }

    /**
     * Ouvre l’application e-mail du client.
     *
     * Remplace contact@pulsetm.fr par ton adresse définitive
     * lorsqu’elle sera créée.
     */
    function openEmailClient(data) {
        const destinationEmail = "contact@pulsetm.fr";
        const subject = `${data.typeDevis} — ${data.entreprise} — ${data.nom}`;
        const body = buildEmailBody(data);

        const mailtoLink = [
            `mailto:${destinationEmail}`,
            `?subject=${encodeURIComponent(subject)}`,
            `&body=${encodeURIComponent(body)}`
        ].join("");

        window.location.href = mailtoLink;
    }

    /**
     * Active ou désactive l’état de chargement du bouton.
     */
    function setLoadingState(isLoading) {
        submitButton.classList.toggle("is-loading", isLoading);
        submitButton.disabled = isLoading;

        submitButton.firstChild.textContent = isLoading
            ? "Préparation de votre demande "
            : "Envoyer ma demande de devis ";
    }

    /**
     * Traite l’envoi du formulaire.
     */
    function handleSubmit(event) {
        event.preventDefault();

        showStatus("");

        if (!validateForm()) {
            showStatus(
                "Certains champs doivent être corrigés avant l’envoi.",
                "error"
            );
            return;
        }

        setLoadingState(true);

        const data = getFormData();

        window.setTimeout(() => {
            showStatus(
                "Votre application de messagerie va s’ouvrir avec la demande préremplie.",
                "success"
            );

            openEmailClient(data);
            setLoadingState(false);
        }, 500);
    }

    /**
     * Validation immédiate lorsque le client quitte un champ.
     */
    requiredFields.forEach(({ selector, message }) => {
        const field = form.querySelector(selector);

        field?.addEventListener("blur", () => {
            validateField(field, message);
        });

        field?.addEventListener("input", () => {
            if (field.closest(".form-group")?.classList.contains("has-error")) {
                validateField(field, message);
            }
        });
    });

    form
        .querySelector("#consentement")
        ?.addEventListener("change", validateConsent);

    form.addEventListener("submit", handleSubmit);
});