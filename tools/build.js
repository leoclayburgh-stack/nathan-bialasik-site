#!/usr/bin/env node
/*
 * Site generator for nathan-bialasik-site. No dependencies.
 *
 *   node tools/build.js
 *
 * Writes every .html page, sitemap.xml and robots.txt at the repository root.
 * Edit text here (or in tools/strings.json for the home page), run it, commit the result.
 *
 * The two switches to change on launch day are SITE and INDEXABLE just below
 * (and the X-Robots-Tag header in vercel.json).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

/* ---------- Launch switches ---------- */
const SITE = 'https://nathanbialasik.com';               // the real domain (bought on Vercel, 8 Dec 2026)
const INDEXABLE = true;                                  // launched 8 Dec 2026

/* ---------- Facts used on several pages ---------- */
const PHONE = '+33626694685', PHONE_TXT = '+33 6 26 69 46 85';
const EMAIL = 'nathan.bialasik@gmail.com';
const BCE = '1045.061.766';            // numéro d'entreprise (BCE)
const INAMI = '0/90220/26/001';         // numéro INAMI, utile pour les mutuelles
const INSTAGRAM = 'https://instagram.com/kisalaib';
const REVIEW = 'https://g.page/r/CUWoZYQvlA_LEBM/review';                     // Google review link (g.page/r/…/review). Empty = no link shown anywhere.
const REVIEW_TXT = { fr: 'Laisser un avis Google', en: 'Leave a Google review' };
const book = (l) => 'https://calendar.helena.care/' + l + '/bialasik-nathan/1035932';
const HOURS = [ // [schema.org day, fr, en, opens, closes]
  ['Monday', 'Lundi', 'Monday', '15:00', '19:30'],
  ['Tuesday', 'Mardi', 'Tuesday', '15:00', '19:30'],
  ['Wednesday', 'Mercredi', 'Wednesday', '12:00', '19:30'],
  ['Thursday', 'Jeudi', 'Thursday', '15:00', '19:30'],
  ['Friday', 'Vendredi', 'Friday', '15:00', '19:30'],
  ['Saturday', 'Samedi', 'Saturday', '10:00', '13:30'],
];
const AREA = ['Uccle', 'Ixelles', 'Forest', 'Saint-Gilles', 'Watermael-Boitsfort', 'Linkebeek', 'Drogenbos', 'Rhode-Saint-Genèse'];
const PRICES = [['price1Title', 80], ['price5Title', 80], ['price2Title', 60], ['price3Title', 100], ['price4Title', 120]];

/* ---------- Routes ---------- */
const ROUTES = {
  home:     { fr: '/',                     en: '/en' },
  sport:    { fr: '/osteopathie-du-sport', en: '/en/sports-osteopathy' },
  training: { fr: '/preparation-physique', en: '/en/performance-training' },
  info:     { fr: '/infos-pratiques',      en: '/en/practical-information' },
  legal:    { fr: '/mentions-legales',     en: '/en/legal-notice' },
  privacy:  { fr: '/confidentialite',      en: '/en/privacy' },
};
const fileFor = (route) => route === '/' ? 'index.html' : route === '/en' ? 'en/index.html' : route.slice(1) + '.html';

