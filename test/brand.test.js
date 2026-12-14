'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

function replaceModule(path, exports) {
  const id = require.resolve(path);
  const previous = require.cache[id];
  require.cache[id] = { id, filename: id, loaded: true, exports };
  return () => { if (previous) require.cache[id] = previous; else delete require.cache[id]; };
}

test('il seed del salone usa dati verificati e non crea clienti demo', async () => {
  const queries = [];
  let id = 1;
  const client = {
    one: async (sql, params) => { queries.push({ sql, params }); return { id: id++ }; },
    query: async (sql, params) => { queries.push({ sql, params }); },
  };
  const restores = [
    replaceModule('../server/lib/db', { one: async () => null, tx: fn => fn(client) }),
    replaceModule('../server/lib/auth', { hashPassword: () => 'isolated-test-hash' }),
    replaceModule('../server/lib/notifications', { ensureTemplates: async () => {} }),
    replaceModule('../server/lib/log', { info: () => {} }),
  ];
  const oldPassword = process.env.ADMIN_PASSWORD;
  const oldTenant = process.env.DEFAULT_TENANT;
  process.env.ADMIN_PASSWORD = 'isolated-test-password';
  process.env.DEFAULT_TENANT = 'bloom-oil';
  const seedId = require.resolve('../server/seed');
  delete require.cache[seedId];
  try {
    await require('../server/seed').run();
    const tenant = queries.find(q => q.sql.startsWith('INSERT INTO tenants'));
    assert.equal(tenant.params[0], 'bloom-oil');
    assert.equal(tenant.params[1], 'Bloom Oil Hair Spa');
    const settings = tenant.params[2];
    assert.equal(settings.contact.address, 'Via Marche, 60');
    assert.equal(settings.contact.city, 'Roma');
    assert.equal(settings.contact.phone, '+39 393 488 3988');
    assert.equal(settings.brand.font_heading, 'Playfair Display');
    assert.equal(settings.brand.font_body, 'Manrope');
    for (const day of [0, 1, 2, 3, 4, 5, 6]) assert.deepEqual(settings.hours[day], [['09:00', '20:00']]);
    // Nessuna recensione o valutazione Google finché non sono reali e verificate.
    assert.equal(settings.site.google_rating, 0);
    assert.equal(settings.site.google_review_count, 0);
    assert.equal(settings.site.show_gallery, false);
    const services = queries.filter(q => q.sql.includes('INSERT INTO services'));
    assert.deepEqual(services.map(q => [q.params[3], q.params[5], q.params[7]]), [
      ['Trattamento Panacea', 0, 60],
      ['Kit volumizzante Panacea', 0, 45],
      ['Cromoterapia', 0, 90],
      ['Schiaritura dolce con gloss', 0, 120],
      ['Movie', 0, 120],
    ]);
    assert.deepEqual(queries.filter(q => q.sql.includes('INSERT INTO staff')).map(q => q.params[1]), ['Soraya']);
    assert.ok(queries.some(q => q.sql.includes("'bloom-admin'")));
    assert.ok(!queries.some(q => /INSERT INTO (customers|appointments|sales|reviews|gallery)\b/.test(q.sql)));
    assert.ok(!queries.some(q => /DELETE|TRUNCATE/.test(q.sql)));
  } finally {
    delete require.cache[seedId];
    restores.reverse().forEach(restore => restore());
    if (oldPassword === undefined) delete process.env.ADMIN_PASSWORD; else process.env.ADMIN_PASSWORD = oldPassword;
    if (oldTenant === undefined) delete process.env.DEFAULT_TENANT; else process.env.DEFAULT_TENANT = oldTenant;
  }
});

test('un tenant mancante non espone il primo salone nel database', async () => {
  const queries = [];
  const restore = replaceModule('../server/lib/db', {
    one: async (sql, params) => { queries.push({ sql, params }); return null; },
  });
  const moduleId = require.resolve('../server/lib/tenant');
  delete require.cache[moduleId];
  try {
    const tenant = await require('../server/lib/tenant').resolve('unknown.example');
    assert.equal(tenant, null);
    assert.equal(queries.length, 2);
    assert.ok(!queries.some(q => /ORDER BY id LIMIT 1/.test(q.sql)));
  } finally {
    delete require.cache[moduleId];
    restore();
  }
});

test('nessun riferimento ad altri saloni nel progetto', () => {
  const fs = require('node:fs'), path = require('node:path');
  const root = path.join(__dirname, '..');
  const banned = new RegExp(['mir' + 'age', 'turn' + 'over', 'za' + 'ira', 'gru' + 'mo'].join('|'), 'i');
  const skip = new Set(['node_modules', '.git', 'screenshots', 'dist', '.local', '.cache']);
  const hits = [];
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skip.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (banned.test(entry.name)) hits.push(path.relative(root, full));
      if (entry.isDirectory()) walk(full);
      else if (/\.(js|mjs|ts|tsx|json|md|sql|html|css|svg|toml|yaml|yml|sh|example)$|^\.replit$/.test(entry.name) && banned.test(fs.readFileSync(full, 'utf8'))) hits.push(path.relative(root, full));
    }
  })(root);
  assert.deepEqual(hits, []);
});
