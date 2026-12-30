import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { accueil, introuvable, pageConditions, pageViePrivee, produit } from './src/pages.mjs';

const racine = fileURLToPath(new URL('.', import.meta.url));
export const catalogue = JSON.parse(readFileSync(join(racine, 'data/catalogue.json'), 'utf8'));
// Reste à false tant que la société, le fournisseur et Stripe ne sont pas en place.
const options = { ouvert: false };

const TYPES = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const HTML = 'text/html; charset=utf-8';
const ENTETES = {
  'content-security-policy': "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'strict-transport-security': 'max-age=31536000',
};

// Tout est chargé au démarrage : seules les adresses de cette table existent.
const routes = new Map();
const publier = (chemin, type, corps, cache = 'no-cache') => routes.set(chemin, { type, corps: Buffer.from(corps), cache });
const dossier = join(racine, 'public');
for (const f of readdirSync(dossier, { recursive: true, withFileTypes: true })) {
  if (!f.isFile()) continue;
  const chemin = join(f.parentPath, f.name);
  const longue = /\.(jpg|woff2)$/.test(f.name);
  publier('/' + relative(dossier, chemin).split(sep).join('/'), TYPES[extname(f.name)] ?? 'application/octet-stream', readFileSync(chemin), longue ? 'public, max-age=86400' : 'no-cache');
}
publier('/', HTML, accueil(catalogue, options));
for (const p of catalogue) publier(`/poubelles/${p.slug}`, HTML, produit(p, catalogue, options));
publier('/conditions', HTML, pageConditions(options));
publier('/vie-privee', HTML, pageViePrivee(options));
publier('/catalogue.json', 'application/json; charset=utf-8', JSON.stringify(catalogue.map(({ slug, nom, prix }) => ({ slug, nom, prix }))));
publier('/robots.txt', 'text/plain; charset=utf-8', options.ouvert ? 'User-agent: *\nAllow: /\n' : 'User-agent: *\nDisallow: /\n');
publier('/healthz', 'text/plain; charset=utf-8', 'ok');
const page404 = { type: HTML, corps: Buffer.from(introuvable(options)), cache: 'no-cache' };

export const serveur = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405, { ...ENTETES, allow: 'GET, HEAD' }).end();
  const route = routes.get(req.url.split('?')[0]);
  const { type, corps, cache } = route ?? page404;
  res.writeHead(route ? 200 : 404, { ...ENTETES, 'content-type': type, 'content-length': corps.length, 'cache-control': cache });
  res.end(req.method === 'HEAD' ? undefined : corps);
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT) || 3000;
  serveur.listen(port, () => console.log(`Binko écoute sur le port ${port}`));
  process.on('SIGTERM', () => serveur.close(() => process.exit(0)));
}