/* ---------- Strings ---------- */
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'strings.json'), 'utf8'));
Object.assign(T.fr, {
  langLabel: 'Langue', menu: 'Menu', navMain: 'Navigation principale',
  hoursTitle: 'Horaires', closed: 'Sur appel', sunday: 'Dimanche', pagesTitle: 'En savoir plus',
  pSport: 'Ostéopathie du sport', pTraining: 'Préparation physique', pInfo: 'Infos pratiques', pLegal: 'Mentions légales', pPrivacy: 'Confidentialité',
  moreSport: "En savoir plus sur l'ostéopathie du sport", moreTraining: 'Retour au sport et préparation physique : le détail', moreInfo: 'Horaires, adresse et infos pratiques',
  altHero: 'Athlète en sprint sur une piste', altPortrait: 'Portrait de Nathan Bialasik', altTraining: 'Coucher de soleil sur la mer',
  altKineis: 'Intérieur du Kineis Gym, Uccle', altAltitude: 'Altitude Gym', altInsta1: "Nathan sortant de l'eau lors d'un triathlon", altInsta2: 'Nathan en course sur un semi-marathon',
  ctaBlockTitle: 'Prendre rendez-vous en ligne', ctaBlockBody: 'Choisissez le type de consultation et un créneau qui vous convient.',
});
Object.assign(T.en, {
  langLabel: 'Language', menu: 'Menu', navMain: 'Main navigation',
  hoursTitle: 'Opening hours', closed: 'On call', sunday: 'Sunday', pagesTitle: 'More',
  pSport: 'Sports osteopathy', pTraining: 'Performance training', pInfo: 'Practical information', pLegal: 'Legal notice', pPrivacy: 'Privacy',
  moreSport: 'More about sports osteopathy', moreTraining: 'Return to sport and performance training in detail', moreInfo: 'Opening hours, address and practical information',
  altHero: 'Athlete sprinting on a running track', altPortrait: 'Portrait of Nathan Bialasik', altTraining: 'Sunset over the sea',
  altKineis: 'Inside Kineis Gym, Uccle', altAltitude: 'Altitude Gym', altInsta1: 'Nathan running out of the water at a triathlon', altInsta2: 'Nathan racing a half-marathon',
  ctaBlockTitle: 'Book an appointment online', ctaBlockBody: 'Choose the type of consultation and a time that suits you.',
});

/* ---------- Helpers ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const list = (items) => '<ul class="list">\n' + items.map((i) => '        <li>' + i + '</li>').join('\n') + '\n      </ul>';
const facts = (rows) => '<dl class="facts">\n' + rows.map(([k, v]) => '        <div><dt>' + k + '</dt><dd>' + v + '</dd></div>').join('\n') + '\n      </dl>';
const section = (title, body) => '    <section>\n      <h2>' + title + '</h2>\n      ' + body + '\n    </section>';
const p = (s) => '<p>' + s + '</p>';
const hoursRows = (l) => HOURS.map((h) => [l === 'fr' ? h[1] : h[2], h[3] + ' – ' + h[4]]).concat([[T[l].sunday, T[l].closed]]);

/* ---------- Shared head / header / footer ---------- */
function head(l, key, title, desc) {
  const r = ROUTES[key];
  const robots = INDEXABLE ? '' : '  <meta name="robots" content="noindex">\n';
  return `<!DOCTYPE html>
<html lang="${l}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
${robots}  <link rel="canonical" href="${SITE}${r[l]}">
  <link rel="alternate" hreflang="fr" href="${SITE}${r.fr}">
  <link rel="alternate" hreflang="en" href="${SITE}${r.en}">
  <link rel="alternate" hreflang="x-default" href="${SITE}${r.fr}">
  <meta name="theme-color" content="#efece6">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${l === 'fr' ? 'fr_BE' : 'en_GB'}">
  <meta property="og:url" content="${SITE}${r[l]}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${SITE}/assets/img/hero-1600.jpg">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/assets/fonts/space-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.css">
`;
}

function header(l, key) {
  const t = T[l], home = ROUTES.home[l], r = ROUTES[key];
  const a = (id) => (key === 'home' ? '#' + id : home + '#' + id);
  const lang = (code) => `<a href="${r[code]}" hreflang="${code}" lang="${code}" data-lang="${code}"${code === l ? ' aria-current="true"' : ''}>${code.toUpperCase()}</a>`;
  return `<a class="skip" href="#main">${esc(t.skip)}</a>

<header class="site-header">
  <a href="${key === 'home' ? '#top' : home}" class="brand">Nathan Bialasik</a>

  <nav class="nav" id="nav" aria-label="${esc(t.navMain)}">
    <a href="${a('top')}">${esc(t.navHome)}</a>
    <a href="${a('training')}">${esc(t.navTraining)}</a>
    <a href="${a('media')}">${esc(t.navMedia)}</a>
    <a href="${a('contact')}">${esc(t.navContact)}</a>
    <a href="${book(l)}" target="_blank" rel="noopener" class="btn btn-dark nav-cta">${esc(t.cta)}</a>
  </nav>

  <div class="header-right">
    <div class="lang" role="group" aria-label="${esc(t.langLabel)}">
      ${lang('fr')}
      ${lang('en')}
    </div>
    <a href="${book(l)}" target="_blank" rel="noopener" class="btn btn-dark header-cta">${esc(t.cta)}</a>
    <button type="button" class="menu-toggle" id="menuToggle" aria-expanded="false" aria-controls="nav" aria-label="${esc(t.menu)}">
      <span></span><span></span>
    </button>
  </div>
</header>
`;
}

