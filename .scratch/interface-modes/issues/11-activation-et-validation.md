# 11 · Activation et validation de la matrice

Status: ready-for-agent
Blocked by: 02, 03, 04, 05, 06, 07, 08, 09, 10

Exposer les trois modes dans Réglages → Affichage et vérifier leur coexistence avant livraison. La matrice couvre ordinateur et téléphone avec Clair et Sombre pour Belvédère et Centre de contrôle, et les dispositions historiques encore disponibles dans Legacy.

## Critères d’acceptation

- [ ] Sur une première ouverture et avec d’anciennes préférences, Legacy affiche la disposition actuelle. Tester la bascule à chaud, le rechargement et le retour à l’ancien choix.
- [ ] Tester Rail et Radial, les épingles et l’alerte de limite, la fiche de Bâtiment, un tiroir long, la vente et le don, le puzzle et les défis, ainsi que les trois fenêtres plein écran.
- [ ] Vérifier que des destinations encore verrouillées ou masquées, les accès de lecture seule et les états hors ligne restent conformes à l’interface actuelle.
- [ ] Vérifier le téléphone à 320 px et un format intermédiaire, le clavier et le toucher, la navigation des onglets et le retour du focus. Utiliser `?e2e` dans les parcours navigateur.
- [ ] Vérifier que les styles des nouveaux modes n’affectent pas Legacy et qu’aucune préférence d’affichage n’a modifié une sauvegarde de Ville ou une règle de simulation.
