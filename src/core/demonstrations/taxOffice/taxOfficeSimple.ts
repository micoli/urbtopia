import { assignedFixturesOf, createBuilding, interiorLinksOf } from '../../index';
import type { GameState } from '../../engine/state';
import { BUILDING_ID, assign, lineCity, placer, roomOf } from '../lineInterior';
import type { Demonstration, DemonstrationStep } from '../scenario';

const place = placer('taxOffice');

// The Tax office opens its interior at 800 Citizens: forty more Homes give them.
const cityOfHomes = (): GameState => {
  const city = lineCity('taxOffice', 'guided-tax-office-simple-v1', 2);
  const homes = Array.from({ length: 40 }, (_, index) => ({ ...createBuilding(20 + index, 'home', 10 + (index % 20), 20 + 3 * Math.floor(index / 20), 0), tier: 8 }));
  return { ...city, buildings: [...city.buildings, ...homes] };
};

const checkOffice = (count: number, lined: number, agents = 0): DemonstrationStep['check'] => state => {
  const building = roomOf(state);
  const fixtures = building.interior?.fixtures ?? [];
  if (fixtures.length !== count) throw new Error(`expected ${count} Fixtures, got ${fixtures.length}`);
  const found = interiorLinksOf(fixtures).lined.size;
  if (found !== lined) throw new Error(`expected ${lined} lined Fixtures, got ${found}`);
  const assigned = assignedFixturesOf(building.interior, 'taxAgent').length;
  if (assigned !== agents) throw new Error(`expected ${agents} Tax agents at a Desk, got ${assigned}`);
};

