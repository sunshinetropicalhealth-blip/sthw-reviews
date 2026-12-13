/* =====================================================
   SUNSHINE TROPICAL HEALTH & WELLNESS
   COOKIE CONSENT MANAGEMENT
   Google Basic Consent Mode
===================================================== */

(() => {

    "use strict";

    const GTM_ID = "GTM-NNM24TNH";
    const GA_ID = "G-DJMP1V2K3Q";
    const CONSENT_KEY = "sth_cookie_consent_v1";

    const banner = document.getElementById(
        "sth-cookie-banner"
    );

    const acceptButton = document.getElementById(
        "sth-cookie-accept"
    );

    const rejectButton = document.getElementById(
        "sth-cookie-reject"
    );

    const settingsButton = document.getElementById(
        "sth-cookie-settings"
    );

    const consentScript = document.getElementById(
        "sth-consent-script"
    );

    let gtmLoaded = false;

    /* Stop execution if HTML elements are unavailable */

    if (
        !banner ||
        !acceptButton ||
        !rejectButton ||
        !settingsButton ||
        !consentScript
    ) {
        return;
    }

    /* Analytics is disabled until explicitly approved */

    const analyticsApproved =
        consentScript.dataset.analyticsApproved === "true";

    /* Restrict analytics to the approved homepage */

    function isEligiblePage() {

        const allowedHost =
            /^(www\.)?sunshinetropicalhealth\.com$/i
                .test(window.location.hostname);

        const allowedPath =
            /^\/(index\.html)?$/
                .test(window.location.pathname);

        const cleanURL =
            !window.location.search &&
            !window.location.hash;

        return (
            analyticsApproved &&
            allowedHost &&
            allowedPath &&
            cleanURL
        );
    }

    /* Retrieve saved consent preference */

    function getConsent() {

        try {
            return localStorage.getItem(CONSENT_KEY);
        } catch {
            return null;
        }
    }

    /* Save consent preference */

    function saveConsent(value) {

        try {
            localStorage.setItem(
                CONSENT_KEY,
                value
            );
        } catch {
            // Consent cannot persist if storage is disabled.
        }
    }

    /* Show consent banner */

    function showBanner(focusButton = false) {

        banner.hidden = false;
        settingsButton.hidden = true;

        settingsButton.setAttribute(
            "aria-expanded",
            "true"
        );

        if (focusButton) {
            rejectButton.focus();
        }
    }

    /* Hide consent banner */

    function hideBanner() {

        banner.hidden = true;
        settingsButton.hidden = false;

        settingsButton.setAttribute(
            "aria-expanded",
            "false"
        );
    }

    /* Remove accessible first-party GA cookies */

    function removeAnalyticsCookies() {

        const cookies = document.cookie.split(";");

        cookies.forEach(cookie => {

            const name = cookie
                .split("=")[0]
                .trim();

            if (
                name === "_ga" ||
                name.startsWith("_ga_") ||
                name === "_gid" ||
                name.startsWith("_gat") ||
                name.startsWith("_gac_")
            ) {

                const expired =
                    `${name}=; Max-Age=0; Path=/; SameSite=Lax`;

                document.cookie = expired;

                document.cookie =
                    `${expired}; Domain=${location.hostname}`;

                document.cookie =
                    `${expired}; Domain=sunshinetropicalhealth.com`;
            }
        });
    }

    /* Disable GA by default */

    window["ga-disable-" + GA_ID] = true;

    /* Load GTM only after consent and page approval */

    function loadGoogleTagManager() {

        if (gtmLoaded || !isEligiblePage()) {
            return;
        }

        /* Prevent duplicate GTM installations */

        if (
            document.querySelector(
                'script[src*="googletagmanager.com/gtm.js"]'
            )
        ) {
            console.warn(
                "Existing GTM installation detected."
            );
            return;
        }

        gtmLoaded = true;

        window["ga-disable-" + GA_ID] = false;

        window.dataLayer = window.dataLayer || [];

        function gtag() {
            window.dataLayer.push(arguments);
        }

        /* Default consent preferences */

        gtag("consent", "default", {
            analytics_storage: "denied",
            ad_storage: "denied",
            ad_user_data: "denied",
            ad_personalization: "denied"
        });

        /* Grant analytics only */

        gtag("consent", "update", {
            analytics_storage: "granted",
            ad_storage: "denied",
            ad_user_data: "denied",
            ad_personalization: "denied"
        });

        /* Initialize GTM */

        window.dataLayer.push({
            "gtm.start": Date.now(),
            event: "gtm.js"
        });

        const script = document.createElement(
            "script"
        );

        script.async = true;

        script.src =
            "https://www.googletagmanager.com/gtm.js?id=" +
            encodeURIComponent(GTM_ID);

        document.head.appendChild(script);

    }

    /* Accept optional analytics */

    acceptButton.addEventListener("click", () => {

        saveConsent("accepted");

        hideBanner();

        loadGoogleTagManager();

        settingsButton.focus();

    });

    /* Reject or withdraw optional analytics */

    rejectButton.addEventListener("click", () => {

        saveConsent("rejected");

        window["ga-disable-" + GA_ID] = true;

        removeAnalyticsCookies();

        hideBanner();

        if (gtmLoaded) {

            window.location.reload();

        } else {

            settingsButton.focus();

        }
    });

    /* Reopen privacy preferences */

    settingsButton.addEventListener("click", () => {

        showBanner(true);

    });

    /* Synchronize withdrawal across open tabs */

    window.addEventListener("storage", event => {

        if (
            event.key === CONSENT_KEY ||
            event.key === null
        ) {

            if (getConsent() !== "accepted") {

                window["ga-disable-" + GA_ID] = true;

                removeAnalyticsCookies();

                if (gtmLoaded) {

                    window.location.reload();

                } else if (getConsent() === "rejected") {

                    hideBanner();

                } else {

                    showBanner();

                }
            }
        }
    });

    /* Restore existing consent choice */

    const storedConsent = getConsent();

    if (storedConsent === "accepted") {

        hideBanner();

        loadGoogleTagManager();

    } else if (storedConsent === "rejected") {

        removeAnalyticsCookies();

        hideBanner();

    } else {

        showBanner();

    }

})();
