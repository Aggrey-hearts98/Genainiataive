const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { createApp } = require('../server');
const sqlite3 = require('sqlite3').verbose();
const { pageNames } = require('../scripts/build');
let application, server, base;
const valid = { name: 'Test Researcher', email: 'researcher@example.org', organization: 'Example Research Institute', type: 'Research Collaboration', message: 'We would like to collaborate on open scientific training.', consent: true };
before(async () => {
  application = await createApp({ databasePath: ':memory:', rateLimit: 2 });
  server = application.app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { await new Promise(resolve => server.close(resolve)); await application.close(); });
const post = data => fetch(base + '/api/collaborate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
const rows = sql => new Promise((resolve, reject) => application.database.all(sql, (error, result) => error ? reject(error) : resolve(result)));

test('generated pages and local assets resolve, with genuine 404 responses', async () => {
  const root = path.join(__dirname, '..', 'public');
  const pages = pageNames;
  assert.ok(pages.length >= 15);
  const checked = new Set();
  for (const name of pages) {
    const response = await fetch(base + '/' + name);
    assert.equal(response.status, 200, name);
    const html = await response.text();
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, name + ' must have one main heading');
    for (const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
      const url = match[1];
      if (checked.has(url)) continue;
      checked.add(url);
      assert.equal((await fetch(base + url)).status, 200, name + ' links to ' + url);
    }
  }
  assert.equal((await fetch(base + '/not-a-page')).status, 404);
  assert.equal((await fetch(base + '/server.js')).status, 404);
  assert.equal((await fetch(base + '/submissions.db')).status, 404);
  assert.equal((await fetch(base + '/api/not-an-endpoint')).status, 404);
  const legacyContact = await fetch(base + '/contact.html', { redirect: 'manual' });
  assert.equal(legacyContact.status, 308);
  assert.equal(legacyContact.headers.get('location'), '/collaborate.html');
  const legacyPrograms = await fetch(base + '/programs.html', { redirect: 'manual' });
  assert.equal(legacyPrograms.status, 308);
  assert.equal(legacyPrograms.headers.get('location'), '/research.html#training');
  assert.equal((await fetch(base + '/sitemap.xml')).status, 200);
});
test('invalid email, types, lengths, missing consent, and bot fields are rejected without saving', async () => {
  for (const changed of [{ email: 'invalid' }, { name: [] }, { message: 'Too short' }, { type: 'Unknown' }, { consent: false }, { organization: 'x'.repeat(181) }, { website: 'spam.example' }]) {
    assert.equal((await post({ ...valid, ...changed })).status, 400, JSON.stringify(changed));
  }
  assert.equal((await rows('SELECT COUNT(*) AS count FROM submissions'))[0].count, 0);
});
test('malformed and oversized requests return clear JSON errors', async () => {
  const malformed = await fetch(base + '/api/collaborate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{broken' });
  assert.equal(malformed.status, 400);
  assert.match((await malformed.json()).message, /could not be read/);
  assert.equal((await post({ ...valid, message: 'x'.repeat(26000) })).status, 413);
});
test('requests are persisted, SQL values are retained, and rate limits are enforced', async () => {
  assert.equal((await post({ ...valid, name: "O'Brien Researcher" })).status, 201);
  const records = await rows('SELECT * FROM submissions');
  assert.equal(records.length, 1);
  assert.equal(records[0].name, "O'Brien Researcher");
  assert.equal(records[0].organization, valid.organization);
  assert.equal(records[0].consent, 1);
  assert.equal((await post(valid)).status, 201);
  const limited = await post(valid);
  assert.equal(limited.status, 429);
  assert.ok(limited.headers.get('retry-after'));
  assert.equal((await rows('SELECT COUNT(*) AS count FROM submissions'))[0].count, 2);
});
test('existing databases migrate without losing historical requests', async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'aanlabs-migration-'));
  const databasePath = path.join(directory, 'old.db');
  const database = new sqlite3.Database(databasePath);
  await new Promise((resolve, reject) => database.exec("CREATE TABLE submissions (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, type TEXT NOT NULL, message TEXT NOT NULL, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP); INSERT INTO submissions (name,email,type,message) VALUES ('Existing researcher','existing@example.org','Partnership','Historical request');", error => error ? reject(error) : resolve()));
  await new Promise(resolve => database.close(resolve));
  const migrated = await createApp({ databasePath });
  try {
    const records = await new Promise((resolve, reject) => migrated.database.all('SELECT * FROM submissions', (error, result) => error ? reject(error) : resolve(result)));
    assert.equal(records[0].name, 'Existing researcher'); assert.equal(records[0].organization, ''); assert.equal(records[0].consent, 0);
  } finally { await migrated.close(); fs.rmSync(directory, { recursive: true, force: true }); }
});
