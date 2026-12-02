# 08 · Fenêtres agrandissables

Status: ready-for-agent
Blocked by: 01, 02

Ajouter un comportement commun d’agrandissement pour Gestion de la ville, Codex et Réglages. Chaque fenêtre conserve son contenu, notamment ses données, ses onglets, ses réglages et ses états de connexion. Le comportement d’agrandissement reste dans la présentation.

## Critères d’acceptation

- [ ] Sur les deux formats, le bouton d’en-tête agrandit la fenêtre à toute la surface du jeu et permet de la réduire.
- [ ] Agrandir et réduire ne remontent pas le contenu. L’onglet, la recherche et la position de défilement restent conservés dans la mesure permise par la nouvelle taille.
- [ ] En plein écran, Échap réduit la fenêtre et rend le focus au bouton. Vérifier la priorité sur la fermeture existante et le comportement de la boîte de dialogue native du Codex.
- [ ] La fermeture par la croix, le retour de focus, la navigation clavier et la lecture selon le thème restent cohérents. Vérifier que les actions du fond ne sont pas actionnables à travers la fenêtre.
