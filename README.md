# Binko

Boutique de poubelles de cuisine. Node.js 22 ou plus, sans dépendance.

```sh
npm start   # http://localhost:3000
npm test
```

- `data/catalogue.json` : articles et prix, en centimes
- `src/pages.mjs` : pages du site ; `src/textes.mjs` : textes légaux
- `public/` : styles, panier, images et police
- `server.mjs` : serveur

## Déploiement

À chaque envoi, GitHub Actions lance les tests. Railway déploie la branche `main`.
Dans les réglages du service Railway, activer « Wait for CI » pour ne déployer qu'après des tests réussis.

## Avant d'ouvrir les ventes

Les commandes sont fermées (`options.ouvert` dans `server.mjs`). Changer cette valeur ne suffit pas : le paiement n'est pas encore construit. Il faut :

1. une société constituée, avec ses mentions légales et sa TVA ;
2. un contrat fournisseur, avec prix d'achat, stock, délais et photos officielles ;
3. des prix de vente fixés : les prix actuels sont les prix publics du fournisseur, relevés le 30/12/2026 ;
4. Stripe, avec les clés dans les variables Railway, jamais dans le dépôt ;
5. les conditions de vente, la page vie privée et la procédure de rétractation en ligne relues par un juriste.

La police Albert Sans est sous licence SIL OFL 1.1 (`public/fonts/LICENCE.txt`).
