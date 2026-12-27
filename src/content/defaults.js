// Sitenin varsayılan listeleri ve ayarları. Yönetim panelinde bir liste kaydedilince
// Firestore'daki (content/lists) hâli bunun yerine kullanılır.
// Her metin { en, fi } biçimindedir.

const L = (en, fi) => ({ en, fi });

export const SETTINGS = {
  email: 'info@core8tech.com',
  showPartners: false, // AIAGENT4CYBER ortak listesi onaylanana kadar gizli
};

export const LISTS = {
  // Teknoloji: hizmet kartları
  techServices: [
    {
      icon: 'ai',
      title: L('AI & Machine Learning', 'Tekoäly ja koneoppiminen'),
      text: L('Custom models that learn from your data and automate the work around it.', 'Räätälöidyt mallit, jotka oppivat datastasi ja automatisoivat sen ympärillä olevaa työtä.'),
      bullets: [
        L('Custom AI models', 'Räätälöidyt tekoälymallit'),
        L('Predictive analytics', 'Ennakoiva analytiikka'),
        L('Natural language processing', 'Luonnollisen kielen käsittely'),
        L('Computer vision', 'Konenäkö'),
        L('Process automation', 'Prosessiautomaatio'),
      ],
    },
    { icon: 'data', title: L('Data Analytics', 'Data-analytiikka'), text: L('Turn raw data into clear answers with dashboards, reports and statistical models.', 'Muuta raakadata selkeiksi vastauksiksi raporttien, koontinäyttöjen ja tilastollisten mallien avulla.'), bullets: [] },
    { icon: 'code', title: L('Software Development', 'Ohjelmistokehitys'), text: L('Web and mobile applications built around the way your team actually works.', 'Verkko- ja mobiilisovellukset, jotka rakennetaan tiimisi todellisen työn ympärille.'), bullets: [] },
    { icon: 'cloud', title: L('Cloud Computing', 'Pilvipalvelut'), text: L('Secure, scalable cloud setups and migrations that grow with you.', 'Turvalliset ja skaalautuvat pilviratkaisut ja -siirrot, jotka kasvavat kanssasi.'), bullets: [] },
    { icon: 'support', title: L('IT Support & Consulting', 'IT-tuki ja konsultointi'), text: L('Practical advice and hands-on support for networks, infrastructure and everyday IT.', 'Käytännön neuvoja ja apua verkkoihin, infrastruktuuriin ja arjen IT:hen.'), bullets: [] },
  ],

  // Teknoloji: "Why Core8tech" kartları
  techWhy: [
    { title: L('Interdisciplinary team', 'Monialainen tiimi'), text: L('Engineers, data scientists and domain experts working side by side.', 'Insinöörit, data-asiantuntijat ja alan osaajat työskentelevät rinnakkain.') },
    { title: L('Healthcare data', 'Terveysdata'), text: L('Experience with health records, medical imaging and wearable sensor data.', 'Kokemusta potilastiedoista, lääketieteellisestä kuvantamisesta ja puettavien laitteiden datasta.') },
    { title: L('Advanced AI', 'Edistynyt tekoäly'), text: L('Machine learning, deep learning, generative AI, large language models and computer vision.', 'Koneoppiminen, syväoppiminen, generatiivinen tekoäly, suuret kielimallit ja konenäkö.') },
    { title: L('Ethics & security', 'Etiikka ja tietoturva'), text: L('Data privacy, security and responsible AI are part of every project.', 'Tietosuoja, tietoturva ja vastuullinen tekoäly kuuluvat jokaiseen projektiin.') },
    { title: L('From research to use', 'Tutkimuksesta käyttöön'), text: L('We carry new research findings into tools people can use every day.', 'Viemme uudet tutkimustulokset työkaluiksi, joita ihmiset voivat käyttää joka päivä.') },
    { title: L('Strong partnerships', 'Vahvat kumppanuudet'), text: L('We work with research centres and companies across Europe, including in EU projects.', 'Teemme yhteistyötä tutkimuskeskusten ja yritysten kanssa eri puolilla Eurooppaa, myös EU-hankkeissa.') },
  ],

  // Teknoloji: AB projesi ortakları (ayarlarda "göster" açılınca görünür)
  euPartners: [
    { name: 'ITCL Centro Tecnológico', note: L('coordinator', 'koordinaattori'), highlight: 'coord' },
    { name: 'Core8tech', note: L('', ''), highlight: 'us' },
    ...['SBA Research', 'Montimage', 'NVISION', 'SmartSol', 'SIA', 'Cognifinity', 'XYLEM Technologies', 'Eticas.ai', 'TeraGlobus', 'NEW CO']
      .map(name => ({ name, note: L('', ''), highlight: '' })),
  ],

  // Reklam: hizmet kartları
  adServices: [
    { icon: 'megaphone', title: L('EU project promotion', 'EU-hankkeiden näkyvyys'), text: L('Communication and dissemination support: project identity, web content, newsletters and event coverage.', 'Viestintä- ja levitystukea: hankkeen ilme, verkkosisällöt, uutiskirjeet ja tapahtumaviestintä.'), bullets: [] },
    { icon: 'share', title: L('Social media', 'Sosiaalinen media'), text: L('Channel setup, content calendars and regular posts on the platforms your audience uses.', 'Kanavien perustaminen, sisältökalenterit ja säännölliset julkaisut alustoilla, joita yleisösi käyttää.'), bullets: [] },
    { icon: 'video', title: L('Short videos', 'Lyhytvideot'), text: L('Clear, engaging clips that explain your results in under a minute.', 'Selkeitä ja kiinnostavia videoita, jotka kertovat tuloksistasi alle minuutissa.'), bullets: [] },
    { icon: 'chart', title: L('Campaigns & reporting', 'Kampanjat ja raportointi'), text: L('Targeted campaigns with plain reach and engagement reports for your project reviews.', 'Kohdennettuja kampanjoita sekä selkeät tavoittavuus- ja sitoutumisraportit hankkeesi katselmointeihin.'), bullets: [] },
  ],

  // Reklam: "How it works" adımları
  adSteps: [
    { title: L('Listen', 'Kuuntelemme'), text: L('We learn your goals, audiences and dissemination plan.', 'Selvitämme tavoitteesi, kohderyhmäsi ja levityssuunnitelmasi.') },
    { title: L('Create', 'Luomme'), text: L('Visuals, videos and posts in one consistent project identity.', 'Visuaalit, videot ja julkaisut yhtenäisellä hankeilmeellä.') },
    { title: L('Grow & report', 'Kasvatamme ja raportoimme'), text: L('We publish, engage the community and report the results.', 'Julkaisemme, aktivoimme yhteisöä ja raportoimme tulokset.') },
  ],

  // Oyunlar: öne çıkan (yayında olan) oyun ve uygulamalar. İlki giriş sayfasında da görünür.
  gamesFeatured: [
    {
      id: 'castle-conquest',
      name: 'Castle Conquest',
      tag: L('Now on Google Play', 'Nyt Google Playssa'),
      text: L("A siege strategy game where sharp minds win wars. March through 60 legendary cities, unleash siege weapons, solve the great castle's riddle and duel your friends online.", 'Piiritysstrategiapeli, jossa terävä mieli voittaa sodat. Marssi 60 legendaarisen kaupungin halki, ota piirityskoneet käyttöön, ratkaise suuren linnan arvoitus ja haasta ystäväsi verkossa.'),
      ticks: [
        L('440 battles across 60 legendary cities', '440 taistelua 60 legendaarisessa kaupungissa'),
        L('Siege weapons: trebuchet, Greek fire, boiling oil', 'Piirityskoneet: heittokone, kreikkalainen tuli, kiehuva öljy'),
        L('Math riddles that grow with you', 'Matematiikka-arvoitukset, jotka vaikeutuvat kanssasi'),
        L('Online duels and a world ranking', 'Kaksintaistelut verkossa ja maailmanranking'),
      ],
      banner: '/img/castle-conquest-banner.webp',
      icon: '/img/castle-conquest-icon.webp',
      storeUrl: 'https://play.google.com/store/apps/details?id=com.core8tech.castleconquest',
      storeLabel: L('Get it on Google Play', 'Lataa Google Playsta'),
      privacyUrl: 'privacy/castle-conquest',
      onHome: true,
    },
  ],

  // Oyunlar: yakında gelecekler
  gamesSoon: [
    { name: 'Castle Conquest 3D', tag: L('Coming soon', 'Tulossa pian'), text: L('The siege goes 3D, planned for PC on Steam.', 'Piiritys siirtyy 3D:hen, suunnitteilla PC:lle Steamiin.'), art: 'art:cc3d' },
    { name: 'Paws & Tidy', tag: L('Coming soon', 'Tulossa pian'), text: L('A cosy room-tidying puzzle game with cats and dogs.', 'Kodikas huoneen siivouspeli kissojen ja koirien seurassa.'), art: 'art:paws' },
    { name: 'Trekiko', tag: L('Coming soon', 'Tulossa pian'), text: L('Science-based brain games for children aged 2 to 13.', 'Tutkimukseen perustuvia aivopelejä 2–13-vuotiaille lapsille.'), art: 'art:trek' },
    { name: 'Finland Kids Academy', tag: L('Coming soon', 'Tulossa pian'), text: L('', ''), art: 'art:fka' },
  ],

  // Oyunlar: "How we make games" adımları
  gamesHow: [
    { title: L('Prototype & play-test', 'Prototyyppi ja testaus'), text: L('We test early ideas with real players, from kids to grown-ups.', 'Testaamme ideat varhain oikeilla pelaajilla, lapsista aikuisiin.') },
    { title: L('Polish', 'Viimeistely'), text: L('Sound, motion and feel get as much care as the rules.', 'Ääni, liike ja pelituntuma saavat yhtä paljon huomiota kuin säännöt.') },
    { title: L('Launch & listen', 'Julkaisu ja kuuntelu'), text: L('We keep improving after launch, guided by player feedback.', 'Kehitämme peliä julkaisun jälkeenkin pelaajien palautteen pohjalta.') },
  ],

  // Giriş: rakamlar şeridi
  homeStrip: [
    { number: '3', label: L('worlds', 'maailmaa') },
    { number: '1', label: L('address', 'osoite') },
    { number: '2', label: L('languages', 'kieltä') },
    { number: '1', label: L('EU research project', 'EU-tutkimushanke') },
  ],

  // Alt bilgi: sosyal medya bağlantıları (boşsa görünmez)
  socialLinks: [],
};

