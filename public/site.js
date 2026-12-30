import { changer, nettoyer, nombre, total } from './panier.js';

const CLE = 'binko-panier';
const $ = (s, r = document) => r.querySelector(s);
const euros = (c) => `${Math.floor(c / 100)},${String(c % 100).padStart(2, '0')} €`;
const catalogue = await fetch('/catalogue.json').then((r) => r.json());
const lire = () => { try { return nettoyer(JSON.parse(localStorage.getItem(CLE)), catalogue); } catch { return {}; } };
let panier = lire();

const tiroir = $('dialog.panier');
const creer = (balise, proprietes = {}, ...enfants) => { const n = Object.assign(document.createElement(balise), proprietes); n.append(...enfants); return n; };

function ligne(p) {
  const bouton = (texte, label, delta, className = '') => {
    const b = creer('button', { type: 'button', textContent: texte, className, onclick: () => modifier(p, delta) });
    b.setAttribute('aria-label', `${label} : ${p.nom}`);
    b.dataset.cle = p.slug + label;
    return b;
  };
  return creer('li', {},
    creer('img', { src: `/images/${p.slug}.jpg`, alt: '', width: 84, height: 105 }),
    creer('a', { href: `/poubelles/${p.slug}`, textContent: p.nom }),
    creer('span', { textContent: euros(p.prix * panier[p.slug]) }),
    creer('div', { className: 'quantite' }, bouton('−', 'Retirer un', -1), creer('span', { textContent: panier[p.slug] }), bouton('+', 'Ajouter un', 1), bouton('Supprimer', 'Supprimer', -99, 'discret')));
}

function dessiner() {
  const n = nombre(panier);
  const actif = document.activeElement?.dataset?.cle;
  $('[data-nombre]').textContent = n;
  $('[data-lignes]').replaceChildren(...catalogue.filter((p) => panier[p.slug]).map(ligne));
  $('[data-vide]').hidden = n > 0;
  $('[data-resume]').hidden = n === 0;
  $('[data-total]').textContent = euros(total(panier, catalogue));
  if (actif) ($(`[data-cle="${CSS.escape(actif)}"]`) ?? $('[data-fermer-panier]')).focus();
}

function modifier(p, delta) {
  panier = changer(panier, p.slug, delta);
  try { localStorage.setItem(CLE, JSON.stringify(panier)); } catch { /* navigation privée : panier gardé en mémoire */ }
  dessiner();
  $('[data-statut]').textContent = `${p.nom} : ${panier[p.slug] ?? 0} dans le panier`;
}

document.addEventListener('click', (ev) => {
  const c = (s) => ev.target.closest(s);
  const ajout = c('[data-ajouter]');
  if (ajout) { modifier(catalogue.find((p) => p.slug === ajout.dataset.ajouter), 1); tiroir.showModal(); }
  else if (c('[data-ouvrir-panier]')) tiroir.showModal();
  else if (c('[data-fermer-panier]') || ev.target === tiroir) tiroir.close();
  const filtre = c('[data-filtre]');
  if (filtre) {
    for (const b of document.querySelectorAll('[data-filtre]')) b.setAttribute('aria-pressed', b === filtre);
    for (const a of document.querySelectorAll('#collection .carte')) a.hidden = filtre.dataset.filtre !== '0' && a.dataset.bacs !== filtre.dataset.filtre;
  }
});
addEventListener('storage', (ev) => { if (ev.key === CLE) { panier = lire(); dessiner(); } });
dessiner();
