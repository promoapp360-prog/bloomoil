'use strict';
/*
 * Seed iniziale del tenant Bloom Oil Hair Spa (Roma).
 * Contiene SOLO dati reali o di configurazione presi dal sito del salone (anagrafica, orari, trattamenti, titolare).
 * Prezzi e durate NON sono pubblicati sul sito: le durate sono indicative e i prezzi restano a zero
 * ("Prezzo in salone") finché la titolare non li imposta da Servizi e listino.
 * I dati dimostrativi si caricano a parte con `npm run seed:demo` e sono marcati is_demo.
 */
const db = require('./lib/db');
const log = require('./lib/log');
const auth = require('./lib/auth');
const notifications = require('./lib/notifications');
const TENANT_SLUG = process.env.DEFAULT_TENANT || 'bloom-oil';

const DAY = [['09:00', '20:00']];
const SETTINGS = {
  brand: { name: 'Bloom Oil Hair Spa', tagline: 'Trattamenti bionaturali per i tuoi capelli', primary: '#101010', accent: '#b39a56', background: '#fff8f3',
    font_heading: 'Playfair Display', font_body: 'Manrope', logo_url: '' },
  contact: {
    address: 'Via Marche, 60', city: 'Roma', zip: '00187', province: 'RM', phone: '+39 393 488 3988', whatsapp: '+39 393 488 3988', email: 'infobloomoil@gmail.com',
    maps_url: 'https://www.google.com/maps/search/?api=1&query=Bloom+Oil+Hair+Spa+Via+Marche+60+00187+Roma', lat: null, lng: null,
    instagram: '', facebook: '', tiktok: '', legal_name: '', vat: '',
  },
  hours: { 0: DAY, 1: DAY, 2: DAY, 3: DAY, 4: DAY, 5: DAY, 6: DAY },
  booking: { enabled: true, slot_step_min: 15, min_notice_min: 120, max_advance_days: 60, cancel_min_hours: 24, require_approval: false, allow_staff_choice: false,
    terms: 'Puoi annullare o spostare la prenotazione online fino a 24 ore prima. Per modifiche oltre questo termine, contatta il salone.' },
  site: {
    hero_title: 'Bloom Oil Hair Spa',
    hero_subtitle: 'Colori ad olio e trattamenti botanici nel cuore di Roma. Scegli il tuo trattamento e prenota online il tuo appuntamento.',
    hero_image: '',
    about_title: 'Un salone che diventa esperienza sensoriale',
    about_text: 'Soraya, anima e fondatrice di Bloom Oil Hair Spa, è esperta di bellezza olistica e pioniera del benessere naturale nel cuore di Roma: ha trasformato il concetto di salone in un’esperienza sensoriale.\n\nUtilizziamo miscele esclusive di oli preziosi per nutrire, riparare e illuminare la chioma senza appesantire. La hair spa è pensata per offrire un momento di totale relax, trasformando il lavaggio e la cura in un rituale di benessere per mente e corpo.',
    about_image: '',
    show_reviews: false, show_gallery: false, show_staff: true, show_promotions: false, show_giftcards: false,
    giftcard_text: '',
    treatwell_url: '',
    google_maps_url: '', google_rating: 0, google_review_count: 0, google_rating_updated: '',
    instagram_post_1: '', instagram_post_2: '', instagram_post_3: '',
    seo_description: 'Bloom Oil Hair Spa by Soraya, Via Marche 60, Roma. Colori ad olio senza ammoniaca, trattamenti Panacea, schiariture dolci e ondulazione Movie. Prenota online.',
  },
  notifications: { email_enabled: false, whatsapp_enabled: false, reminder_hours: 24, review_request: false, birthday: false, owner_email: 'infobloomoil@gmail.com' },
};

