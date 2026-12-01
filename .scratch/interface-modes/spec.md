# Modes d’affichage Urbtopia

Référence visuelle pour le découpage · [Maquettes Urbtopia, version 3](https://maquettes-urbtopia.vernaldish3.chatgpt.site/?version=3). La maquette décrit l’interface et les interactions à reproduire. Le jeu reste la référence pour les données, règles, actions, conditions de disponibilité et états d’erreur.

## Expérience attendue

- **Réglages → Affichage** propose **Legacy**, **Belvédère** et **Centre de contrôle**. Legacy reste le défaut et conserve la disposition historique choisie par le joueur parmi A, B et C. Les modes sont réversibles et le choix est enregistré dans les préférences.
- Chaque nouveau mode fonctionne sur ordinateur et téléphone, en clair et en sombre. Le thème est indépendant de la disposition. Les onglets partagent le style du jeu, le fond de leur fenêtre et le trait vert de sélection.
- Les nouveaux modes offrent un rail à droite ou un menu radial, selon la préférence de navigation. Réglages est accessible dans les deux cas. En navigation à droite sur téléphone, « Plus » donne accès aux destinations disponibles non épinglées et à la personnalisation de quatre accès directs maximum.
- Le cartouche comporte trois lignes avec heure, Citoyens, Urbs disponibles et en attente, électricité, eau et température. Les boutons de carte offrent les deux rotations, les Niveaux accessibles et l’ouverture automatique ou manuelle de la sélection, sans fond commun.
- Construire, Réseaux et Terrain ont un tiroir adapté aux listes longues. Gestion de la ville, Codex et Réglages peuvent occuper toute la surface du jeu. Tous les menus utilisent leurs contenus et états réels.
- Le Marché propose une vente à quantité choisie et une vue Solidarité dans les nouveaux modes. Événements est une destination distincte dans ces modes. Legacy garde son accès actuel via le Marché.

## Séparation des responsabilités

| Responsabilité | Propriétaire |
|---|---|
| Règles, disponibilité, validations, calculs et commandes du jeu | Modules métier, sélecteurs et actions existants |
| Ouverture et fermeture des destinations, sélection, outil actif, notifications, garde de lecture seule | Stores et contrôleurs UI existants, partagés entre les modes |
| Mode, thème, forme de navigation et favoris mobiles | Préférences d’affichage, distinctes de la sauvegarde d’une Ville |
| Position, dimensions, disposition responsive, habillage, répartition des zones et icônes | Vues et styles de présentation |

Le point de variation se situe à la composition de l’interface. Les dispositions consomment les mêmes actions de navigation et montent les contenus existants dans les zones qui conviennent. Un contenu métier reçoit le minimum nécessaire pour afficher ses données et invoquer les actions partagées. Le choix du mode n’entre pas dans les calculs, commandes ou services distants. L’état d’un formulaire appartient à son contenu. L’agrandissement et le défilement appartiennent à la fenêtre. Un changement de mode ou de thème ne remonte pas le canvas et ne crée qu’une instance active de chaque contenu.

Réutiliser les interfaces existantes quand elles suffisent. Extraire une interface commune au niveau où la présentation varie, par exemple pour les destinations ou une fenêtre agrandissable. Garder les particularités du Marché, des défis et de la sélection dans leurs modules propriétaires. L’[ADR 0051](../../docs/adr/0051-ui-layers-tokens-variants-radix-and-icons.md) reste la référence pour les tokens, la couche CSS, Radix et les icônes nommées.

## Hypothèses d’intégration

- Conserver les conditions actuelles de déblocage, de connexion, de lecture seule et de disponibilité des actions. Pour Événements, conserver le seuil d’accès actuel du Marché. L’accès avant ce seuil ferait l’objet d’une décision distincte.
- Le plein écran couvre la surface du jeu. Échap réduit une des trois fenêtres agrandies. En mode normal, chaque fenêtre conserve son comportement actuel de fermeture et son traitement clavier propre.
- Les quatre favoris par défaut sont Construire, Réseaux, Marché et Événements. Le joueur peut retirer chacun de ces favoris. Tant que les quatre places sont occupées, l’alerte demande d’en désépingler un avant d’en ajouter un autre.
- Les actions rapides de vente existantes sont conservées dans Legacy. Les raccourcis 1 et Max sont disponibles dans l’éditeur de quantité des nouveaux modes. Les règles de vente, de don et de défi sont communes.

## Tickets

| N° | Ticket | Dépendances |
|---|---|---|
| 01 | [Préférences et composition des modes](issues/01-preferences-et-composition.md) | — |
| 02 | [Thèmes, tokens et onglets](issues/02-themes-et-onglets.md) | 01 |
| 03 | [Navigation et accès aux destinations](issues/03-navigation.md) | 01 |
| 04 | [Accès directs sur téléphone](issues/04-acces-directs-telephone.md) | 03 |
| 05 | [Indicateurs et commandes de carte](issues/05-indicateurs-et-commandes.md) | 01 |
| 06 | [Panneaux de sélection](issues/06-panneaux-selection.md) | 01, 05 |
| 07 | [Tiroirs Construire, Réseaux et Terrain](issues/07-tiroirs-catalogues.md) | 02, 03 |
| 08 | [Fenêtres agrandissables](issues/08-fenetres-agrandissables.md) | 01, 02 |
| 09 | [Marché et Solidarité](issues/09-marche-et-solidarite.md) | 01, 02 |
| 10 | [Événements](issues/10-evenements.md) | 03, 09 |
| 11 | [Activation et validation de la matrice](issues/11-activation-et-validation.md) | 02 à 10 |
