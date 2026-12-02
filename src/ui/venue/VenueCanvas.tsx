import { useEffect, useRef } from 'react';
import { canPlaceFixture, canStandOnInterior, entranceCell, fixtureTiles, wallPlacementOf, hasLineInterior, interiorFixturesOf, lineFaultOf, interiorSizeOf, gridSizeOf, hangsOnWall, hiredOf, staffRolesOf, attendeesOf, isBroken, isInteriorBuilding, wallFacingOf, isVenue, venuePerformance, FRONT_ROLE, type Building, type Coord, type FixtureId, type FixtureVenue, type VenueFixture, type VenueType } from '../../core';
import { prefsStore } from '../../i18n/prefsStore';
import { scenePlanOf } from '../../scene/scenePlan';
import { VenueScene } from '../../scene/VenueScene';
import { planAttendees } from '../../scene/serviceCrowd';
import { planCrowd } from '../../scene/venueCrowd';
import { gameStore } from '../../store/gameStore';
import { venueSceneHandle } from '../../store/venueSceneHandle';
import { fixtureSelectionKey, registerSelectionTap } from '../../store/selectionExpansionStore';
import { venueStore } from '../../store/venueStore';

// What the canvas edits: the interior of a Venue, a Factory, a Packhouse or a Home.
interface Interior {
  building: Building;
  fixtures: readonly VenueFixture[];
  interior: boolean;
}

// Readers and Patients are neither pleased nor annoyed: it only sets how long they stay.
const ATTENDEE_MOOD = 0.7;

// const backgroundOf = (modern: boolean, theme: 'light' | 'dark') => modern ? (theme === 'light' ? 0x647668 : 0x354940) : 0x232838;
const backgroundOf = (_modern: boolean, _theme: 'light' | 'dark') => 0x354940;

const interiorOf = (venueId: number): Interior | undefined => {
  const building = gameStore.getState().state.buildings.find(candidate => candidate.id === venueId);
  if (!building) return undefined;
  if (isInteriorBuilding(building)) return { building, fixtures: interiorFixturesOf(building), interior: true };
  return isVenue(building) ? { building, fixtures: building.venue.fixtures, interior: false } : undefined;
};

// A wall Fixture goes where the cell leads on a back wall; the others go on the cell.
const targetOf = (type: FixtureId, cell: Coord, fixtures: readonly VenueFixture[], size = 0): { x: number; y: number; rotation?: 0 | 1 | 2 | 3 } => {
  if (hangsOnWall(type)) return wallPlacementOf(cell, fixtures) ?? cell;
  const facing = wallFacingOf(type, cell, size);
  return facing === undefined ? cell : { ...cell, rotation: facing };
};

const interiorSizeIn = (venueId: number): number => {
  const building = interiorOf(venueId)?.building;
  return building && hasLineInterior(building) ? interiorSizeOf(building) : 0;
};

const moveCommandOf = (venueId: number): 'MoveFixture' | 'MoveInteriorFixture' => (interiorOf(venueId)?.interior ? 'MoveInteriorFixture' : 'MoveFixture');

const sizeOf = (interior: Interior, venueType: FixtureVenue): number => (interior.interior ? interiorSizeOf(interior.building) : gridSizeOf(venueType as VenueType, interior.building.tier));

// The piece of furniture a tap picked: the one whose model it hit, else the one on the cell.
const fixtureAt = (venueId: number, cell: Coord, fixtureId: number | null) => {
  const fixtures = interiorOf(venueId)?.fixtures ?? [];
  const modelled = fixtureId === null ? undefined : fixtures.find(candidate => candidate.id === fixtureId);
  return modelled ?? fixtures.find(candidate => fixtureTiles(candidate).some(tile => tile.x === cell.x && tile.y === cell.y));
};

interface VenueCanvasProps {
  venueId: number;
  venueType: FixtureVenue;
  modern?: boolean;
}