function footer(l) {
  const t = T[l], u = (k) => ROUTES[k][l];
  const hours = hoursRows(l).map(([d, h]) => `    <span>${esc(d)} · ${h}</span>`).join('\n');
  return `<footer id="contact" class="site-footer">
  <div class="footer-main">
    <span class="footer-title">${esc(t.footerTitle)}</span>
    <a href="${book(l)}" target="_blank" rel="noopener" class="btn btn-dark">${esc(t.cta)}</a>
  </div>
  <div class="footer-col">
    <span class="muted">Contact</span>
    <a href="tel:${PHONE}">${PHONE_TXT}</a>
    <a href="mailto:${EMAIL}">${EMAIL}</a>
    <a href="${INSTAGRAM}" target="_blank" rel="noopener">Instagram</a>${REVIEW ? `
    <a href="${REVIEW}" target="_blank" rel="noopener">${esc(REVIEW_TXT[l])}</a>` : ''}
  </div>
  <div class="footer-col">
    <span class="muted">${esc(t.footerPlaces)}</span>
    <span>Kineis Gym — Uccle</span>
    <span>Altitude Gym — Waterloo</span>
  </div>
  <div class="footer-col">
    <span class="muted">${esc(t.hoursTitle)}</span>
${hours}
  </div>
  <div class="footer-col">
    <span class="muted">${esc(t.pagesTitle)}</span>
    <a href="${u('sport')}">${esc(t.pSport)}</a>
    <a href="${u('training')}">${esc(t.pTraining)}</a>
    <a href="${u('info')}">${esc(t.pInfo)}</a>
    <a href="${u('legal')}">${esc(t.pLegal)}</a>
    <a href="${u('privacy')}">${esc(t.pPrivacy)}</a>
  </div>
</footer>

<div class="mobile-cta">
  <a href="${book(l)}" target="_blank" rel="noopener" class="btn btn-dark">${esc(t.cta)}</a>
</div>

<script src="/script.js" defer></script>
<script src="/_vercel/insights/script.js" defer></script>
</body>
</html>
`;
}

/* ---------- Structured data (what Google reads for the practice) ---------- */
function jsonLd(l, desc) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'MedicalBusiness',
    '@id': SITE + '/#practice',
    name: l === 'fr' ? 'Nathan Bialasik, Ostéopathe D.O.' : 'Nathan Bialasik, Osteopath D.O.',
    description: desc,
    url: SITE + ROUTES.home[l],
    image: SITE + '/assets/img/portrait-smile-1254.jpg',
    telephone: PHONE,
    email: EMAIL,
    priceRange: '60 € – 120 €',
    identifier: { '@type': 'PropertyValue', propertyID: 'BCE', value: BCE },
    address: { '@type': 'PostalAddress', streetAddress: 'Avenue Winston Churchill 84', postalCode: '1180', addressLocality: 'Uccle', addressRegion: 'Bruxelles', addressCountry: 'BE' },
    geo: { '@type': 'GeoCoordinates', latitude: 50.812547, longitude: 4.352043 },
    openingHoursSpecification: HOURS.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: 'https://schema.org/' + h[0], opens: h[3], closes: h[4] })),
    areaServed: AREA.map((n) => ({ '@type': 'City', name: n })),
    knowsLanguage: ['fr', 'en'],
    sameAs: [INSTAGRAM],
    potentialAction: { '@type': 'ReserveAction', target: book(l) },
    employee: {
      '@type': 'Person', name: 'Nathan Bialasik', jobTitle: l === 'fr' ? 'Ostéopathe D.O.' : 'Osteopath D.O.',
      alumniOf: ['Université libre de Bruxelles', 'Universidade de Lisboa', 'INSEP'].map((n) => ({ '@type': 'CollegeOrUniversity', name: n })),
    },
  };
  return '  <script type="application/ld+json">' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>\n';
}

