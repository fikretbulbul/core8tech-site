// İki dil: İngilizce (varsayılan, metinler HTML'in içinde) ve Fince (aşağıda).
// Sayfadaki her [data-i18n] öğesinin İngilizcesi ilk açılışta HTML'den okunur.

const common = {
  en: {
    'nav.tech': 'Technology',
    'nav.games': 'Games & Apps',
    'nav.ads': 'Advertising',
    'nav.contact': 'Contact',
    'foot.about': 'Technology, advertising, games and apps from Turku, Finland.',
    'foot.worlds': 'Our worlds',
    'foot.apps': 'Apps',
    'foot.cc': 'Castle Conquest',
    'foot.ccPrivacy': 'Castle Conquest privacy',
    'foot.contact': 'Contact',
    'foot.city': 'Turku, Finland',
    'foot.rights': 'All rights reserved.',
    'cc.play': 'Get it on Google Play',
    'cc.more': 'All games',
    'cc.privacy': 'Privacy policy',
    'eu2.partners': 'Project partners',
    'foot.follow': 'Follow us',
  },
};

const fi = {
  'nav.tech': 'Teknologia',
  'nav.games': 'Pelit ja sovellukset',
  'nav.ads': 'Mainonta',
  'nav.contact': 'Yhteystiedot',
  'foot.about': 'Teknologiaa, mainontaa, pelejä ja sovelluksia Turusta.',
  'foot.worlds': 'Maailmamme',
  'foot.apps': 'Sovellukset',
  'foot.cc': 'Castle Conquest',
  'foot.ccPrivacy': 'Castle Conquest – tietosuoja',
  'foot.contact': 'Yhteystiedot',
  'foot.city': 'Turku, Suomi',
  'foot.rights': 'Kaikki oikeudet pidätetään.',
  'foot.follow': 'Seuraa meitä',

  'cta.mail': 'Lähetä sähköpostia',
  'contact.h': 'Rakennetaan jotain yhdessä',
  'contact.p': 'Kerro meille projektistasi, kampanjastasi tai peli-ideastasi. Vastaamme sähköpostitse.',

  // Etusivu
  'home.title': 'Core8tech – Tekoäly, EU-hankeviestintä ja pelit | Turku',
  'home.desc': 'Core8tech on turkulainen yritys: tekoäly- ja datapalvelut, EU-hankkeiden mainonta sekä pelit ja sovellukset.',
  'home.eyebrow': 'Core8tech · Turku, Suomi',
  'home.h1': 'Yksi yritys.<br><span class="grad">Kolme maailmaa.</span>',
  'home.sub': 'Rakennamme älykästä teknologiaa ja kampanjoita, jotka tuovat EU-hankkeet näkyviin, sekä teemme pelejä ja sovelluksia, joista ihmiset pitävät.',
  'home.pick': 'Valitse maailma',
  'pick.tech': 'Tekoäly · Data · Pilvi',
  'pick.games': 'Pelaa · Opi',
  'pick.ads': 'EU-hankkeet · Some',
  'home.talk': 'Tai ota meihin yhteyttä',
  'home.worlds.h': 'Valitse maailmasi',
  'home.worlds.p': 'Jokaisella Core8techin osalla on oma kotinsa – kaikki saman osoitteen alla.',
  'door.tech.p': 'Tekoäly ja koneoppiminen, data-analytiikka, ohjelmistot, pilvipalvelut ja IT-tuki – etiikka ja tietoturva mukana alusta asti.',
  'door.tech.go': 'Teknologiaan',
  'door.games.p': 'Castle Conquest on nyt Google Playssa. Lisää pelejä ja lasten oppimissovelluksia on tulossa.',
  'door.games.go': 'Peleihin ja sovelluksiin',
  'door.ads.p': 'Näkyvyyttä EU-hankkeille: sosiaalinen media, lyhytvideot ja kampanjat, jotka tavoittavat oikeat ihmiset.',
  'door.ads.go': 'Mainontaan',
  'cc.play': 'Lataa Google Playsta',
  'cc.more': 'Kaikki pelit',
  'eu.tag': 'EU-hankkeen kumppani',
  'eu.p': 'Core8tech on kumppanina AIAGENT4CYBER-hankkeessa, joka tutkii tekoälyagentteja kyberturvallisuudessa vuosina 2026–2029.',
  'eu.more': 'Lue hankkeesta',

  // Teknologia
  'tech.title': 'Tekoäly-, data- ja IT-palvelut Turussa | Core8tech',
  'tech.desc': 'Core8tech Turussa: tekoäly ja koneoppiminen, data-analytiikka, ohjelmistokehitys, pilvipalvelut sekä IT-tuki ja konsultointi yrityksille.',
  'tech.tag': 'Teknologia',
  'tech.h1': 'Älykästä teknologiaa, <span class="grad">vastuullisesti rakennettuna</span>',
  'tech.sub': 'Tekoälymalleista pilvialustoihin: muutamme datan toimiviksi työkaluiksi – etiikka, yksityisyys ja tietoturva mukana ensimmäisestä päivästä.',
  'tech.quote': 'Pyydä tarjous',
  'tech.see': 'Palvelumme',
  'tech.svc.h': 'Mitä teemme',
  'tech.svc.p': 'Viisi palvelua, yksi tiimi – jotta tekoäly, data, ohjelmistot ja pilvi toimivat yhdessä.',
  'why.h': 'Miksi Core8tech',
  'why.p': 'Tuomme tutkimuksen syvyyden ja käytännön toteutuksen samaan pöytään.',
  'eu2.p': 'AIAGENT4CYBER on eurooppalainen tutkimushanke, joka tutkii tekoälyagentteja kyberturvallisuudessa vuosina 2026–2029. Core8tech on yksi hankkeen kumppaneista.',
  'eu2.partners': 'Hankkeen kumppanit',
  'tech.adsLink': 'Viestintäpalvelut EU-hankkeille',
  'tech.cta.h': 'Onko sinulla data- tai tekoälyhaaste?',
  'tech.cta.p': 'Kerro, mitä haluat ratkaista. Ehdotamme käytännöllisen ensimmäisen askeleen.',

  // Pelit
  'games.title': 'Castle Conquest ja mobiilipelit Suomesta | Core8tech',
  'games.desc': 'Core8techin pelit ja sovellukset: Castle Conquest Google Playssa ja tulossa olevat pelit ja oppimissovellukset.',
  'games.tag': 'Pelit ja sovellukset',
  'games.h1': 'Pelejä ja sovelluksia, <span class="grad">joihin haluaa palata</span>',
  'games.sub': 'Teemme viimeisteltyjä, leikkisiä pelejä ja oppimissovelluksia puhelimiin ja verkkoon – strategiafaneille, perheille ja uteliaille lapsille.',
  'games.cc': 'Castle Conquest',
  'games.next': 'Mitä seuraavaksi',
  'games.tap': 'Napauta linnaa',
  'cc.privacy': 'Tietosuojaseloste',
  'soon.h': 'Tulossa pian',
  'soon.p': 'Kurkistus siihen, mitä rakennamme seuraavaksi.',
  'how.h': 'Näin teemme pelejä',
  'games.cta.h': 'Onko sinulla peli- tai sovellusidea?',
  'games.cta.p': 'Kuulemme siitä mielellämme – oppimissovelluksista kokonaisiin peleihin.',

  // Mainonta
  'ads.title': 'EU-hankkeiden viestintä ja tulosten levitys | Core8tech',
  'ads.desc': 'EU-hankkeiden viestintä ja tulosten levitys: sosiaalinen media, lyhytvideot, uutiskirjeet, tapahtumaviestintä ja raportointi. Turusta, englanniksi ja suomeksi.',
  'ads.tag': 'Mainonta',
  'ads.h1': 'Viestintää ja tulosten levitystä <span class="grad">EU-hankkeille</span>',
  'ads.sub': 'Core8tech hoitaa EU-rahoitteisten hankkeiden viestinnän ja tulosten levityksen: sosiaalisen median, lyhytvideot, uutiskirjeet, tapahtumaviestinnän ja raportoinnin. Olemme kumppanina AIAGENT4CYBER-hankkeessa, joten tunnemme hanketyön sisältä päin. Lähetä meille viestintätehtäväsi ja aikataulusi, niin ehdotamme suunnitelmaa työpaketillesi. Toimimme Turussa ja työskentelemme englanniksi ja suomeksi.',
  'ads.plan': 'Suunnitellaan kampanja',
  'ads.see': 'Mitä tarjoamme',
  'ads.svc.h': 'Mitä tarjoamme',
  'ads.svc.p': 'Kaikki, mitä hanke tarvitsee tullakseen huomatuksi, ensimmäisestä julkaisusta loppuraporttiin.',
  'steps.h': 'Näin se toimii',
  'ads.inside.h': 'Tunnemme EU-hankkeet sisältä päin',
  'ads.inside.p': 'AIAGENT4CYBER-hankkeen kumppanina tunnemme EU-hankkeiden vaatimukset omasta kokemuksesta.',
  'ads.cta.h': 'Valmiina kertomaan tuloksistanne?',
  'ads.cta.p': 'Kerro hankkeestasi ja sen kohderyhmistä. Laadimme viestintäsuunnitelman yhdessä.',

  'ads.rules.h': 'EU-tunnus ja rahoituslauseke',
  'ads.rules.p': 'EU-rahoitteisten hankkeiden on näytettävä EU-tunnus ja rahoituslauseke selvästi viestintämateriaaleissaan. Lisäämme molemmat mallipohjiisi, joten ne ovat mukana jokaisessa julkaisussa, videossa ja uutiskirjeessä. Tarkka sanamuoto tulee avustussopimuksestasi.',
  'ads.rules.link': 'Lue Euroopan komission ohjeet (englanniksi)',
  'ads.price.h': 'Mistä hinta muodostuu',
  'ads.price.p': 'Jokainen hanke on erilainen, joten teemme jokaiselle oman tarjouksen. Hintaan vaikuttaa neljä asiaa.',
  'ads.price.1h': 'Kanavat ja julkaisut',
  'ads.price.1p': 'Kuinka monta kanavaa hoidamme ja kuinka usein julkaisemme.',
  'ads.price.2h': 'Videot',
  'ads.price.2p': 'Kuinka monta videota tarvitset ja kuinka pitkiä ne ovat.',
  'ads.price.3h': 'Kielet',
  'ads.price.3p': 'Tarvitsetko englannin, suomen vai molemmat.',
  'ads.price.4h': 'Kesto ja raportit',
  'ads.price.4p': 'Kuinka kauan työ kestää ja kuinka usein tarvitset raportin.',
  'ads.faq.h': 'Usein kysyttyä',
  'ads.faq.1q': 'Mitä eroa on viestinnällä ja tulosten levityksellä?',
  'ads.faq.1a': 'Viestintä kertoo hankkeesta ja sen merkityksestä laajalle yleisölle. Tulosten levitys vie tulokset niille, jotka voivat hyödyntää niitä, kuten tutkijoille, yrityksille ja viranomaisille.',
  'ads.faq.2q': 'Mitä tarvitsette tarjousta varten?',
  'ads.faq.2a': 'Viestintätehtäväsi, hankkeen aikataulun ja tärkeimmät kohderyhmät. Jos sinulla on jo levityssuunnitelma, lähetä sekin.',
  'ads.faq.3q': 'Millä kielillä työskentelette?',
  'ads.faq.3a': 'Englanniksi ja suomeksi.',

  // Gizlilik
  'privacy.title': 'Castle Conquest – tietosuojaseloste',
  'privacy.note': 'Tämä tietosuojaseloste on saatavilla englanniksi.',
};