export function VenueCanvas({ venueId, venueType, modern = false }: VenueCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const modernLayout = useRef(modern);

  useEffect(() => {
    modernLayout.current = modern;
    venueSceneHandle.current?.setBackground(backgroundOf(modern, prefsStore.getState().interfaceTheme));
  }, [modern]);

  useEffect(() => {
    const container = containerRef.current;
    const initial = interiorOf(venueId);
    if (!container || !initial) return;
    // A disposed scene loses its WebGL context for good, so every scene gets a fresh canvas (HMR re-runs this effect).
    const canvas = document.createElement('canvas');
    canvas.className = 'venue-canvas';
    container.append(canvas);
    const scene = new VenueScene(canvas, sizeOf(initial, venueType), initial.building.tier, venueType, venueId);
    venueSceneHandle.current = scene;
    if (modernLayout.current) scene.setBackground(backgroundOf(true, prefsStore.getState().interfaceTheme));
    scene.setPickMode(prefsStore.getState().pickMode);
    scene.setShadows(prefsStore.getState().sunShadows);
    const unsubscribePrefs = prefsStore.subscribe((prefs, previous) => {
      if (prefs.sunShadows !== previous.sunShadows) scene.setShadows(prefs.sunShadows);
      if (prefs.pickMode !== previous.pickMode) scene.setPickMode(prefs.pickMode);
      if (modernLayout.current && prefs.interfaceTheme !== previous.interfaceTheme) scene.setBackground(backgroundOf(true, prefs.interfaceTheme));
    });
    let hovered: Coord | null = null;
    // The piece of furniture under a press, and where inside it the press landed.
    let grab: { id: number; offset: Coord; carrying: boolean } | null = null;

    const showGhost = () => {
      const interior = interiorOf(venueId);
      const { selectedFixture, movingId } = venueStore.getState();
      const moving = interior?.fixtures.find(fixture => fixture.id === movingId);
      const type = moving?.type ?? selectedFixture;
      if (!interior || !type || !hovered) return scene.setGhost(null);
      const target = targetOf(type, hovered, interior.fixtures, interiorSizeIn(venueId));
      const candidate = { type, x: target.x, y: target.y, rotation: target.rotation ?? moving?.rotation ?? (0 as const) };
      const building = interior.building;
      const valid = isInteriorBuilding(building) ? canStandOnInterior(building, candidate, moving?.id) : isVenue(building) && canPlaceFixture(building, candidate, moving?.id);
      scene.setGhost({ tiles: fixtureTiles(candidate), valid });
    };
    const showSelection = () => {
      const { placedId, movingId } = venueStore.getState();
      const fixture = interiorOf(venueId)?.fixtures.find(candidate => candidate.id === (movingId ?? placedId));
      scene.setSelection(fixture ? fixtureTiles(fixture) : []);
    };
    const showWarnings = () => {
      const interior = interiorOf(venueId);
      if (!interior) return;
      const hints = isVenue(interior.building) ? venuePerformance(gameStore.getState().state, interior.building).layout.hints : new Map<number, readonly string[]>();
      const { placedId, movingId } = venueStore.getState();
      const selected = interior.fixtures.find(fixture => fixture.id === (movingId ?? placedId));
      const fault = hasLineInterior(interior.building) && selected ? lineFaultOf(interior.fixtures, selected) : undefined;
      const faulty = !fault ? [] : 'cell' in fault ? [fault.cell] : fixtureTiles(fault.fixture);
      scene.setWarnings([...interior.fixtures.filter(fixture => hints.has(fixture.id) && !isBroken(fixture)).flatMap(fixtureTiles), ...faulty]);
    };
    const showCrowd = () => {
      const venue = interiorOf(venueId)?.building;
      if (!venue) return;
      if (venue.type === 'library' || venue.type === 'hospital') {
        scene.setCrowd(planAttendees({ size: sizeOf(interiorOf(venueId)!, venueType), entrance: entranceCell(venue.tier), fixtures: interiorFixturesOf(venue), count: attendeesOf(gameStore.getState().state, venue) }), ATTENDEE_MOOD);
        return;
      }
      if (!isVenue(venue)) return;
      const performance = venuePerformance(gameStore.getState().state, venue);
      const demandRatio = performance.capacity > 0 ? performance.accepted / performance.capacity : performance.accepted > 0 ? 2 : 0;
      scene.setCrowd(planCrowd({
        size: gridSizeOf(venueType as VenueType, venue.tier),
        entrance: entranceCell(venue.tier),
        fixtures: venue.venue.fixtures,
        usageByFixture: performance.usageByFixture,
        saturation: performance.capacity > 0 ? performance.served / performance.capacity : 0,
        demandRatio,
        employees: performance.powered && !performance.closed ? hiredOf(venue.venue, FRONT_ROLE[venueType as VenueType]) : 0,
        ...(venueType === 'restaurant' ? { staff: performance.powered && !performance.closed ? staffRolesOf('restaurant').map(role => ({ role, count: hiredOf(venue.venue, role) })) : [] } : {}),
      }), performance.satisfaction);
    };
    const sync = () => {
      const interior = interiorOf(venueId);
      const plan = interior && scenePlanOf(interior.building);
      if (plan) scene.setPlan(plan);
      showCrowd();
      showSelection();
      showWarnings();
      showGhost();
    };

    scene.onHoverCell = cell => {
      hovered = cell;
      showGhost();
    };
    scene.onGrab = (cell, fixtureId) => {
      grab = null;
      const { selectedFixture, movingId } = venueStore.getState();
      if (selectedFixture || movingId !== null) return false;
      const fixture = fixtureAt(venueId, cell, fixtureId);
      if (!fixture) return false;
      const onFloor = fixtureTiles(fixture).some(tile => tile.x === cell.x && tile.y === cell.y);
      grab = { id: fixture.id, offset: onFloor ? { x: cell.x - fixture.x, y: cell.y - fixture.y } : { x: 0, y: 0 }, carrying: false };
      return true;
    };
    scene.onGrabMove = cell => {
      if (!grab) return;
      if (!grab.carrying) {
        grab.carrying = true;
        venueStore.getState().startMove(grab.id);
      }
      hovered = { x: cell.x - grab.offset.x, y: cell.y - grab.offset.y };
      showGhost();
    };
    scene.onDrop = cell => {
      const carried = grab;
      grab = null;
      if (!carried?.carrying) return;
      venueStore.getState().stopMove();
      if (!cell) return;
      const carriedFixture = interiorOf(venueId)?.fixtures.find(fixture => fixture.id === carried.id);
      const dropped = { x: cell.x - carried.offset.x, y: cell.y - carried.offset.y };
      gameStore.getState().send({ type: moveCommandOf(venueId), buildingId: venueId, fixtureId: carried.id, ...(carriedFixture ? targetOf(carriedFixture.type, dropped, interiorOf(venueId)?.fixtures ?? [], interiorSizeIn(venueId)) : dropped) });
    };
    scene.onTapCell = (cell, repeat, fixtureId) => {
      const interior = interiorOf(venueId);
      if (!interior) return;
      const { selectedFixture, movingId, selectPlaced, stopMove } = venueStore.getState();
      const { send } = gameStore.getState();
      if (selectedFixture) {
        const before = interior.fixtures.length;
        send({ type: interior.interior ? 'PlaceInteriorFixture' : 'PlaceFixture', buildingId: venueId, fixture: selectedFixture, ...targetOf(selectedFixture, cell, interior.fixtures, interiorSizeIn(venueId)) });
        // Once the item is placed the add mode ends, unless Shift is held, to put several in a row; a refused placement keeps it, to try another cell.
        if (!repeat && (interiorOf(venueId)?.fixtures.length ?? before) > before) venueStore.getState().selectFixture(null);
        return;
      }
      if (movingId !== null) {
        const moving = interior.fixtures.find(fixture => fixture.id === movingId);
        send({ type: moveCommandOf(venueId), buildingId: venueId, fixtureId: movingId, ...(moving ? targetOf(moving.type, cell, interior.fixtures, interiorSizeIn(venueId)) : cell) });
        return stopMove();
      }
      const tapped = fixtureAt(venueId, cell, fixtureId);
      selectPlaced(tapped?.id ?? null, modernLayout.current);
      registerSelectionTap(tapped ? fixtureSelectionKey(venueId, tapped.id) : null);
    };
    sync();
    const unsubscribeGame = gameStore.subscribe(sync);
    const unsubscribeVenue = venueStore.subscribe(sync);
    return () => {
      unsubscribePrefs();
      unsubscribeGame();
      unsubscribeVenue();
      if (venueSceneHandle.current === scene) venueSceneHandle.current = null;
      scene.dispose();
      canvas.remove();
    };
  }, [venueId, venueType]);

  return <div ref={containerRef} className="venue-canvas-container" />;
}
