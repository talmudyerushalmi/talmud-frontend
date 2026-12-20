import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(LanguageDetector)
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    detection: {
      order: ['querystring', 'cookie', 'localStorage', 'sessionStorage', 'navigator', 'htmlTag', 'path', 'subdomain'],

      // keys or params to lookup language from
      lookupCookie: 'i18next',
      lookupFromPathIndex: 0,
      lookupFromSubdomainIndex: 0,

      // cache user language on
      caches: ['cookie'],

      // optional htmlTag with lang attribute, the default is:
      htmlTag: document.documentElement,
      cookieOptions: { path: '/', sameSite: 'strict' },
    },
    // the translations
    // (tip move them in a JSON file and import them,
    // or even better, manage them via a UI: https://react.i18next.com/guides/multiple-translation-files#manage-your-translations-with-a-management-gui)
    resources: {
      'en-US': {
        translation: {
          'guide_en-US': 'Guide (english)',
          'NewManuscriptsDescription': 'New! Manuscripts Description',
          Tractate: 'Tractate',
          Chapter: 'Chapter',
          Mishna: 'Mishna',
          Halakha: 'Halakha',
          'Chapter/Halakha': 'Chapter/Halakha',
          'Folio': 'Folio',
          'Column': 'Column',
          Go: 'Go',
          'Home tractate yevamot': 'Tractate Yevamot',
          'Home tractate gittin': 'Tractate Gittin',
          'Home tractate qiddushin': 'Tractate Qiddushin',
        },
      },    
      he: {
        translation: {
          Tractate: 'מסכת',
          Chapter: 'פרק',
          Mishna: 'משנה',
          Halakha: 'הלכה',
          'Chapter/Halakha': 'פרק/הלכה',
          'Folio': 'דף',
          'Column': 'עמוד',
          Go: 'נווט',
          'Talmudic Parallels': 'מקבילות',
          Citations: 'מובאות',
          'Editing Comments': 'הערות נוסח',
          'Bibliographic Notes': 'ביבליוגרפיה',
          'Explanatory Notes': 'הערות פרשניות',
          Dictionary: 'מילון',
          'Division to Lines': 'חלוקה לשורות',
          Punctuation: 'פיסוק',
          References: 'מראי מקום',
          'Jerusalem Talmud': 'תלמוד ירושלמי',
          'Beta Version': 'גרסת בטא',
          Original: 'מקורי',
          Edited: 'מתוקן',
          Combined: 'משולב',
          Tagged: 'מתוייג',
          'Light mode': 'מצב תצוגה',
          'Public Comments': 'הערות ציבוריות',
          'Comment Writer Name': 'שם כותב ההערה',
          'Personal Comments': 'הערות אישיות',
          'Required field': 'שדה חובה',
          'Comment content': 'תוכן ההערה',
          title: 'כותרת',
          'Comment type': 'סוג ההערה',
          'Public comment': 'הערה ציבורית',
          'Personal comment': 'הערה אישית',
          'Line number': 'מספר שורה',
          Line: 'שורה ',
          Demo: 'מדגים יכולות',
          'Guide for the Edition': 'מדריך לשימוש במהדורה',
          Logout: 'התנתק',
          Login: 'התחבר',
          Qiddushin: 'קידושין',
          'Home tractate yevamot': 'מסכת יבמות',
          'Home tractate gittin': 'מסכת גיטין',
          'Home tractate qiddushin': 'מסכת קידושין',
          Resources: 'משאבים',
          'NewManuscriptsDescription': 'חדש! תיאורי כתבי יד',
          Manuscripts: 'כתבי יד',
          About: 'על אודות',
          'Free search in the tractate': 'חיפוש חופשי במסכת',
          'Search all tractates': 'חפש בכל המסכתות',
          'Free search in all tractates': 'חיפוש חופשי בכל המסכתות',
          'All tractates': 'כל המסכתות',

          'Searching...': 'מחפש...',
          'No results found for': 'לא נמצאו תוצאות עבור',
          'Try searching for different words': 'נסה לחפש מילים אחרות',
          'Enter search terms to begin': 'הזן מילות חיפוש כדי להתחיל',
          'in tractate': 'במסכת',

          'Enter search terms...': 'הקלד מילות חיפוש...',
          Search: 'חפש',
          'Support for the Edition': 'תמיכה במהדורה',
          'The whole chapter': 'כל הפרק',
        },
      },
    },
    fallbackLng: 'en-US',

    interpolation: {
      escapeValue: false, // react already safes from xss => https://www.i18next.com/translation-function/interpolation#unescape
    },
  });

// Update HTML lang attribute when language changes
i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
});

// Set initial lang attribute
document.documentElement.lang = i18n.language;