const CATEGORIES = [
  ['donna', 'Trattamenti Panacea'], ['donna', 'Colore ad olio'], ['donna', 'Schiariture'], ['donna', 'Forma e volume'],
];
// Trattamenti descritti sul sito del salone. Prezzo 0 = "Prezzo in salone"; durate indicative da confermare.
// [categoria, nome, descrizione, prezzo €, "da", durata min, inizio posa, posa, pausa]
const SERVICES = [
  ['Trattamenti Panacea', 'Trattamento Panacea', 'Elisir a base di Panacea con oli puri: per capelli fini, sfibrati, anticaduta e doppie punte.', 0, false, 60, 0, 0, 0],
  ['Trattamenti Panacea', 'Kit volumizzante Panacea', 'Trattamento 100% naturale, senza siliconi né fosfati, che dona volume e corpo ai capelli sottili.', 0, false, 45, 0, 0, 0],
  ['Colore ad olio', 'Cromoterapia', 'Colore in olio senza ammoniaca: idratazione profonda e cute più calma.', 0, false, 90, 0, 0, 0],
  ['Schiariture', 'Schiaritura dolce con gloss', 'Schiaritura naturale con camomilla, miele e olio di argan, seguita da gloss lucidante.', 0, false, 120, 0, 0, 0],
  ['Forma e volume', 'Movie', 'Ondulazione a base di cisteina, proteine e acido ialuronico: movimento definito o volume alle radici.', 0, false, 120, 0, 0, 0],
];

async function run() {
  const exists = await db.one('SELECT id FROM tenants WHERE slug=$1', [TENANT_SLUG]);
  if (exists) { log.info(`Tenant ${TENANT_SLUG} già presente: seed saltato`); return exists.id; }
  if (!process.env.ADMIN_PASSWORD) throw new Error('Imposta il Secret ADMIN_PASSWORD prima di creare l’accesso al gestionale.');
  return db.tx(async c => {
    const t = await c.one('INSERT INTO tenants(slug, name, settings) VALUES ($1, $2, $3) RETURNING id', [TENANT_SLUG, SETTINGS.brand.name, SETTINGS]);
    await c.query(`INSERT INTO locations(tenant_id, name, address, phone, is_main) VALUES ($1, 'Bloom Oil Hair Spa – Roma', 'Via Marche 60, 00187 Roma (RM)', '+39 393 488 3988', true)`, [t.id]);
    const catIds = {};
    let i = 0;
    for (const [aud, name] of CATEGORIES) catIds[name] = (await c.one('INSERT INTO service_categories(tenant_id, name, audience, sort) VALUES ($1,$2,$3,$4) RETURNING id', [t.id, name, aud, i++])).id;
    i = 0;
    for (const [cat, name, desc, price, from, dur, ps, pm, buf] of SERVICES) {
      const aud = CATEGORIES.find(x => x[1] === cat)[0];
      await c.query(`INSERT INTO services(tenant_id, category_id, audience, name, description, price_cents, price_from, duration_min, processing_start_min, processing_min, buffer_min, sort)
                     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`, [t.id, catIds[cat], aud, name, desc, price * 100, from, dur, ps, pm, buf, i++]);
    }
    const team = [
      ['Soraya', 'Hair chef e fondatrice'],
    ];
    for (const [sort, [name, role]] of team.entries()) {
      await c.query(`INSERT INTO staff(tenant_id, name, role_title, color, schedule, sort) VALUES ($1,$2,$3,$4,'{}'::jsonb,$5)`,
        [t.id, name, role, '#b39a56', sort]);
    }
    await c.query(`INSERT INTO users(tenant_id, username, display_name, role, password_hash) VALUES ($1, 'bloom-admin', 'Bloom Oil', 'admin', $2)`,
      [t.id, auth.hashPassword(process.env.ADMIN_PASSWORD)]);
    await notifications.ensureTemplates(t.id, c);
    log.info(`Seed completato: tenant ${SETTINGS.brand.name} (id ${t.id}); accesso amministratore inizializzato.`);
    return t.id;
  });
}

module.exports = { run };

if (require.main === module) {
  db.migrate().then(run).then(() => db.pool.end()).catch(e => { log.error('Seed fallito', e); process.exit(1); });
}
