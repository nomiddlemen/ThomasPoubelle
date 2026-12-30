import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { catalogue, serveur } from '../server.mjs';
import { echapper, euros } from '../src/pages.mjs';
import { MAX, changer, nettoyer, nombre, total } from '../public/panier.js';

let base;
before(async () => { await new Promise((r) => serveur.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${serveur.address().port}`; });
after(() => serveur.close());
const html = async (chemin) => (await fetch(base + chemin)).text();

test('chaque article est complet et a son image', () => {
  assert.equal(new Set(catalogue.map((p) => p.slug)).size, catalogue.length);
  for (const p of catalogue) {
    for (const cle of ['slug', 'nom', 'resume', 'description', 'volume', 'dimensions', 'matiere']) assert.ok(p[cle], `${p.slug} : ${cle}`);
    assert.match(p.slug, /^[a-z0-9-]+$/);
    assert.ok(p.prix === null || (Number.isInteger(p.prix) && p.prix > 0), `${p.slug} : prix`);
    assert.ok([1, 2, 3].includes(p.bacs));
    assert.ok(p.fournisseur.sku && p.fournisseur.url.startsWith('https://'));
    assert.ok(existsSync(new URL(`../public/images/${p.slug}.jpg`, import.meta.url)), `${p.slug} : image`);
  }
});

test('les prix sont affichés en euros', () => {
  assert.equal(euros(7799), '77,99 €');
  assert.equal(euros(10005), '100,05 €');
  assert.equal(euros(null), 'Prix à venir');
});

test('le texte est échappé', () => assert.equal(echapper('<a href="x">\'&'), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;'));

test('le panier ajoute, plafonne, retire et calcule', () => {
  let p = changer({}, 'trio-3x18', 1);
  p = changer(p, 'pedale-30-noire', 2);
  assert.equal(nombre(p), 3);
  assert.equal(total(p, catalogue), 12799 + 2 * 7799);
  assert.equal(changer(p, 'trio-3x18', 50)['trio-3x18'], MAX);
  assert.deepEqual(changer(p, 'trio-3x18', -99), { 'pedale-30-noire': 2 });
});

test('un panier enregistré abîmé est nettoyé', () => {
  assert.deepEqual(nettoyer({ 'trio-3x18': 2, disparu: 4, 'double-2x25': 1, 'capteur-50': 'x', 'trio-3x8': -3 }, catalogue), { 'trio-3x18': 2 });
  for (const v of [null, 'x', 3, []]) assert.deepEqual(nettoyer(v, catalogue), {});
});

test('tous les liens et fichiers internes répondent', async () => {
  const vus = new Set(), file = ['/'];
  while (file.length) {
    const chemin = file.pop().split('#')[0] || '/';
    if (vus.has(chemin)) continue;
    vus.add(chemin);
    const r = await fetch(base + chemin);
    assert.equal(r.status, 200, chemin);
    if (r.headers.get('content-type').startsWith('text/html')) for (const [, u] of (await r.text()).matchAll(/(?:href|src)="(\/[^"]*)"/g)) file.push(u);
    else await r.arrayBuffer();
  }
  for (const p of catalogue) assert.ok(vus.has(`/poubelles/${p.slug}`), p.slug);
});

test('les ventes sont fermées et le site n’est pas indexé', async () => {
  const page = await html('/');
  assert.match(page, /commandes ne sont pas encore ouvertes/);
  assert.match(page, /name="robots" content="noindex"/);
  assert.match(page, /class="bouton plein" disabled>Commander/);
  assert.match(await html('/robots.txt'), /Disallow: \//);
});

test('un article sans prix ne peut pas être ajouté', async () => {
  const page = await html('/poubelles/double-2x25');
  assert.doesNotMatch(page, /data-ajouter="double-2x25"/);
  assert.match(page, /Bientôt disponible/);
});

test('le catalogue public ne révèle pas le fournisseur', async () => {
  assert.doesNotMatch(await html('/catalogue.json'), /vidaxl|sku/i);
});

test('erreurs et sécurité', async () => {
  assert.equal((await fetch(`${base}/rien`)).status, 404);
  assert.equal((await fetch(`${base}/..%2fserver.mjs`)).status, 404);
  assert.equal((await fetch(`${base}/`, { method: 'POST' })).status, 405);
  const r = await fetch(`${base}/healthz`);
  assert.equal(await r.text(), 'ok');
  assert.match(r.headers.get('content-security-policy'), /default-src 'self'/);
});
