// Logique du panier, sans accès à la page : { slug: quantité }
export const MAX = 10;
const borner = (n) => Math.max(0, Math.min(MAX, Math.trunc(n) || 0));

export function changer(panier, slug, delta) {
  const suite = { ...panier };
  const n = borner((suite[slug] ?? 0) + delta);
  if (n) suite[slug] = n; else delete suite[slug];
  return suite;
}

// Écarte ce qui n'existe plus au catalogue ou n'a pas de prix.
export function nettoyer(brut, catalogue) {
  const suite = {};
  if (!brut || typeof brut !== 'object') return suite;
  for (const { slug, prix } of catalogue) {
    const n = Object.hasOwn(brut, slug) ? borner(brut[slug]) : 0;
    if (n && prix != null) suite[slug] = n;
  }
  return suite;
}

export const nombre = (panier) => Object.values(panier).reduce((a, b) => a + b, 0);
export const total = (panier, catalogue) => catalogue.reduce((s, p) => s + (panier[p.slug] ?? 0) * (p.prix ?? 0), 0);
