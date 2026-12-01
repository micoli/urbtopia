# 07 · Tiroirs Construire, Réseaux et Terrain

Status: ready-for-agent
Blocked by: 02, 03

Adapter la surface des flyouts aux listes longues. Réutiliser `BuildMenuContent`, `RoadMenu`, `LandMenu` et leurs données. Le tiroir accueille les contenus et leurs actions sans porter les règles de construction ou des calques.

## Critères d’acceptation

- [ ] Sur ordinateur, le tiroir est large et peut montrer deux colonnes lorsque la place le permet. Sur téléphone, il occupe presque toute la largeur, masque le rail pendant son ouverture et laisse accessibles les commandes prévues.
- [ ] L’en-tête et les commandes de recherche ou de catégories restent utilisables pendant le défilement du contenu. Une longue liste à 320 px reste parcourable jusqu’au dernier élément.
- [ ] Construire montre les catégories et objets réels du jeu. Réseaux conserve ses outils et contraintes par Niveau. Terrain conserve l’achat de parcelles, les calques de déplacements, les calques de données et la couverture par service ou par équipement.
- [ ] Le choix d’un objet, les actions de pose et les liens Codex suivent les parcours existants. Prix, limites, déblocages, tutoriel et Événements annuels restent fournis par les modules actuels.
