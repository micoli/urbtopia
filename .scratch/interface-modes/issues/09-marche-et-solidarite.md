# 09 · Marché et Solidarité

Status: ready-for-agent
Blocked by: 01, 02

Ajouter dans les nouveaux modes une présentation orientée stocks et Solidarité. Conserver un parcours commun de calcul et d’envoi pour les ventes et les dons. `marketQuote`, `SellToMarket`, `DonationForm` et `DonateItems` restent les points de référence.

## Critères d’acceptation

- [ ] Le Marché affiche les stocks et prix réels. Le joueur peut saisir une quantité, utiliser 1, 10 ou Max, voir le devis pour la quantité choisie et confirmer. Le stock, la lecture seule et le résultat sont vérifiés à l’action.
- [ ] Sur ordinateur, Belvédère ouvre le devis sous la marchandise et Centre de contrôle à côté du stock. Sur téléphone, Belvédère conserve le formulaire dans la liste et Centre de contrôle ouvre une vue de vente dédiée permettant de revenir aux stocks.
- [ ] Legacy conserve les actions rapides actuelles. Toutes les présentations utilisent le même calcul du cours et la même commande de vente.
- [ ] Solidarité conserve les biens et matériaux éligibles, le choix de quantité, l’aperçu de valeur et de durée, la réserve et la médaille. L’[ADR 0060](../../../docs/adr/0060-materials-can-be-donated-at-a-quarter-of-their-value.md) continue de s’appliquer.
- [ ] Tester une variation du prix selon la quantité, une variation de stock avant validation et un don de matériau. Aucun calcul de la maquette n’est utilisé en jeu.