// Gizlilik sayfaları (adres: /privacy/<id>). Metin basit biçimdedir:
// "## Başlık", boş satırla ayrılan paragraflar, "- " ile başlayan maddeler, [yazı](adres) bağlantıları.
export const PRIVACY = {
  'castle-conquest': {
    title: 'Castle Conquest Privacy Policy',
    body: `Effective date: 17 December 2026. Developer: Core8tech.

Castle Conquest (“the game”) is a siege strategy game published by Core8tech. This policy explains what data the game handles and why.

## Data we collect

- An anonymous player ID created by Google Firebase Authentication the first time you open the game. It is not linked to your name, email or phone number.
- Game progress: campaign stars, best battle reached and your world ranking score.
- Online match data: the moves and game state sent between you and a friend during an online duel. Match rooms are deleted when the players leave.

The game does not ask for your name, email, contacts, precise location, photos, or payment information. The game has no chat.

## How we use it

Game data is used only to run the game: save your progress, show the world ranking and connect online matches. We do not sell your data. Advertising data is handled by Google as described below.

## Where it is stored

Data is stored in Google Firebase (Realtime Database, europe-west1 region) and sent over encrypted connections. Google processes it as our service provider under the [Firebase privacy terms](https://firebase.google.com/support/privacy).

## Advertising

The game shows ads from Google AdMob: a banner on menu and result screens, and a full-screen ad between some career battles. Ads never appear during a battle.

To show and measure ads and to prevent fraud, the Google Mobile Ads SDK sends Google your device’s advertising ID, your IP address (which can indicate your approximate location), how you interact with ads and the app, and diagnostic data such as crash logs. Google handles this data under its own policy: [How Google uses information from sites or apps that use its services](https://policies.google.com/technologies/partner-sites).

In the EEA, the UK and Switzerland, the game asks for your consent through Google’s consent message the first time you open it. You can change your choice at any time with “Ad privacy settings” in the game menu. You can also reset or delete your advertising ID in your Android settings.

## Children

The game is not directed at children under 13 and does not knowingly collect personal information from them.

## Your choices

You can delete local progress by clearing the app’s data or uninstalling it. To delete your server data, email [info@core8tech.com](mailto:info@core8tech.com?subject=Castle%20Conquest%20data%20deletion) with the subject “Castle Conquest data deletion”. Within 30 days we delete your anonymous player ID, game progress and ranking entry.

## Changes

If new features change what data the game handles, this page will be updated before the change ships.

## Contact

Core8tech — [info@core8tech.com](mailto:info@core8tech.com)`,
  },
};