export const taxOfficeSimple: Demonstration = {
  id: 'tax-office-simple', buildingType: 'taxOffice', buildingId: BUILDING_ID, level: 'simple',
  title: ['Tax office — Simple', 'Hôtel des impôts — Simple'],
  objective: ['Link a Desk and put a Tax agent to work.', 'Relier un bureau et mettre un agent des taxes au travail.'],
  initial: cityOfHomes,
  steps: [
    { id: 'goal', title: ['Collect more Tax', 'Collecter plus de taxes'], objective: ['Fit out the offices of the Tax office.', 'Aménager les bureaux de l’hôtel des impôts.'],
      action: ['The room you see is an empty Tier 2 Tax office. You will fit it out piece by piece.', 'La salle que tu vois est un hôtel des impôts de niveau 2, vide. Tu vas l’équiper pièce par pièce.'],
      explanation: ['Files go from the Intake desk to a Desk through Arrival tubes, then to an Archive through Return tubes. A Tax agent at a linked Desk raises the share the Tax office collects each hour.', 'Les dossiers vont du bureau d’accueil à un bureau par les tubes d’arrivée, puis aux archives par les tubes de retour. Un agent des taxes à un bureau relié augmente la part que l’hôtel des impôts collecte chaque heure.'],
      result: ['The room is empty and your own city is unchanged.', 'La salle est vide et ta propre ville reste inchangée.'], check: checkOffice(0, 0) },
    { id: 'intake', title: ['Place the Intake desk', 'Placer le bureau d’accueil'], objective: ['Start the Arrival tubes.', 'Commencer les tubes d’arrivée.'],
      action: ['Place the Intake desk against the back wall.', 'Place le bureau d’accueil contre le mur du fond.'], explanation: ['The Intake desk puts the Files on the Arrival tubes and takes Drive on its right.', 'Le bureau d’accueil met les dossiers sur les tubes d’arrivée et reçoit la force motrice à sa droite.'],
      result: ['The Intake desk has no Drive yet.', 'Le bureau d’accueil n’est pas encore entraîné.'], commands: [place('IntakeDesk', 0, 0, 0)], highlight: [{ x: 0, y: 0 }], check: checkOffice(1, 0) },
    { id: 'intake-drive', title: ['Drive the Intake desk', 'Entraîner le bureau d’accueil'], objective: ['Connect a Motor.', 'Raccorder un moteur.'],
      action: ['Place a Shaft and a Motor to the right of the Intake desk.', 'Place un arbre et un moteur à droite du bureau d’accueil.'], explanation: ['The Motor turns the Shaft, which brings the Drive to the Intake desk.', 'Le moteur fait tourner l’arbre, qui amène la force motrice au bureau d’accueil.'],
      result: ['The Intake desk has Drive but no tube yet.', 'Le bureau d’accueil est entraîné mais n’a pas encore de tube.'], commands: [place('Shaft', 1, 0, 1), place('Motor', 2, 0, 1)], highlight: [{ x: 1, y: 0 }, { x: 2, y: 0 }], check: checkOffice(3, 0) },
    { id: 'arrival', title: ['Lay an Arrival tube', 'Poser un tube d’arrivée'], objective: ['Carry the Files to the Desk.', 'Porter les dossiers jusqu’au bureau.'],
      action: ['Place an Arrival tube in front of the Intake desk.', 'Place un tube d’arrivée devant le bureau d’accueil.'], explanation: ['An Arrival tube only joins other Arrival tubes: it never joins a Return tube.', 'Un tube d’arrivée ne rejoint que d’autres tubes d’arrivée : jamais un tube de retour.'],
      result: ['The tube waits for a Desk.', 'Le tube attend un bureau.'], commands: [place('ArrivalTube', 0, 1, 0)], highlight: [{ x: 0, y: 1 }], check: checkOffice(4, 0) },
    { id: 'desk', title: ['Place the Desk', 'Placer le bureau'], objective: ['Turn the Files into work.', 'Transformer les dossiers en travail.'],
      action: ['Place a Desk after the tube, turned so that it takes the Files in from above.', 'Place un bureau après le tube, tourné pour recevoir les dossiers par le haut.'], explanation: ['The Desk takes Files in from Arrival tubes and gives them out on Return tubes: it is the only bridge between the two. It also needs Drive.', 'Le bureau reçoit les dossiers des tubes d’arrivée et les rend sur les tubes de retour : c’est le seul pont entre les deux. Il a aussi besoin de force motrice.'],
      result: ['The Desk has no Drive and no way out yet.', 'Le bureau n’est ni entraîné ni relié à une sortie.'], commands: [place('Desk', 0, 2, 1)], highlight: [{ x: 0, y: 2 }], check: checkOffice(5, 0) },
    { id: 'desk-drive', title: ['Drive the Desk', 'Entraîner le bureau'], objective: ['Connect a second Motor.', 'Raccorder un second moteur.'],
      action: ['Place a Shaft and a Motor to the right of the Desk.', 'Place un arbre et un moteur à droite du bureau.'], explanation: ['Each Desk needs Drive, like the Intake desk.', 'Chaque bureau a besoin de force motrice, comme le bureau d’accueil.'],
      result: ['The Desk has Drive but its Files have nowhere to go.', 'Le bureau est entraîné mais ses dossiers n’ont nulle part où aller.'], commands: [place('Shaft', 1, 2, 1), place('Motor', 2, 2, 1)], highlight: [{ x: 1, y: 2 }, { x: 2, y: 2 }], check: checkOffice(7, 0) },
    { id: 'return', title: ['Lay the Return tubes', 'Poser les tubes de retour'], objective: ['Carry the Files away from the Desk.', 'Éloigner les dossiers du bureau.'],
      action: ['Place three Return tubes below the Desk.', 'Place trois tubes de retour sous le bureau.'], explanation: ['Return tubes take the Files from the Desk to an Archive.', 'Les tubes de retour portent les dossiers du bureau jusqu’aux archives.'],
      result: ['The tubes wait for an Archive.', 'Les tubes attendent des archives.'], commands: [place('ReturnTube', 0, 3, 0), place('ReturnTube', 0, 4, 0), place('ReturnTube', 0, 5, 0)], highlight: [{ x: 0, y: 3 }, { x: 0, y: 4 }, { x: 0, y: 5 }], check: checkOffice(10, 0) },
    { id: 'archive', title: ['Place the Archive', 'Placer les archives'], objective: ['Link the Desk.', 'Relier le bureau.'],
      action: ['Place the Archive against the wall, at the end of the Return tubes.', 'Place les archives contre le mur, au bout des tubes de retour.'], explanation: ['A Desk is linked when an Intake desk reaches it and it reaches an Archive.', 'Un bureau est relié quand un bureau d’accueil l’atteint et qu’il atteint des archives.'],
      result: ['The Files travel from the Intake desk to the Archive.', 'Les dossiers voyagent du bureau d’accueil aux archives.'], commands: [place('Archive', 0, 6, 2)], highlight: [{ x: 0, y: 6 }], check: checkOffice(11, 7) },
    { id: 'agent', title: ['Hire a Tax agent', 'Embaucher un agent des taxes'], objective: ['Raise the share collected.', 'Augmenter la part collectée.'],
      action: ['Hire a Tax agent, then assign him to the Desk.', 'Embauche un agent des taxes, puis affecte-le au bureau.'], explanation: ['A Tax agent counts while his Desk is linked and the city can pay his wages. Each one adds to the share the Tax office collects every hour.', 'Un agent des taxes compte tant que son bureau est relié et que la ville peut payer son salaire. Chacun augmente la part que l’hôtel des impôts collecte chaque heure.'],
      result: ['The Tax office collects more at each pass.', 'L’hôtel des impôts collecte davantage à chaque passage.'], commands: [{ type: 'HireInteriorStaff', buildingId: BUILDING_ID, role: 'taxAgent' }, assign(5)], highlight: [{ x: 0, y: 2 }], check: checkOffice(11, 7, 1) },
  ],
};