const dict = { en: { ...common.en }, fi };
const KEY = 'c8-lang';
let lang = 'en';
try {
  const q = new URLSearchParams(location.search).get('lang');
  const saved = localStorage.getItem(KEY);
  // Kendi Fince adresi olan sayfalarda dili adres belirler; diğerlerinde (gizlilik) ziyaretçinin seçimi
  lang = document.body?.dataset.page ? (document.documentElement.lang === 'fi' ? 'fi' : 'en')
    : q === 'fi' || q === 'en' ? q : saved || ((navigator.language || '').toLowerCase().startsWith('fi') ? 'fi' : 'en');
} catch (e) { /* depolama yok */ }

export const getLang = () => lang;
let ov = {};
// Yönetim panelinde değiştirilen yazılar ({ anahtar: { en, fi } })
export function setOverrides(o) { ov = o || {}; }
export function t(key, l = lang) {
  const o = ov[key];
  return (o && o[l]) || dict[l]?.[key] || (o && o.en) || dict.en[key] || key;
}
// Yönetim paneli varsayılanları görmek için kullanır
export const DICT = dict;
export const TEMPLATE_KEYS = ['cc.play', 'cc.more', 'cc.privacy', 'eu2.partners', 'foot.follow'];
export const COMMON_KEYS = Object.keys(common.en);

let harvested = null;
function harvest() {
  if (harvested === document) return;
  harvested = document;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.dataset.i18n;
    if (!(k in dict.en)) dict.en[k] = el.tagName === 'TITLE' ? el.textContent : el.innerHTML;
  });
  document.querySelectorAll('[data-i18n-content]').forEach(el => {
    const k = el.dataset.i18nContent;
    if (!(k in dict.en)) dict.en[k] = el.getAttribute('content');
  });
}

export function applyLang() {
  harvest();
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const v = t(el.dataset.i18n);
    if (el.tagName === 'TITLE') document.title = v; else el.innerHTML = v;
  });
  document.querySelectorAll('[data-i18n-content]').forEach(el => el.setAttribute('content', t(el.dataset.i18nContent)));
  document.querySelectorAll('[data-lang-only]').forEach(el => { el.hidden = el.dataset.langOnly !== lang; });
}

export function setLang(l) {
  lang = l;
  try { localStorage.setItem(KEY, l); } catch (e) { /* depolama yok */ }
  applyLang();
  dispatchEvent(new CustomEvent('c8-lang', { detail: l }));
}
