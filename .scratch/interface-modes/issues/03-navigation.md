# 03 · Navigation à droite et menu radial

Status: ready-for-agent
Blocked by: 01

Composer les deux navigations autour des actions de `useNavActions`. L’adaptateur de présentation choisit le placement et la forme des boutons. Le propriétaire de la destination reste responsable de son état, des conditions d’accès, de son action et de son badge.

## Critères d’acceptation

- [ ] Sur ordinateur, le rail à droite présente Construire, Réseaux, Terrain, Marché, Gestion de la ville, Codex, Social si disponible, et Événements dès son intégration au ticket 10. Réglages reste accessible indépendamment du choix de navigation.
- [ ] Le choix Rail ou Radial est mémorisé. Le radial remplace le rail. Belvédère montre une roue sur ordinateur et un éventail sur téléphone. Centre de contrôle ouvre un éventail dans les deux formats.
- [ ] Priorités du tutoriel, état actif, disponibilité selon le Niveau et badges restent pilotés par les sources existantes. Les commandes de navigation aboutissent aux contenus du jeu.
- [ ] L’ouverture, le choix, la fermeture hors du menu, Échap et le retour du focus sont vérifiés. Les options supplémentaires restent accessibles dans le radial.