/* ---------- Home ---------- */
const HOME_META = {
  fr: ['Nathan Bialasik — Ostéopathe du sport D.O. à Uccle, Bruxelles',
       'Ostéopathe D.O. à Uccle : ostéopathie, traumatologie du sport et préparation physique. Consultations au cabinet et à domicile. Prise de rendez-vous en ligne.'],
  en: ['Nathan Bialasik — Sports Osteopath D.O. in Uccle, Brussels',
       'Osteopath D.O. in Uccle: osteopathy, sports traumatology and performance training. Consultations at the practice and at home. Book online.'],
};
function home(l) {
  const vars = Object.assign({}, T[l], { book: book(l), urlSport: ROUTES.sport[l], urlTraining: ROUTES.training[l], urlInfo: ROUTES.info[l] });
  const main = fs.readFileSync(path.join(__dirname, 'home-main.html'), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (vars[k] == null) throw new Error('home: no "' + k + '" for ' + l);
    return /^(book|url)/.test(k) ? vars[k] : esc(vars[k]);
  });
  const [title, desc] = HOME_META[l];
  return head(l, 'home', title, desc) + jsonLd(l, desc) + '</head>\n<body>\n' + header(l, 'home') + '\n<main id="main">\n' + main + '</main>\n\n' + footer(l);
}

/* ---------- Inner pages ---------- */
function page(l, key, c) {
  const t = T[l];
  const cta = c.noCta ? '' : `
  <aside class="page-cta">
    <div>
      <h2>${esc(t.ctaBlockTitle)}</h2>
      <p>${esc(t.ctaBlockBody)}</p>
    </div>
    <a href="${book(l)}" target="_blank" rel="noopener" class="btn btn-gold">${esc(t.cta)} →</a>
  </aside>`;
  return head(l, key, c.title, c.desc) + '</head>\n<body>\n' + header(l, key) + `
<main id="main" class="page">
  <header class="page-head">
    <span class="eyebrow">${c.eyebrow}</span>
    <h1>${c.h1}</h1>
    <p class="lead">${c.lead}</p>
  </header>
  <div class="page-body">
${c.sections.map(([h, b]) => section(h, b)).join('\n')}
  </div>${cta}
</main>

` + footer(l);
}

const link = (l, key, text) => `<a class="inline" href="${ROUTES[key][l]}">${text}</a>`;
const ext = (href, text) => `<a class="inline" href="${href}" target="_blank" rel="noopener">${text}</a>`;

