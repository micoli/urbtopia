# 05 · Indicateurs et commandes de carte

Status: ready-for-agent
Blocked by: 01

Recomposer les valeurs déjà exposées par `UrbsStat`, `CityStats`, `MinimalStats` et leurs sélecteurs. Réutiliser les commandes de `StaticButtons`, `LevelSelector` et `AutoOpenSelectionToggle`.

## Critères d’acceptation

- [ ] Le cartouche en haut à gauche comporte trois lignes et montre l’heure du jeu, le nombre de Citoyens, les Urbs disponibles et en attente, l’électricité, l’eau et la température. Les valeurs proviennent de la Ville active et les raccourcis existants restent utilisables.
- [ ] Les commandes du bas proposent les deux rotations, le sélecteur des Niveaux accessibles et l’ouverture automatique ou manuelle. Le groupe de commandes a un fond transparent et chaque bouton reste lisible sur la carte.
- [ ] Les restrictions actuelles du sélecteur de Niveau, ainsi que ses raccourcis clavier, restent effectives. Vérifier la lisibilité et l’absence de chevauchement à 320 px.
