/**
 * STRIVE - Language Module
 * Manages language switching and translations
 */

const Language = (function () {
    const STORAGE_KEY = 'strive-locale';
    const DEFAULT_LOCALE = 'tr';

    let currentLocale = DEFAULT_LOCALE;

    /**
     * Initialize language module
     */
    function init() {
        // Load saved locale from localStorage
        const savedLocale = localStorage.getItem(STORAGE_KEY);
        if (savedLocale && (savedLocale === 'tr' || savedLocale === 'en')) {
            currentLocale = savedLocale;
        }

        // Update page translations
        updatePageTranslations();

        // Update language switcher buttons
        updateLangButtons();
    }

    /**
     * Get current locale
     */
    function getLocale() {
        return currentLocale;
    }

    /**
     * Set locale and update page
     */
    function setLocale(locale) {
        if (locale !== 'tr' && locale !== 'en') return;

        currentLocale = locale;
        localStorage.setItem(STORAGE_KEY, locale);

        updatePageTranslations();
        updateLangButtons();
    }

    /**
     * Get translation value by key path
     * @param {string} key - Dot notation key (e.g., 'nav.home')
     * @param {object} replacements - Optional replacements for placeholders
     */
    function t(key, replacements = {}) {
        const keys = key.split('.');
        let value = translations[currentLocale];

        for (const k of keys) {
            if (value && typeof value === 'object' && k in value) {
                value = value[k];
            } else {
                console.warn(`Translation key not found: ${key}`);
                return key;
            }
        }

        // Handle replacements like {count}
        if (typeof value === 'string') {
            Object.keys(replacements).forEach(placeholder => {
                value = value.replace(`{${placeholder}}`, replacements[placeholder]);
            });
        }

        return value;
    }

    /**
     * Update all translatable elements on the page
     */
    function updatePageTranslations() {
        // Find all elements with data-i18n attribute
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = t(key);

            if (typeof translation === 'string') {
                element.textContent = translation;
            }
        });

        // Find all elements with data-i18n-placeholder attribute
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            const translation = t(key);

            if (typeof translation === 'string') {
                element.placeholder = translation;
            }
        });

        // Find all elements with data-i18n-title attribute
        document.querySelectorAll('[data-i18n-title]').forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            const translation = t(key);

            if (typeof translation === 'string') {
                element.title = translation;
            }
        });

        // Fire custom event for dynamic content
        document.dispatchEvent(new CustomEvent('languageChanged', {
            detail: { locale: currentLocale }
        }));
    }

    /**
     * Update language switcher button states
     */
    function updateLangButtons() {
        document.querySelectorAll('.lang-btn').forEach(btn => {
            const btnLocale = btn.getAttribute('data-locale');
            if (btnLocale === currentLocale) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    /**
     * Setup language switcher buttons
     */
    function setupLangButtons() {
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                const locale = this.getAttribute('data-locale');
                setLocale(locale);
            });
        });
    }

    // Public API
    return {
        init,
        getLocale,
        setLocale,
        t,
        updatePageTranslations,
        setupLangButtons
    };
})();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function () {
    Language.init();
    Language.setupLangButtons();
});
