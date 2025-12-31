import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translations directly to avoid fetch issues in some environments, 
// or use i18next-http-backend if preferred for production
import enTranslation from '../public/locales/en/translation.json';
import teTranslation from '../public/locales/te/translation.json';
import hiTranslation from '../public/locales/hi/translation.json';

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            en: { translation: enTranslation },
            te: { translation: teTranslation },
            hi: { translation: hiTranslation }
        },
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false
        },
        detection: {
            order: ['queryString', 'cookie', 'localStorage', 'navigator', 'htmlTag', 'path', 'subdomain'],
            caches: ['localStorage', 'cookie']
        }
    });

export default i18n;
