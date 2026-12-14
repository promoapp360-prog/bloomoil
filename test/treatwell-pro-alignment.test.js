'use strict';
// Controlli statici (senza database) sugli interventi di allineamento del 13/12/2026.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

test('PUT impostazioni: il controllo di accesso precede lettura del corpo e scrittura', () => {
  const src = read('server/routes/admin-core.js');
  const start = src.indexOf("r.put('/api/admin/settings'");
  assert.ok(start > 0);
  const body = src.slice(start, src.indexOf('// ---------------- Upload immagini', start));
  const guard = body.indexOf('auth.require(req.user, ...new Set(Object.values(SETTINGS_PERM)))');
  assert.ok(guard > 0, 'Manca il controllo di accesso iniziale');
  assert.ok(guard < body.indexOf('H.parseJson'), 'Il controllo deve precedere la lettura del corpo');
  assert.ok(guard < body.indexOf('UPDATE tenants'), 'Il controllo deve precedere la scrittura');
});

test('login con sola password: i tentativi falliti sono contati e bloccati per indirizzo', () => {
  const src = read('server/routes/auth.js');
  assert.match(src, /if \(!username && passwordOnlyBlocked\(req\.tenant\.id, req\.ip\)\) throw new H\.HttpError\(429/);
  assert.match(src, /if \(!username\) passwordOnlyFailed\(req\.tenant\.id, req\.ip\)/);
  assert.match(src, /PASSWORD_ONLY_MAX_FAILS = 8/);
  // Tetto per salone: non aggirabile cambiando X-Forwarded-For.
  assert.match(src, /PASSWORD_ONLY_TENANT_MAX_FAILS = 100/);
  assert.match(src, /overLimit\(failKey\('tenant', tenantId\), PASSWORD_ONLY_TENANT_MAX_FAILS\)/);
});

test('SVG: filtro in caricamento e intestazioni restrittive in lettura', () => {
  assert.match(read('server/routes/admin-core.js'), /javascript:\|<foreignObject/);
  const pub = read('server/routes/public-api.js');
  assert.match(pub, /image\/svg\+xml'\) headers\['Content-Security-Policy'\]/);
  assert.match(pub, /'X-Content-Type-Options': 'nosniff'/);
});

test('pannello rapido: la ricerca cliente legge il campo restituito dall’API', () => {
  assert.match(read('public/admin/assets/pages/agenda-quick-create.js'), /st\.results = r\.rows \|\| r\.items \|\| \[\]/);
  assert.match(read('server/routes/admin-clients.js'), /return \{ rows:/);
});

test('agenda: giorni passati in grigio, niente selettore scala, mini-calendario con aperture straordinarie', () => {
  const agenda = read('public/admin/assets/pages/agenda.js');
  assert.match(agenda, /isPaid \? 'paid' : isPastDay \? 'past'/);
  assert.doesNotMatch(agenda, /Scala calendario/);
  assert.match(agenda, /specialOpenings:d\.special_openings/);
  assert.match(agenda, /closed-day-label/);
  const css = read('public/admin/assets/admin.css');
  assert.match(css, /\.appt\.source-past\{background-color:rgba\(173,193,200,\.9\)\}/);
  assert.match(css, /\.slot\.hour\{border-top:1px solid #616975\}/);
  assert.match(read('public/admin/assets/pages/agenda-tools.js'), /&&!extraOpen\.has\(day\)/);
});

test('Riprenota crea la copia senza finestra di conferma; Registra spesa aggiorna la pagina', () => {
  const placement = read('public/admin/assets/pages/appointment-placement.js');
  const fn = placement.slice(placement.indexOf('async function confirm(a,mode,t){'));
  assert.ok(fn.indexOf("if(mode==='copy'){") < fn.indexOf('modal('), 'La copia deve essere creata prima di qualsiasi finestra');
  assert.match(read('public/admin/assets/pages/cash.js'), /onclick: \(\) => expenseDialog\(load\)/);
});

test('versioni di CSS, script e cache aggiornate insieme', () => {
  const html = read('public/admin/index.html');
  assert.match(html, /admin\.css\?v=\d+/);
  assert.match(html, /app\.js\?v=\d+/);
  assert.match(read('public/sw.js'), /bloom-pwa-v\d+/);
});

test('doppioni in agenda: consentiti dal gestionale, vietati alle prenotazioni online', () => {
  const booking = read('server/lib/booking.js');
  // Creazione e spostamento: il controllo di sovrapposizione vale solo in modalità pubblica.
  assert.match(booking, /if \(opts\.publicMode\) await assertFree\(c, tenant\.id, staffId, blocks\);/);
  assert.match(booking, /if \(publicMode\) await assertFree\(c, tenant\.id, newStaff, blocks, id\);/);
  // Ferie, permessi e blocchi restano sempre protetti, anche dal gestionale.
  assert.ok(booking.match(/await assertNoAbsence\(/g).length >= 3);
  const layout = read('server/lib/appointment-layout.js');
  assert.match(layout, /await B\.assertNoAbsence\(/);
  assert.doesNotMatch(layout, /assertFree/);
  assert.doesNotMatch(layout, /Due righe occupano lo stesso operatore/);
  // Il vincolo del database viene tolto solo da una migrazione, mai dall'avvio in produzione.
  assert.match(read('server/migrations/018_allow_admin_overlap.sql'), /DROP CONSTRAINT IF EXISTS busy_blocks_no_overlap/);
  assert.doesNotMatch(read('server/lib/db.js'), /DROP CONSTRAINT/);
});

test('ogni servizio si sposta e si allunga da solo; la cliente nuova ha la N sul box', () => {
  const agenda = read('public/admin/assets/pages/agenda.js');
  assert.doesNotMatch(agenda, /const movable = [^\n]*!a\.shared_projection/);
  assert.match(agenda, /function moveServiceItem\(/);
  assert.match(agenda, /services\/\$\{item\.id\}`, \{ time: body\.time/);
  assert.match(read('server/lib/booking.js'), /async function updateServiceItem\(tenant, id, itemId, \{ durationMin, staffId, time,/);
  assert.match(read('server/routes/admin-agenda.js'), /time:b\.time,/);
  assert.match(read('public/admin/assets/pages/appointment-panel.js'), /function durationSelect\(/);
  assert.match(read('public/admin/assets/pages/agenda-card.js'), /new-customer-flag/);
  const route = read('server/routes/admin-agenda.js');
  assert.match(route, /customer_import_records ir[\s\S]{0,400}AS is_new_customer/);
  assert.doesNotMatch(route, /interval '30 days',false\) AS is_new_customer/);
});
