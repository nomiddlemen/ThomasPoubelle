import { conditions, viePrivee } from './textes.mjs';

export const echapper = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const euros = (centimes) => centimes == null ? 'Prix à venir' : `${Math.floor(centimes / 100)},${String(centimes % 100).padStart(2, '0')} €`;
const e = echapper;

const page = (titre, corps, { description = 'Des poubelles de cuisine en inox, à un, deux ou trois bacs.', ouvert = false } = {}) => `<!doctype html>
<html lang="fr-BE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(titre)}</title>
<meta name="description" content="${e(description)}">
${ouvert ? '' : '<meta name="robots" content="noindex">\n'}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/albert-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
<script type="module" src="/site.js"></script>
</head>
<body>
<a class="saut" href="#contenu">Aller au contenu</a>
${ouvert ? '' : '<p class="annonce">Ouverture prochaine. Les prix sont indicatifs et les commandes ne sont pas encore ouvertes.</p>'}
<header class="entete">
<a class="logo" href="/">Binko</a>
<nav aria-label="Principale"><a href="/#collection">Collection</a><a href="/#inspiration">Inspiration</a><a href="/#conseils">Conseils</a></nav>
<button type="button" class="lien-panier" data-ouvrir-panier>Panier (<span data-nombre>0</span>)</button>
</header>
<main id="contenu">${corps}</main>
<footer class="pied">
<p>Binko, société en devenir. Images d’ambiance non contractuelles.</p>
<nav aria-label="Informations légales"><a href="/conditions">Conditions de vente</a><a href="/vie-privee">Vie privée</a></nav>
</footer>
<dialog class="panier" aria-labelledby="titre-panier">
<div class="panier-tete"><h2 id="titre-panier">Votre panier</h2><button type="button" class="discret" data-fermer-panier>Fermer</button></div>
<ul data-lignes></ul>
<p class="panier-vide" data-vide>Votre panier est vide.</p>
<div data-resume hidden><p class="total"><span>Total indicatif</span><strong data-total></strong></p>
<button type="button" class="bouton plein" disabled>Commander</button>
<p class="note">Les commandes ouvriront bientôt. Votre panier reste enregistré sur cet appareil.</p></div>
</dialog>
<p class="visuellement-cache" role="status" data-statut></p>
</body>
</html>`;

const ajouter = (p, plein = false) => p.prix == null
  ? '<button type="button" class="bouton" disabled>Bientôt disponible</button>'
  : `<button type="button" class="bouton${plein ? ' plein' : ''}" data-ajouter="${e(p.slug)}" aria-label="Ajouter au panier : ${e(p.nom)}">Ajouter au panier</button>`;

const carte = (p) => `<article class="carte" data-bacs="${p.bacs}">
<a class="carte-image" href="/poubelles/${e(p.slug)}" tabindex="-1" aria-hidden="true"><img src="/images/${e(p.slug)}.jpg" alt="" width="640" height="800" loading="lazy"></a>
<div class="carte-titre"><h3><a href="/poubelles/${e(p.slug)}">${e(p.nom)}</a></h3><span>${euros(p.prix)}</span></div>
<p>${e(p.resume)}</p>
${ajouter(p)}
</article>`;

export const accueil = (catalogue, o) => page('Binko, poubelles de cuisine', `
<section class="hero">
<img src="/images/cuisine.jpg" alt="Cuisine en noyer et pierre sombre, avec une poubelle à capteur en inox et une poubelle à pédale noire" width="1600" height="900" fetchpriority="high">
<div class="hero-texte"><h1>La dernière pièce de votre cuisine</h1><a class="bouton blanc" href="#collection">Voir la collection</a></div>
</section>
<section class="bande" id="collection">
<div class="bande-tete"><h2>La collection</h2><div class="filtres" role="group" aria-label="Nombre de bacs">
<button type="button" aria-pressed="true" data-filtre="0">Tout</button><button type="button" aria-pressed="false" data-filtre="1">1 bac</button><button type="button" aria-pressed="false" data-filtre="2">2 bacs</button><button type="button" aria-pressed="false" data-filtre="3">3 bacs</button></div></div>
<div class="grille">${catalogue.map(carte).join('\n')}</div>
</section>
<section class="duo" id="inspiration">
<img src="/images/galerie.jpg" alt="Poubelle à trois bacs et poubelle à pédale grise dans la lumière d’une fenêtre" width="1600" height="900" loading="lazy">
<div class="duo-texte"><h2>Trois bacs, une seule façade</h2><p>Organique, PMC, papier : le tri de toute la famille disparaît derrière un boîtier en inox de 60,5 cm.</p><a href="/poubelles/trio-3x18">Découvrir le Trio 3 × 18 L</a></div>
</section>
<section class="bande conseils" id="conseils">
<div><h2>Bien choisir à Enghien</h2><p>D’après le <a href="https://www.enghien-edingen.be/fr/ma-commune/services-communaux/environnement/dechets/collecte-des-dechets-et-points-dapports-volontaires" rel="noopener">site de la commune</a>, consulté le 30/12/2026.</p></div>
<div class="chiffre"><strong>2 semaines</strong>entre deux ramassages d’ordures ménagères</div>
<div class="chiffre"><strong>4 semaines</strong>entre deux ramassages de papiers et cartons</div>
</section>`, o);

export const produit = (p, catalogue, o) => {
  const finitions = p.gamme ? catalogue.filter((x) => x.gamme === p.gamme) : [];
  const autres = catalogue.filter((x) => x !== p && (!p.gamme || x.gamme !== p.gamme)).slice(0, 3);
  return page(`${p.nom} | Binko`, `
<section class="fiche">
<img src="/images/${e(p.slug)}.jpg" alt="${e(p.nom)}, image d’ambiance" width="640" height="800" fetchpriority="high">
<div class="fiche-texte">
<a class="retour" href="/#collection">Toute la collection</a>
<h1>${e(p.nom)}</h1>
<p class="prix">${euros(p.prix)}</p>
<p>${e(p.description)}</p>
${finitions.length ? `<nav class="finitions" aria-label="Finition">${finitions.map((f) => `<a href="/poubelles/${e(f.slug)}"${f === p ? ' aria-current="page"' : ''}><span class="pastille ${e(f.finition.toLowerCase())}"></span>${e(f.finition)}</a>`).join('')}</nav>` : ''}
${ajouter(p, true)}
<dl><div><dt>Volume</dt><dd>${e(p.volume)}</dd></div><div><dt>Dimensions</dt><dd>${e(p.dimensions)}</dd></div><div><dt>Matière</dt><dd>${e(p.matiere)}</dd></div><div><dt>Rétractation</dt><dd>14 jours après la livraison</dd></div></dl>
</div>
</section>
<section class="bande"><h2>À voir aussi</h2><div class="grille">${autres.map(carte).join('\n')}</div></section>`, { ...o, description: `${p.nom}. ${p.resume}, ${p.dimensions}.` });
};

const texte = (titre, blocs, o) => page(`${titre} | Binko`, `<article class="texte"><h1>${e(titre)}</h1>${blocs.map(([t, ...ps]) => `<h2>${e(t)}</h2>${ps.map((x) => `<p>${e(x)}</p>`).join('')}`).join('')}</article>`, o);
export const pageConditions = (o) => texte('Conditions générales de vente', conditions, o);
export const pageViePrivee = (o) => texte('Vie privée', viePrivee, o);
export const introuvable = (o) => page('Page introuvable | Binko', '<section class="texte"><h1>Cette page n’existe pas</h1><p>L’adresse a peut-être changé.</p><p><a class="bouton" href="/#collection">Voir la collection</a></p></section>', o);
