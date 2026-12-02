# 01 · Préférences et composition des modes

Status: ready-for-agent
Blocked by: aucun

Introduire le choix d’affichage dans les préférences et préparer son point de branchement dans l’interface. Le rendu actuel passe par `App`, `Overlays`, les dispositions A/B/C et `prefsStore`. Réutiliser cette composition pour que les variantes partagent le canvas, les contrôleurs et les contenus. Brancher le sélecteur visible à la fin de l’intégration au ticket 11.

## Critères d’acceptation

- [ ] Les identifiants de mode sont stables et chaque valeur est validée à la lecture des préférences.
- [ ] Une préférence absente ou inconnue sélectionne Legacy. Les anciennes préférences A/B/C restent lisibles et réutilisées au retour à Legacy.
- [ ] La préférence de thème est indépendante du mode. Les réglages sont conservés au rechargement et restent hors des sauvegardes de Ville.
- [ ] La disposition peut changer sans remonter le canvas, changer la caméra ou déclencher une commande du jeu. Les règles existantes de Street View et du mode Analyse continuent de s’appliquer.
- [ ] Les contenus communs restent montés une seule fois lorsqu’ils sont ouverts. Les branches par mode restent dans les points de composition UI.