const PAGES = {
  /* ----- Sports osteopathy ----- */
  sport: {
    fr: (l) => ({
      title: 'Ostéopathie du sport à Uccle, Bruxelles — Nathan Bialasik',
      desc: "Ostéopathie du sport à Uccle : blessures, douleurs liées à l'entraînement, retour au terrain. Nathan Bialasik, ostéopathe D.O. formé en sciences du sport.",
      eyebrow: 'Ostéopathie du sport', h1: 'Ostéopathie du sport à Uccle',
      lead: 'Pour les sportifs, du loisir à la compétition : comprendre la blessure, la traiter, puis préparer le retour au terrain.',
      sections: [
        ['Pour qui ?', p("Coureurs, triathlètes, joueurs de sports collectifs, pratiquants en salle : toute personne dont le corps est sollicité par l'entraînement, quel que soit le niveau. Les patients non sportifs sont bien entendu les bienvenus.")],
        ['Motifs de consultation fréquents', list(['Douleurs du dos et de la nuque', 'Suites d’entorse de cheville', 'Douleurs de genou, de hanche ou d’épaule', 'Douleurs tendineuses liées à la charge d’entraînement', 'Gêne ou appréhension à la reprise après une blessure']) +
          '\n      ' + p("L'ostéopathie ne remplace pas un avis médical. Après un traumatisme important, ou en cas de doute, consultez d'abord un médecin.")],
        ['Comment se déroule une consultation', list(['Un échange sur votre histoire, votre pratique sportive et vos objectifs', 'Une évaluation du mouvement et des tests cliniques', 'Un traitement manuel adapté à ce qui a été trouvé', 'Des conseils et des exercices, et si nécessaire un plan de reprise'])],
        ['Une formation orientée vers le sport', list(['Université libre de Bruxelles — ' + T.fr.edu1, 'Université de Lisbonne — ' + T.fr.edu2, 'INSEP — ' + T.fr.edu3])],
        ['Et après le traitement ?', p('Le soin peut se prolonger en salle, avec un programme de ' + link(l, 'training', 'retour au sport et de préparation physique') + '. Tarifs, horaires et adresse sont sur la page ' + link(l, 'info', 'infos pratiques') + '.')],
      ],
    }),
    en: (l) => ({
      title: 'Sports Osteopathy in Uccle, Brussels — Nathan Bialasik',
      desc: 'Sports osteopathy in Uccle: injuries, training-related pain and return to sport. Nathan Bialasik, osteopath D.O. trained in sports science.',
      eyebrow: 'Sports osteopathy', h1: 'Sports osteopathy in Uccle',
      lead: 'For athletes at every level: understand the injury, treat it, then prepare the return to sport.',
      sections: [
        ['Who is it for?', p('Runners, triathletes, team-sport players, gym-goers: anyone whose body is loaded by training, whatever the level. Non-athletes are of course welcome too.')],
        ['Common reasons to book', list(['Back and neck pain', 'Recovery after an ankle sprain', 'Knee, hip or shoulder pain', 'Tendon pain linked to training load', 'Discomfort or apprehension when returning after an injury']) +
          '\n      ' + p('Osteopathy does not replace medical advice. After a significant injury, or if in doubt, see a doctor first.')],
        ['What happens in a consultation', list(['A conversation about your history, your sport and your goals', 'A movement assessment and clinical tests', 'Manual treatment adapted to what was found', 'Advice and exercises, and a return plan where needed'])],
        ['Training focused on sport', list(['Université libre de Bruxelles — ' + T.en.edu1, 'University of Lisbon — ' + T.en.edu2, 'INSEP — ' + T.en.edu3])],
        ['And after treatment?', p('Care can continue in the gym with a ' + link(l, 'training', 'return-to-sport and performance training') + ' programme. Prices, opening hours and the address are on the ' + link(l, 'info', 'practical information') + ' page.')],
      ],
    }),
  },

  /* ----- Performance training ----- */
  training: {
    fr: (l) => ({
      title: 'Préparation physique et retour au sport à Uccle — Nathan Bialasik',
      desc: 'Retour au sport après blessure et préparation physique individualisée à Uccle, par un ostéopathe D.O. certifié en préparation physique de haut niveau.',
      eyebrow: 'Préparation physique', h1: 'Préparation physique et retour au sport',
      lead: 'Du soin à la performance : un programme construit sur une évaluation, suivi en salle à Uccle.',
      sections: [
        ['Retour au sport après blessure', p("Entre la fin de la douleur et le retour à la compétition, il reste une étape : réhabituer progressivement le corps à la charge. Le programme avance par paliers, selon vos progrès plutôt que selon un calendrier fixe.")],
        ['Préparation physique', p("Force, puissance, endurance, vitesse : un travail individualisé pour préparer une saison, une course ou un objectif précis, adapté à votre sport et à votre niveau.")],
        ['Qualité du mouvement et prévention', p("Mieux bouger pour mieux encaisser l'entraînement : mobilité, contrôle et renforcement ciblés sur les points faibles identifiés lors de l'évaluation.")],
        ['Comment ça se passe', list(['Une évaluation initiale de votre mouvement et de vos capacités', 'Un programme individualisé, construit avec vous', 'Des séances encadrées au Kineis Gym, à Uccle', 'Un suivi et des ajustements au fil de votre progression'])],
        ['Tarif', p('La séance « ' + T.fr.price2Title + ' » est à 60 €. Les autres tarifs et les horaires sont sur la page ' + link(l, 'info', 'infos pratiques') + '. Pour le volet soin, voir ' + link(l, 'sport', "l'ostéopathie du sport") + '.')],
      ],
    }),
    en: (l) => ({
      title: 'Performance Training and Return to Sport in Uccle — Nathan Bialasik',
      desc: 'Return to sport after injury and individual performance training in Uccle, with an osteopath D.O. certified in high-performance strength and conditioning.',
      eyebrow: 'Performance training', h1: 'Performance training and return to sport',
      lead: 'From treatment to performance: a programme built on an assessment and coached in the gym in Uccle.',
      sections: [
        ['Return to sport after injury', p('Between the end of pain and the return to competition there is one more step: gradually getting the body used to load again. The programme moves forward in stages, based on your progress rather than a fixed calendar.')],
        ['Strength and conditioning', p('Strength, power, endurance, speed: individual work to prepare a season, a race or a specific goal, adapted to your sport and your level.')],
        ['Movement quality and prevention', p('Move better to cope better with training: mobility, control and strengthening aimed at the weak points found in the assessment.')],
        ['How it works', list(['An initial assessment of your movement and capacities', 'An individual programme, built with you', 'Coached sessions at Kineis Gym in Uccle', 'Follow-up and adjustments as you progress'])],
        ['Price', p('The “' + T.en.price2Title + '” session costs €60. Other prices and opening hours are on the ' + link(l, 'info', 'practical information') + ' page. For the treatment side, see ' + link(l, 'sport', 'sports osteopathy') + '.')],
      ],
    }),
  },

  /* ----- Practical information ----- */
  info: {
    fr: (l) => ({
      title: 'Infos pratiques — Nathan Bialasik, ostéopathe à Uccle',
      desc: "Adresse, horaires, tarifs, consultations à domicile et prise de rendez-vous : toutes les informations pratiques pour consulter Nathan Bialasik, ostéopathe D.O. à Uccle.",
      eyebrow: 'Infos pratiques', h1: 'Infos pratiques',
      lead: 'Adresse, horaires, tarifs et prise de rendez-vous.',
      sections: [
        ['Adresse', p('Kineis Gym<br>Avenue Winston Churchill 84, 1180 Uccle (Bruxelles)') + '\n      ' + p('Un second lieu ouvrira prochainement à Waterloo.')],
        ['Horaires', facts(hoursRows(l)) + '\n      ' + p('Le dimanche : sur appel uniquement, pour les urgences et les consultations à domicile.')],
        ['Tarifs', facts(PRICES.map(([k, v]) => [esc(T.fr[k]), v + ' €']))],
        ['Consultations à domicile', p('Sur appel téléphonique préalable au <a class="inline" href="tel:' + PHONE + '">' + PHONE_TXT + '</a>, dans les communes suivantes : ' + AREA.join(', ') + '.')],
        ['Consultation urgente', p('Le samedi ou en dehors des horaires habituels, par téléphone au <a class="inline" href="tel:' + PHONE + '">' + PHONE_TXT + '</a>, selon les disponibilités.')],
        ['Prendre rendez-vous', p('La réservation se fait en ligne via ' + ext(book(l), 'Helena Pro') + ', ou par téléphone au <a class="inline" href="tel:' + PHONE + '">' + PHONE_TXT + '</a>. Les consultations se déroulent en français ou en anglais.')],
        ['Remboursement', p("Les consultations d'ostéopathie ne sont pas remboursées par l'assurance obligatoire. La plupart des mutualités prévoient une intervention via leur assurance complémentaire : renseignez-vous auprès de la vôtre. Numéro INAMI : " + INAMI + '.')],
        ['Urgence médicale', p("En cas d'urgence médicale, appelez le 112.")],
      ],
    }),
    en: (l) => ({
      title: 'Practical Information — Nathan Bialasik, Osteopath in Uccle',
      desc: 'Address, opening hours, prices, home visits and booking: everything you need to see Nathan Bialasik, osteopath D.O. in Uccle, Brussels.',
      eyebrow: 'Practical information', h1: 'Practical information',
      lead: 'Address, opening hours, prices and booking.',
      sections: [
        ['Address', p('Kineis Gym<br>Avenue Winston Churchill 84, 1180 Uccle (Brussels)') + '\n      ' + p('A second location will open soon in Waterloo.')],
        ['Opening hours', facts(hoursRows(l)) + '\n      ' + p('Sundays: on call only, for urgent consultations and home visits.')],
        ['Prices', facts(PRICES.map(([k, v]) => [esc(T.en[k]), '€' + v]))],
        ['Home visits', p('Please call first on <a class="inline" href="tel:' + PHONE + '">' + PHONE_TXT + '</a>. Available in the following municipalities: ' + AREA.join(', ') + '.')],
        ['Urgent consultation', p('On Saturdays or outside regular hours, by phone on <a class="inline" href="tel:' + PHONE + '">' + PHONE_TXT + '</a>, subject to availability.')],
        ['Booking', p('Book online through ' + ext(book(l), 'Helena Pro') + ', or by phone on <a class="inline" href="tel:' + PHONE + '">' + PHONE_TXT + '</a>. Consultations are held in French or English.')],
        ['Reimbursement', p('Osteopathy is not reimbursed by Belgian compulsory health insurance. Most mutualities contribute through their complementary insurance: check with yours. INAMI number: ' + INAMI + '.')],
        ['Medical emergency', p('In a medical emergency, call 112.')],
      ],
    }),
  },

  /* ----- Legal notice ----- */
  legal: {
    fr: () => ({
      noCta: true,
      title: 'Mentions légales — Nathan Bialasik, ostéopathe D.O.',
      desc: 'Mentions légales du site de Nathan Bialasik, ostéopathe D.O. à Uccle.',
      eyebrow: 'Mentions légales', h1: 'Mentions légales', lead: 'Qui édite ce site et dans quelles conditions.',
      sections: [
        ['Éditeur du site', p('Nathan Bialasik, ostéopathe D.O. (indépendant)<br>Avenue Winston Churchill 84, 1180 Uccle, Belgique<br>Numéro d’entreprise (BCE) : ' + BCE + '<br>Numéro INAMI : ' + INAMI + '<br>Téléphone : <a class="inline" href="tel:' + PHONE + '">' + PHONE_TXT + '</a><br>E-mail : <a class="inline" href="mailto:' + EMAIL + '">' + EMAIL + '</a>')],
        ['Hébergement', p('Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis — vercel.com')],
        ['Contenu du site', p("Les informations publiées sur ce site sont générales. Elles ne constituent pas un avis médical et ne remplacent pas une consultation. En cas d'urgence, appelez le 112.")],
        ['Propriété intellectuelle', p("Les textes et photographies de ce site ne peuvent être reproduits sans accord préalable.")],
        ['Liens externes', p("Ce site renvoie vers des services tiers (prise de rendez-vous Helena Pro, Instagram). Leur contenu et leur politique de confidentialité relèvent de leurs éditeurs.")],
      ],
    }),
    en: () => ({
      noCta: true,
      title: 'Legal Notice — Nathan Bialasik, Osteopath D.O.',
      desc: 'Legal notice for the website of Nathan Bialasik, osteopath D.O. in Uccle, Brussels.',
      eyebrow: 'Legal notice', h1: 'Legal notice', lead: 'Who publishes this site, and on what terms.',
      sections: [
        ['Publisher', p('Nathan Bialasik, osteopath D.O. (self-employed)<br>Avenue Winston Churchill 84, 1180 Uccle, Belgium<br>Enterprise number (BCE/KBO): ' + BCE + '<br>INAMI/RIZIV number: ' + INAMI + '<br>Phone: <a class="inline" href="tel:' + PHONE + '">' + PHONE_TXT + '</a><br>Email: <a class="inline" href="mailto:' + EMAIL + '">' + EMAIL + '</a>')],
        ['Hosting', p('Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, United States — vercel.com')],
        ['Content', p('The information on this site is general. It is not medical advice and does not replace a consultation. In an emergency, call 112.')],
        ['Intellectual property', p('The text and photographs on this site may not be reproduced without prior agreement.')],
        ['External links', p('This site links to third-party services (Helena Pro booking, Instagram). Their content and privacy policies are the responsibility of their publishers.')],
      ],
    }),
  },

  /* ----- Privacy ----- */
  privacy: {
    fr: () => ({
      noCta: true,
      title: 'Confidentialité — Nathan Bialasik, ostéopathe D.O.',
      desc: 'Quelles données ce site traite, et quels sont vos droits.',
      eyebrow: 'Confidentialité', h1: 'Confidentialité', lead: 'Ce site collecte le strict minimum. Voici quoi, et pourquoi.',
      sections: [
        ['Responsable du traitement', p('Nathan Bialasik, Avenue Winston Churchill 84, 1180 Uccle — <a class="inline" href="mailto:' + EMAIL + '">' + EMAIL + '</a>')],
        ['Ce que ce site enregistre', list(['Aucun formulaire : ce site ne vous demande aucune donnée personnelle.', 'Un cookie de préférence de langue, déposé uniquement lorsque vous changez de langue, pour afficher le site dans la langue choisie.', "Des statistiques de fréquentation anonymes et agrégées (pages vues, pays, type d'appareil), sans cookie et sans suivi individuel.", "Les journaux techniques de l'hébergeur (adresse IP, date, page demandée), nécessaires au fonctionnement et à la sécurité du site."])],
        ['Prise de rendez-vous', p('La réservation se fait sur la plateforme Helena Pro, qui traite les données que vous y saisissez selon sa propre politique de confidentialité. Les données de santé liées à votre suivi ne transitent pas par ce site.')],
        ['Vos droits', p("Vous pouvez demander l'accès à vos données, leur rectification ou leur effacement en écrivant à l'adresse ci-dessus. Vous pouvez aussi introduire une réclamation auprès de l'Autorité de protection des données (autoriteprotectiondonnees.be).")],
      ],
    }),
    en: () => ({
      noCta: true,
      title: 'Privacy — Nathan Bialasik, Osteopath D.O.',
      desc: 'What data this site processes, and what your rights are.',
      eyebrow: 'Privacy', h1: 'Privacy', lead: 'This site collects the bare minimum. Here is what, and why.',
      sections: [
        ['Data controller', p('Nathan Bialasik, Avenue Winston Churchill 84, 1180 Uccle — <a class="inline" href="mailto:' + EMAIL + '">' + EMAIL + '</a>')],
        ['What this site records', list(['No forms: this site does not ask you for any personal data.', 'A language-preference cookie, set only when you switch language, so the site shows in the language you chose.', 'Anonymous, aggregated visit statistics (page views, country, device type), with no cookie and no individual tracking.', 'The host’s technical logs (IP address, date, page requested), needed to run and secure the site.'])],
        ['Booking', p('Booking takes place on the Helena Pro platform, which processes the data you enter there under its own privacy policy. Health data related to your care does not pass through this site.')],
        ['Your rights', p('You can ask to access, correct or erase your data by writing to the address above. You can also lodge a complaint with the Belgian Data Protection Authority (dataprotectionauthority.be).')],
      ],
    }),
  },
};

/* ---------- Write everything ---------- */
const written = [];
function write(file, content) {
  const full = path.join(ROOT, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
  written.push(file);
}
for (const l of ['fr', 'en']) {
  write(fileFor(ROUTES.home[l]), home(l));
  for (const key of Object.keys(PAGES)) write(fileFor(ROUTES[key][l]), page(l, key, PAGES[key][l](l)));
}
const urls = Object.values(ROUTES).map((r) => ['fr', 'en'].map((l) =>
  `  <url>\n    <loc>${SITE}${r[l]}</loc>\n    <xhtml:link rel="alternate" hreflang="fr" href="${SITE}${r.fr}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${r.en}"/>\n  </url>`).join('\n')).join('\n');
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('wrote ' + written.length + ' files' + (INDEXABLE ? '' : ' (search engines told not to index)'));
