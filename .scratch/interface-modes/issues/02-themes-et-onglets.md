# 02 · Thèmes, tokens et onglets

Status: ready-for-agent
Blocked by: 01

Définir l’habillage de Belvédère et Centre de contrôle en clair et sombre, à partir des tokens du jeu. Appliquer le thème à la portée de l’interface concernée et utiliser les mêmes primitives pour les deux modes.

## Critères d’acceptation

- [ ] En clair, les fenêtres à onglets ont les surfaces claires et les libellés noirs validés. En sombre, les libellés gardent un contraste lisible. Le fond de chaque barre d’onglets est celui de sa fenêtre et le trait actif est vert dans les deux thèmes.
- [ ] Le composant `Tabs` conserve ses interactions Radix, ses icônes et son style partagé. Les libellés sont complets sur ordinateur et seul l’onglet actif garde un libellé visible sur téléphone. Les autres gardent leur nom accessible.
- [ ] Les styles suivent l’ADR 0051 et les tests de tokens. Les sélecteurs par mode portent sur la présentation.
- [ ] Tester au moins Marché et Gestion de la ville dans les deux thèmes, avec un cas de groupes d’onglets nombreux sur petit écran.
