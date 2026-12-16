import { getPage } from './lib/store.js';

const doctor = 'Dr. Daiana Druta';

/** The practice details, as last saved in the admin. */
export function getSite() {
  const s = getPage('settings');
  return {
    doctor,
    phone: s.whatsapp,
    whatsapp: s.whatsapp.replace(/\D/g, ''),
    hours: `${s.open} – ${s.close}`,
    closedDay: Number(s.closed_day), // 1 = Monday ... 7 = Sunday
    address: s.address,
    addressIsPlaceholder: s.address_is_placeholder,
  };
}

/** Address of a file in the public folder. */
export const asset = (path) => import.meta.env.BASE_URL.replace(/\/?$/, '/') + path;

/** Address of a picture uploaded in the admin, saved as "/uploads/name.webp". */
export const upload = (path) => asset(path.replace(/^\//, ''));

/** Makes each page in English (/services) and French (/fr/services). */
export const langPaths = () => [{ params: { lang: undefined } }, { params: { lang: 'fr' } }];

const days = {
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  fr: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'],
};

/** Helpers for one language. English lives at /services, French at /fr/services. */
export function use(lang) {
  const nbsp = (s) => (lang === 'fr' ? s.replace(/ ([?!:;])/g, ' $1') : s);
  /** t(english, french) */
  const t = (en, fr) => nbsp(lang === 'fr' ? fr : en);
  /** f(entry, 'title') reads title_en or title_fr from a content file */
  const f = (entry, key) => nbsp(entry[`${key}_${lang}`] ?? '');
  const url = (path = '', to = lang) => asset((to === 'fr' ? 'fr/' : '') + (path && path + '/'));
  const off = days[lang][getSite().closedDay - 1];
  const openDays = t(`Every day except ${off}`, `Tous les jours sauf le ${off.toLowerCase()}`);
  return { t, f, url, days: days[lang], openDays };
}
