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

  'cta.mail': 'Lähetä sähköpostia',
  'common.soon': 'Tulossa pian',
  'contact.h': 'Rakennetaan jotain yhdessä',
  'contact.p': 'Kerro meille projektistasi, kampanjastasi tai peli-ideastasi. Vastaamme sähköpostitse.',

  // Etusivu
  'home.title': 'Core8tech – Teknologia, mainonta, pelit ja sovellukset',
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
  'cc.tag': 'Nyt Google Playssa',
  'cc.p': 'Piiritysstrategiapeli, jossa terävä mieli voittaa sodat. Marssi 60 legendaarisen kaupungin halki, ota piirityskoneet käyttöön, ratkaise suuren linnan arvoitus ja haasta ystäväsi verkossa.',
  'cc.play': 'Lataa Google Playsta',
  'cc.more': 'Kaikki pelit',
  'eu.tag': 'EU-hankkeen kumppani',
  'eu.p': 'Core8tech on kumppanina AIAGENT4CYBER-hankkeessa, joka tutkii tekoälyagentteja kyberturvallisuudessa vuosina 2026–2029.',
  'eu.more': 'Lue hankkeesta',
  's.worlds': 'maailmaa',
  's.address': 'osoite',
  's.lang': 'kieltä',
  's.eu': 'EU-tutkimushanke',

  // Teknologia
  'tech.title': 'Teknologia – Core8tech',
  'tech.desc': 'Tekoäly ja koneoppiminen, data-analytiikka, ohjelmistokehitys, pilvipalvelut sekä IT-tuki ja konsultointi.',
  'tech.tag': 'Teknologia',
  'tech.h1': 'Älykästä teknologiaa, <span class="grad">vastuullisesti rakennettuna</span>',
  'tech.sub': 'Tekoälymalleista pilvialustoihin: muutamme datan toimiviksi työkaluiksi – etiikka, yksityisyys ja tietoturva mukana ensimmäisestä päivästä.',
  'tech.quote': 'Pyydä tarjous',
  'tech.see': 'Palvelumme',
  'tech.svc.h': 'Mitä teemme',
  'tech.svc.p': 'Viisi palvelua, yksi tiimi – jotta tekoäly, data, ohjelmistot ja pilvi toimivat yhdessä.',
  'svc.ai.h': 'Tekoäly ja koneoppiminen',
  'svc.ai.p': 'Räätälöidyt mallit, jotka oppivat datastasi ja automatisoivat sen ympärillä olevaa työtä.',
  'svc.ai.l1': 'Räätälöidyt tekoälymallit',
  'svc.ai.l2': 'Ennakoiva analytiikka',
  'svc.ai.l3': 'Luonnollisen kielen käsittely',
  'svc.ai.l4': 'Konenäkö',
  'svc.ai.l5': 'Prosessiautomaatio',
  'svc.data.h': 'Data-analytiikka',
  'svc.data.p': 'Muuta raakadata selkeiksi vastauksiksi raporttien, koontinäyttöjen ja tilastollisten mallien avulla.',
  'svc.soft.h': 'Ohjelmistokehitys',
  'svc.soft.p': 'Verkko- ja mobiilisovellukset, jotka rakennetaan tiimisi todellisen työn ympärille.',
  'svc.cloud.h': 'Pilvipalvelut',
  'svc.cloud.p': 'Turvalliset ja skaalautuvat pilviratkaisut ja -siirrot, jotka kasvavat kanssasi.',
  'svc.it.h': 'IT-tuki ja konsultointi',
  'svc.it.p': 'Käytännön neuvoja ja apua verkkoihin, infrastruktuuriin ja arjen IT:hen.',
  'why.h': 'Miksi Core8tech',
  'why.p': 'Tuomme tutkimuksen syvyyden ja käytännön toteutuksen samaan pöytään.',
  'why.1.h': 'Monialainen tiimi',
  'why.1.p': 'Insinöörit, data-asiantuntijat ja alan osaajat työskentelevät rinnakkain.',
  'why.2.h': 'Terveysdata',
  'why.2.p': 'Kokemusta potilastiedoista, lääketieteellisestä kuvantamisesta ja puettavien laitteiden datasta.',
  'why.3.h': 'Edistynyt tekoäly',
  'why.3.p': 'Koneoppiminen, syväoppiminen, generatiivinen tekoäly, suuret kielimallit ja konenäkö.',
  'why.4.h': 'Etiikka ja tietoturva',
  'why.4.p': 'Tietosuoja, tietoturva ja vastuullinen tekoäly kuuluvat jokaiseen projektiin.',
  'why.5.h': 'Tutkimuksesta käyttöön',
  'why.5.p': 'Viemme uudet tutkimustulokset työkaluiksi, joita ihmiset voivat käyttää joka päivä.',
  'why.6.h': 'Vahvat kumppanuudet',
  'why.6.p': 'Teemme yhteistyötä tutkimuskeskusten ja yritysten kanssa eri puolilla Eurooppaa, myös EU-hankkeissa.',
  'eu2.p': 'AIAGENT4CYBER on eurooppalainen tutkimushanke, joka tutkii tekoälyagentteja kyberturvallisuudessa vuosina 2026–2029. Core8tech on yksi hankkeen kumppaneista.',
  'eu2.partners': 'Hankkeen kumppanit',
  'eu2.coord': 'koordinaattori',
  'tech.cta.h': 'Onko sinulla data- tai tekoälyhaaste?',
  'tech.cta.p': 'Kerro, mitä haluat ratkaista. Ehdotamme käytännöllisen ensimmäisen askeleen.',

  // Pelit
  'games.title': 'Pelit ja sovellukset – Core8tech',
  'games.desc': 'Core8techin pelit ja sovellukset: Castle Conquest Google Playssa ja tulossa olevat pelit ja oppimissovellukset.',
  'games.tag': 'Pelit ja sovellukset',
  'games.h1': 'Pelejä ja sovelluksia, <span class="grad">joihin haluaa palata</span>',
  'games.sub': 'Teemme viimeisteltyjä, leikkisiä pelejä ja oppimissovelluksia puhelimiin ja verkkoon – strategiafaneille, perheille ja uteliaille lapsille.',
  'games.cc': 'Castle Conquest',
  'games.next': 'Mitä seuraavaksi',
  'games.tap': 'Napauta linnaa',
  'cc.f1': '440 taistelua 60 legendaarisessa kaupungissa',
  'cc.f2': 'Piirityskoneet: heittokone, kreikkalainen tuli, kiehuva öljy',
  'cc.f3': 'Matematiikka-arvoitukset, jotka vaikeutuvat kanssasi',
  'cc.f4': 'Kaksintaistelut verkossa ja maailmanranking',
  'cc.privacy': 'Tietosuojaseloste',
  'soon.h': 'Tulossa pian',
  'soon.p': 'Kurkistus siihen, mitä rakennamme seuraavaksi.',
  'soon.cc3d.p': 'Piiritys siirtyy 3D:hen, suunnitteilla PC:lle Steamiin.',
  'soon.paws.p': 'Kodikas huoneen siivouspeli kissojen ja koirien seurassa.',
  'soon.trek.p': 'Tutkimukseen perustuvia aivopelejä 2–13-vuotiaille lapsille.',
  'how.h': 'Näin teemme pelejä',
  'how.1.h': 'Prototyyppi ja testaus',
  'how.1.p': 'Testaamme ideat varhain oikeilla pelaajilla, lapsista aikuisiin.',
  'how.2.h': 'Viimeistely',
  'how.2.p': 'Ääni, liike ja pelituntuma saavat yhtä paljon huomiota kuin säännöt.',
  'how.3.h': 'Julkaisu ja kuuntelu',
  'how.3.p': 'Kehitämme peliä julkaisun jälkeenkin pelaajien palautteen pohjalta.',
  'games.cta.h': 'Onko sinulla peli- tai sovellusidea?',
  'games.cta.p': 'Kuulemme siitä mielellämme – oppimissovelluksista kokonaisiin peleihin.',

  // Mainonta
  'ads.title': 'Mainonta – Core8tech',
  'ads.desc': 'EU-hankkeiden näkyvyys: sosiaalinen media, lyhytvideot, kampanjat ja raportointi.',
  'ads.tag': 'Mainonta',
  'ads.h1': 'Tuodaan EU-hankkeesi <span class="grad">näkyviin ja kuuluviin</span>',
  'ads.sub': 'Edistämme EU-rahoitteisia hankkeita sosiaalisen median, lyhytvideoiden ja kampanjoiden avulla. Ne tavoittavat oikeat kohderyhmät ja tukevat viestintä- ja levitystavoitteitasi.',
  'ads.plan': 'Suunnitellaan kampanja',
  'ads.see': 'Mitä tarjoamme',
  'ads.svc.h': 'Mitä tarjoamme',
  'ads.svc.p': 'Kaikki, mitä hanke tarvitsee tullakseen huomatuksi, ensimmäisestä julkaisusta loppuraporttiin.',
  'ad.1.h': 'EU-hankkeiden näkyvyys',
  'ad.1.p': 'Viestintä- ja levitystukea: hankkeen ilme, verkkosisällöt, uutiskirjeet ja tapahtumaviestintä.',
  'ad.2.h': 'Sosiaalinen media',
  'ad.2.p': 'Kanavien perustaminen, sisältökalenterit ja säännölliset julkaisut alustoilla, joita yleisösi käyttää.',
  'ad.3.h': 'Lyhytvideot',
  'ad.3.p': 'Selkeitä ja kiinnostavia videoita, jotka kertovat tuloksistasi alle minuutissa.',
  'ad.4.h': 'Kampanjat ja raportointi',
  'ad.4.p': 'Kohdennettuja kampanjoita sekä selkeät tavoittavuus- ja sitoutumisraportit hankkeesi katselmointeihin.',
  'steps.h': 'Näin se toimii',
  'step.1.h': 'Kuuntelemme',
  'step.1.p': 'Selvitämme tavoitteesi, kohderyhmäsi ja levityssuunnitelmasi.',
  'step.2.h': 'Luomme',
  'step.2.p': 'Visuaalit, videot ja julkaisut yhtenäisellä hankeilmeellä.',
  'step.3.h': 'Kasvatamme ja raportoimme',
  'step.3.p': 'Julkaisemme, aktivoimme yhteisöä ja raportoimme tulokset.',
  'ads.inside.h': 'Tunnemme EU-hankkeet sisältä päin',
  'ads.inside.p': 'AIAGENT4CYBER-hankkeen kumppanina tunnemme EU-hankkeiden vaatimukset omasta kokemuksesta.',
  'ads.cta.h': 'Valmiina kertomaan tuloksistanne?',
  'ads.cta.p': 'Kerro hankkeestasi ja sen kohderyhmistä. Laadimme viestintäsuunnitelman yhdessä.',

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
  lang = q === 'fi' || q === 'en' ? q : saved || ((navigator.language || '').toLowerCase().startsWith('fi') ? 'fi' : 'en');
} catch (e) { /* depolama yok */ }

export const getLang = () => lang;
export function t(key, l = lang) { return dict[l]?.[key] ?? dict.en[key] ?? key; }

let harvested = false;
function harvest() {
  if (harvested) return;
  harvested = true;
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
