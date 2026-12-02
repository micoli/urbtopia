# 06 · Panneaux de sélection

Status: ready-for-agent
Blocked by: 01, 05

Présenter la sélection de Bâtiment ou d’accès dans les deux nouveaux modes. Utiliser `useSelectionExpansion`, `SelectionContentPanel` et les diagnostics existants pour séparer composition et décisions du jeu.

## Critères d’acceptation

- [ ] Sur ordinateur, la fiche se déploie à côté du rail. Sur téléphone, elle s’ouvre au-dessus des commandes de carte. On peut replier sans changer la sélection, développer, centrer et fermer.
- [ ] Le mode automatique ouvre la fiche à la sélection. Le mode manuel montre le résumé et permet de développer. Une nouvelle sélection respecte la préférence actuelle.
- [ ] Le résumé peut monter un état et sa cause lorsque les données et le diagnostic du Bâtiment les fournissent. Un lien éventuel utilise une action réelle du jeu.
- [ ] Belvédère donne accès aux modifications depuis la fiche. Centre de contrôle utilise les onglets partagés Aperçu et Modifications. Les contenus par type, les chantiers, les aides et toutes les commandes existantes restent disponibles selon leur contexte.
- [ ] Vérifier un Bâtiment de production, un chantier et un accès de Niveau. Les règles de lecture seule, de coûts et de sélection sont communes.
