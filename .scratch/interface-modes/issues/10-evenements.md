# 10 · Destination Événements

Status: ready-for-agent
Blocked by: 03, 09

Rendre Événements accessible directement dans les nouveaux modes et conserver l’onglet Événements du Marché en Legacy. Réutiliser `EventsContent`, `PuzzleCard`, les actions de défi et le parcours de construction saisonnière. Le modèle du jeu est décrit dans [CONTEXT.md](../../../CONTEXT.md).

## Critères d’acceptation

- [ ] Chaque mode expose un seul parcours actif vers le contenu Événements, avec badge au bon endroit. Les conditions actuelles d’accès, de disponibilité, de lecture seule et de connexion restent appliquées.
- [ ] Le contenu ouvre le puzzle réel, affiche le défi en cours et les défis disponibles, et propose les constructions d’un Événement annuel via le menu Construire. La bannière reste utilisable.
- [ ] Les gestes métier des défis (accepter, mettre en réserve, abandonner, terminer et recevoir le résultat) restent raccordés aux actions et sources actuelles. Les états hors ligne, chargement, erreur et verrouillés restent représentés.
- [ ] Le changement de présentation conserve un seul flux de suivi et d’acquittement des nouveautés. Aucun changement de planning serveur ni de règles de récompense. L’[ADR 0031](../../../docs/adr/0031-challenges-dispatched-by-server-completion-trusts-client.md) continue de s’appliquer.
