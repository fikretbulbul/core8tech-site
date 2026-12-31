// Sayfa adresleri. Her dilin kendi adresi vardır; arama motorları iki dili de böyle görür.
export const SITE_URL = 'https://core8tech.com';
export const ROUTES = {
  home: { en: '/', fi: '/fi' },
  tech: { en: '/technology', fi: '/fi/teknologia' },
  ads: { en: '/advertising', fi: '/fi/mainonta' },
  games: { en: '/games', fi: '/fi/pelit' },
};
export const pageHref = (page, lang = 'en', hash = '') => ROUTES[page][lang === 'fi' ? 'fi' : 'en'] + hash;
