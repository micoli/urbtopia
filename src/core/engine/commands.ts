import { constructionPhasesOf, constructionStockOf, phaseSupplies, stockKindOf } from '../buildings/construction';
import type { AchievementSignal } from '../achievements/achievementTypes';
import type { MatchDecision } from '../clubs/clubTypes';
import { isBuildableAt } from '../annualEvents/annualEventItems';
import { NETWORK_KEY, TRANSIT, extendNetwork, networkTiles, repairNetwork, validNetworkCrossings } from '../transit/transitNetwork';
import { DAY_CYCLE, msUntilCycleHour } from '../environment/dayCycle';
import { ECOLOGY, ECOLOGY_UNLOCKS, citizenCount } from '../environment/ecology';
import { canHaveSolarPanels, solarInstallCostOf, solarPanelsCost, solarPanelsUnlockCitizens } from '../environment/solarPanels';
import { routeFailure, routeForLine } from '../transit/transport';
import { nextCopyCost } from '../buildings/buildLimit';
import { BUILDING_SPECS, createBuilding, emptyStack, footprintOf, stacksOf, placementCost } from '../buildings/buildingSpecs';
import { isRetired } from '../buildings/buildingDefinitions';
import { isProductionType } from '../economy/productionTypes';
import { advance } from './advance';
import { GAME_CONFIG } from './config';
import type { Coord } from '../map/coord';
import type { GameEvent } from './events';
import { neighbour, tileKey } from '../map/geometry';
import { utilityCapacity, utilityDemand, type UtilityTotals } from '../buildings/city';
import { HOME_TIERS, SHOP, TAX, SLOT_PRICES } from '../economy/economy';
import { OFFICE, isOfficeType, officeUrbsDue } from '../economy/offices';
import { canSell, hasCounter, isShopType, saleIntervalOf, sellsGoods, sellsInParallel, shopTierOf, slotPriceOf } from '../economy/shops';
import { newOrchardQueue } from '../economy/orchards';
import { GOODS, isGood, isMaterial, type GoodId, type ItemId } from '../economy/items';
import { marketQuote } from '../economy/market';
import { handleTradePortCommand, type TradePortCommand } from '../economy/tradePortCommands';
import { donationQuote } from '../economy/solidarity';
import { harvestFields, layFields, plantFields, removeFields } from '../farming/fields';
import { buySeeds, sellSeeds } from '../farming/seeds';
import { architectTierOf, isPlanUnlockedAt } from '../architect/architectTiers';
import { homeLevelOf } from '../architect/homeLevel';
import { designCostOf, isDesignOfType, isHousePlanType, type HouseDesign } from '../architect/houseDesign';
import { deleteHousePlan, saveHousePlan } from '../architect/housePlanCommands';
import type { Plan as HousePlan } from '../architect/housePlan';
import { giveUpDistrictGame, placeDistrictHex, startDistrictGame, undoDistrictHex } from '../districtPlan/districtCommands';
import type { Cell } from '../districtPlan/hexGrid';
import { layWater } from '../water/waterTiles';
import { removeWater } from '../water/removeWater';
import { boatsOfMarina, buyBoat, sellBoat, upgradeBoat } from '../water/boats';
import { isSeaSceneryType } from '../water/waterTiles';
import { withBoatsMovedOffScenery } from '../water/seaScenery';
import { coveForStands, isCoveLocked, isPirateCoveInUse, isStandsType, standsCanStayAt } from '../water/pirateCove';
import { collectCatch } from '../water/fishing';
import { collectAttractionTakings, setTicket } from '../tourism/takings';
import { foundClub, recordMatchDecisions, releaseClubPlayer, setClubLineup, signClubPlayer } from '../clubs/clubCommands';
import { cancelShow, scheduleShow } from '../tourism/gatherings';
import { sellsTickets } from '../tourism/tourists';
import { cancelEvent, collectTakings, scheduleEvent, hireStaff, isVenue, moveFixture, releaseStaff, repairFixture, placeFixture, removeFixture, setVenuePrice, setMenu, setShelfGood, stockShelf, unstockShelf } from '../venues/venues';
import { queueItem } from '../factory/restock';
import { assignInteriorStaff, setInteriorFocus, unassignInteriorStaff } from '../interiors/interiorAssignments';
import { setInteriorBreaker, repairAllInteriorFixtures, assignInteriorRestocker, hireInteriorRestocker, setExitRestock, unassignInteriorRestocker, hireInteriorTechnician, releaseInteriorRestocker, moveInteriorFixture, placeInteriorFixture, releaseInteriorTechnician, removeInteriorFixture, repairInteriorFixture, setInteriorParquet } from '../factory/interiorCommands';
import { hireInteriorStaff, releaseInteriorStaff } from '../interiors/interiorStaffCommands';
import { bridgeAt, bridgeClearanceFailure, bridgeRoadKeys, bridgeLosesCrossing, bridgeRamps, bridgeUpgradeCost, spanKeys, bridgesOf, moveBridge, placeBridge, refundOf, roadBridgesAt, upgradedBridges, withoutBridge } from '../water/bridges';
import type { CropId } from '../farming/crops';
import { withStartingCity } from './newGame';
import { tutorialAllows, tutorialSkipMs } from '../progression/tutorial';
import { replayVenueTutorial, skipVenueTutorial, type VenueTutorialType } from '../progression/venueTutorial';
import { isAdjacentToOwned, isInsideMap, isOwned, parcelPrice } from '../map/parcels';
import { FACILITIES, isFacilityType } from '../services/facilities';
import { missingServicesOf } from '../services/services';
import { isInsideOwnedParcels, occupiedTiles, roadExits, roundaboutTiles } from '../map/occupancy';
import { autoRotation, frontHasAccess, placementIssue, type PlacementIssue } from '../map/placement';
import { restartRunningProduction, runningEntry, rushPrice, rushRunningProduction, shiftRunningTimers, taxDue } from '../economy/production';
import { roadBuildCost, pedestrianWayBuildCost, missingRoadTiles, PEDESTRIAN_WAY_COST_FACTOR } from '../map/roadCost';
import { roadPath } from '../map/roads';
import { roadTierUpgradeCost } from '../traffic/roadTier';
import { maxTierOf, productionTierOf, upgradeCostOf } from '../economy/tiers';
import { canRemoveStorage, compartmentOf, hasStorage, isStorageType, storageCapacity, storageUsed } from '../economy/storage';
import { clearChallenge, completeChallenge, setAsideForChallenge, startChallenge, type ChallengeResult } from '../challenges/challengeStock';
import { applyTradeEffect, confirmTradeEffect, rollbackTradeEffect, type TradeResult } from '../trade/tradeLedger';
import type { TradeEffect, TradeLine } from '../trade/types';
import type { ChallengeRewardKind } from '../challenges/types';
import { claimPuzzleReward } from '../dailyPuzzle/reward';
import type { Difficulty as PuzzleDifficulty } from '../dailyPuzzle/types';
import { abandonCasinoRound, playSlotMachine, settleBlackjack, settleBlockmatch, startCasinoRound } from '../leisure/casinoRound';
import { buildPedestrianAccess, buildWalkway, demolishPedestrianAccess, demolishWalkways, movePedestrianAccess } from '../underground/walkways';
import type { BlackjackAction } from '../leisure/blackjack';
import type { FixtureId, InteriorRole, StaffRole, BoatFamily, Building, BuildingType, BusLine, GameState, ColorVariant, NetworkMode, QueueEntry, ShopStack, Rotation, TransitLine, TransitTile, TransitVehicleKind } from './state';
import { isHomeType } from '../buildings/buildingDefinitions';
import { colorVariantsOf, isRepaintableType } from '../buildings/paint';
import { STOP_NAME_MAX_LENGTH, isTransitStopType } from '../transit/stopNames';
import type { Difficulty } from './difficulty';
import { proposeOrdinance, repealOrdinance } from '../politics/ordinanceCommands';
import { claimGrants } from '../politics/objectiveCommands';
import { officeYieldMultiplierOf } from '../politics/ordinanceEffects';
import { cancelReplan, finishReplan, replanAction, startReplan, type ReplanAction } from '../replan/replanCommands';
import type { ReplanArea } from '../replan/zone';

const HOUR_MS = 60 * 60 * 1000;

export type Command =
  | { readonly type: 'StartReplan'; readonly area?: ReplanArea }
  | { readonly type: 'CancelReplan' }
  | { readonly type: 'FinishReplan' }
  | { readonly type: 'Replan'; readonly action: ReplanAction }
  | { readonly type: 'BuildTransit'; readonly mode: NetworkMode; readonly from: Coord; readonly to: Coord; readonly horizontalFirst?: boolean }
  | { readonly type: 'DemolishTransit'; readonly mode: NetworkMode; readonly from: Coord; readonly to: Coord; readonly horizontalFirst?: boolean }
  | { readonly type: 'RepairTransitNetwork'; readonly mode: NetworkMode }
  | { readonly type: 'SetTransitLine'; readonly id?: number; readonly mode: NetworkMode; readonly stops: number[]; readonly loop?: boolean; readonly peakHeadway: number; readonly offPeakHeadway: number }
  | { readonly type: 'DeleteTransitLine'; readonly id: number }
  | { readonly type: 'BuyTransitVehicle'; readonly kind: TransitVehicleKind }
  | { readonly type: 'SellTransitVehicle'; readonly id: number }
  | { readonly type: 'AssignTransitVehicle'; readonly id: number; readonly lineId?: number }
  | { readonly type: 'Signal'; readonly signal: AchievementSignal }
  | { readonly type: 'BuildRoad'; readonly from: Coord; readonly to: Coord; readonly horizontalFirst?: boolean }
  | { readonly type: 'UpgradeRoads'; readonly tiles: readonly Coord[] }
  | { readonly type: 'BuildPedestrianWay'; readonly from: Coord; readonly to: Coord; readonly horizontalFirst?: boolean }
  | { readonly type: 'UpgradePedestrianWays'; readonly tiles: readonly Coord[] }
  | { readonly type: 'DemolishPedestrianWay'; readonly x: number; readonly y: number }
  | { readonly type: 'DemolishPedestrianWayPath'; readonly from: Coord; readonly to: Coord; readonly horizontalFirst?: boolean }
  | { readonly type: 'BuildWalkway'; readonly from: Coord; readonly to: Coord; readonly horizontalFirst?: boolean }
  | { readonly type: 'DemolishWalkwayPath'; readonly from: Coord; readonly to: Coord; readonly horizontalFirst?: boolean }
  | { readonly type: 'BuildPedestrianAccess'; readonly x: number; readonly y: number; readonly rotation?: Rotation }
  | { readonly type: 'MovePedestrianAccess'; readonly from: Coord; readonly x: number; readonly y: number; readonly rotation?: Rotation }
  | { readonly type: 'DemolishPedestrianAccess'; readonly x: number; readonly y: number }
  | { readonly type: 'PlaceCrossing'; readonly x: number; readonly y: number }
  | { readonly type: 'RemoveCrossing'; readonly x: number; readonly y: number }
  | { readonly type: 'PlaceRoundabout'; readonly x: number; readonly y: number }
  | { readonly type: 'DemolishRoad'; readonly x: number; readonly y: number }
  | { readonly type: 'DemolishRoadPath'; readonly from: Coord; readonly to: Coord; readonly horizontalFirst?: boolean }
  | { readonly type: 'PlaceBuilding'; readonly buildingType: BuildingType; readonly x: number; readonly y: number; readonly rotation?: Rotation; readonly solar?: boolean; readonly colorVariant?: ColorVariant; readonly design?: HouseDesign }
  | { readonly type: 'DeliverConstructionSupplies'; readonly buildingId: number; readonly phase: number; readonly item: ItemId; readonly quantity: number }
  | TradePortCommand
  | { readonly type: 'AbandonConstruction'; readonly buildingId: number }
  | { readonly type: 'RepaintBuilding'; readonly buildingId: number; readonly colorVariant: ColorVariant }
  | { readonly type: 'EquipHome'; readonly buildingId: number; readonly equipment: 'insulation' }
  | { readonly type: 'EquipSolarPanels'; readonly buildingId: number }
  | { readonly type: 'SetInteriorBreaker'; readonly buildingId: number; readonly off: boolean }
  | { readonly type: 'SetCoalEnabled'; readonly buildingId: number; readonly enabled: boolean }
  | { readonly type: 'RenameStop'; readonly buildingId: number; readonly name: string }
  | { readonly type: 'SetBusLine'; readonly id?: number; readonly stops: number[]; readonly loop?: boolean }
  | { readonly type: 'DeleteBusLine'; readonly id: number }
  | { readonly type: 'DismissEcology' }
  | { readonly type: 'SetDifficulty'; readonly difficulty: Difficulty }
  | { readonly type: 'ProposeOrdinance'; readonly id: string }
  | { readonly type: 'RepealOrdinance'; readonly id: string }
  | { readonly type: 'ClaimGrants' }
  | { readonly type: 'LayFields'; readonly tiles: readonly Coord[] }
  | { readonly type: 'RemoveFields'; readonly tiles: readonly Coord[] }
  | { readonly type: 'LayWater'; readonly tiles: readonly Coord[] }
  | { readonly type: 'RemoveWater'; readonly tiles: readonly Coord[] }
  | { readonly type: 'BuyBoat'; readonly family: BoatFamily; readonly marinaId: number; readonly x: number; readonly y: number }
  | { readonly type: 'SellBoat'; readonly id: number }
  | { readonly type: 'PlaceBridge'; readonly x: number; readonly y: number; readonly length: number; readonly axis: 'x' | 'y'; readonly carrier?: 'road' | 'brt' | 'pedestrian'; readonly side?: 1 | -1 }
  | { readonly type: 'RemoveBridge'; readonly x: number; readonly y: number }
  | { readonly type: 'MoveBridge'; readonly from: Coord; readonly x: number; readonly y: number; readonly axis: 'x' | 'y'; readonly side?: 1 | -1 }
  | { readonly type: 'UpgradeBoat'; readonly id: number }
  | { readonly type: 'CollectCatch'; readonly marinaId: number }
  | { readonly type: 'Plant'; readonly crop: CropId; readonly tiles: readonly Coord[] }
  | { readonly type: 'Harvest'; readonly tiles: readonly Coord[] }
  | { readonly type: 'BuySeeds'; readonly crop: CropId; readonly quantity: number }
  | { readonly type: 'SellSeeds'; readonly crop: CropId; readonly quantity: number }
  | { readonly type: 'QueueProduction'; readonly buildingId: number; readonly item: string }
  | { readonly type: 'Collect'; readonly buildingId: number }
  | { readonly type: 'CollectMany'; readonly buildingIds: readonly number[] }
  | { readonly type: 'RushProduction'; readonly buildingId: number }
  | { readonly type: 'MoveFixture'; readonly buildingId: number; readonly fixtureId: number; readonly x: number; readonly y: number; readonly rotation?: Rotation }
  | { readonly type: 'HireStaff'; readonly buildingId: number; readonly role: StaffRole }
  | { readonly type: 'ReleaseStaff'; readonly buildingId: number; readonly role: StaffRole }
  | { readonly type: 'ScheduleShow'; readonly buildingId: number; readonly startsInHours: number; readonly artistId?: string }
  | { readonly type: 'CancelShow'; readonly buildingId: number }
  | { readonly type: 'FoundClub'; readonly buildingId: number }
  | { readonly type: 'SetLineup'; readonly buildingId: number; readonly formation: string; readonly starters: readonly number[]; readonly tactic: string }
  | { readonly type: 'PlayMatch'; readonly buildingId: number; readonly decisions: readonly MatchDecision[] }
  | { readonly type: 'SignPlayer'; readonly buildingId: number; readonly playerId: number }
  | { readonly type: 'ReleasePlayer'; readonly buildingId: number; readonly playerId: number }
  | { readonly type: 'SetTicket'; readonly buildingId: number; readonly level: number }
  | { readonly type: 'SetVenuePrice'; readonly buildingId: number; readonly price: number }
  | { readonly type: 'ScheduleEvent'; readonly buildingId: number; readonly startsInHours: number }
  | { readonly type: 'CancelEvent'; readonly buildingId: number }
  | { readonly type: 'StockShelf'; readonly buildingId: number; readonly fixtureId: number; readonly good: GoodId }
  | { readonly type: 'UnstockShelf'; readonly buildingId: number; readonly fixtureId: number }
  | { readonly type: 'SetShelfGood'; readonly buildingId: number; readonly fixtureId: number; readonly good: GoodId }
  | { readonly type: 'SetMenu'; readonly buildingId: number; readonly menu: readonly ItemId[] }
  | { readonly type: 'RepairFixture'; readonly buildingId: number; readonly fixtureId: number }
  | { readonly type: 'PlaceInteriorFixture'; readonly buildingId: number; readonly fixture: FixtureId; readonly x: number; readonly y: number; readonly rotation?: Rotation }
  | { readonly type: 'MoveInteriorFixture'; readonly buildingId: number; readonly fixtureId: number; readonly x: number; readonly y: number; readonly rotation?: Rotation }
  | { readonly type: 'RemoveInteriorFixture'; readonly buildingId: number; readonly fixtureId: number }
  | { readonly type: 'RepairInteriorFixture'; readonly buildingId: number; readonly fixtureId: number }
  | { readonly type: 'RepairAllInteriorFixtures'; readonly buildingId: number }
  | { readonly type: 'SetInteriorParquet'; readonly buildingId: number; readonly parquet?: number }
  | { readonly type: 'SaveHousePlan'; readonly name: string; readonly plan: HousePlan }
  | { readonly type: 'DeleteHousePlan'; readonly id: number }
  | { readonly type: 'StartDistrictGame'; readonly buildingId: number }
  | { readonly type: 'PlaceDistrictHex'; readonly buildingId: number; readonly cell: Cell; readonly rotation: number }
  | { readonly type: 'GiveUpDistrictGame'; readonly buildingId: number }
  | { readonly type: 'UndoDistrictHex'; readonly buildingId: number }
  | { readonly type: 'HireInteriorTechnician'; readonly buildingId: number }
  | { readonly type: 'ReleaseInteriorTechnician'; readonly buildingId: number }
  | { readonly type: 'HireInteriorStaff'; readonly buildingId: number; readonly role: InteriorRole }
  | { readonly type: 'ReleaseInteriorStaff'; readonly buildingId: number; readonly role: InteriorRole }
  | { readonly type: 'SetInteriorFocus'; readonly buildingId: number; readonly fixtureId: number; readonly good: GoodId | null }
  | { readonly type: 'AssignInteriorStaff'; readonly buildingId: number; readonly fixtureId: number }
  | { readonly type: 'UnassignInteriorStaff'; readonly buildingId: number; readonly fixtureId: number }
  | { readonly type: 'HireInteriorRestocker'; readonly buildingId: number }
  | { readonly type: 'ReleaseInteriorRestocker'; readonly buildingId: number }
  | { readonly type: 'SetExitRestock'; readonly buildingId: number; readonly fixtureId: number; readonly good: GoodId | null }
  | { readonly type: 'AssignInteriorRestocker'; readonly buildingId: number; readonly fixtureId: number }
  | { readonly type: 'UnassignInteriorRestocker'; readonly buildingId: number; readonly fixtureId: number }
  | { readonly type: 'RemoveFixture'; readonly buildingId: number; readonly fixtureId: number }
  | { readonly type: 'PlaceFixture'; readonly buildingId: number; readonly fixture: FixtureId; readonly x: number; readonly y: number; readonly rotation?: Rotation }
  | { readonly type: 'StockShop'; readonly buildingId: number; readonly good: GoodId }
  | { readonly type: 'UnstockShop'; readonly buildingId: number; readonly slot: number }
  | { readonly type: 'SellToMarket'; readonly good: GoodId; readonly quantity: number }
  | { readonly type: 'DonateItems'; readonly id: string; readonly item: ItemId; readonly quantity: number; readonly accountId?: string }
  | { readonly type: 'ConfirmDonations'; readonly ids: readonly string[] }
  | { readonly type: 'UpgradeBuilding'; readonly buildingId: number }
  | { readonly type: 'PlaySlotMachine'; readonly buildingId: number; readonly stake: number }
  | { readonly type: 'StartCasinoRound'; readonly buildingId: number; readonly game: 'blackjack' | 'blockmatch'; readonly stake: number }
  | { readonly type: 'SettleBlackjack'; readonly buildingId: number; readonly actions: readonly BlackjackAction[] }
  | { readonly type: 'SettleBlockmatch'; readonly buildingId: number; readonly stars: number }
  | { readonly type: 'AbandonCasinoRound' }
  | { readonly type: 'BuyParcel'; readonly x: number; readonly y: number }
  | { readonly type: 'BuySlot'; readonly buildingId: number }
  | { readonly type: 'SellBuilding'; readonly id: number }
  | { readonly type: 'MoveBuilding'; readonly id: number; readonly x: number; readonly y: number; readonly rotation?: Rotation }
  | { readonly type: 'TradeApply'; readonly offerId: string; readonly effect: TradeEffect; readonly lot?: readonly TradeLine[]; readonly urbs?: number; readonly peer?: string }
  | { readonly type: 'TradeConfirm'; readonly offerId: string; readonly effect: TradeEffect }
  | { readonly type: 'TradeRollback'; readonly offerId: string; readonly effect: TradeEffect }
  | { readonly type: 'ChallengeStart'; readonly id: string; readonly goal: readonly TradeLine[]; readonly deadline: number }
  | { readonly type: 'ChallengeSetAside'; readonly item: string; readonly quantity: number }
  | { readonly type: 'ChallengeComplete'; readonly id: string; readonly rewardKind: ChallengeRewardKind }
  | { readonly type: 'ChallengeClear' }
  | { readonly type: 'ClaimPuzzleReward'; readonly seed: string; readonly difficulty: PuzzleDifficulty }
  | { readonly type: 'SkipTime'; readonly hours: number }
  | { readonly type: 'SkipToCycleHour'; readonly cycleHour: number }
  | { readonly type: 'SkipTutorialStep' }
  | { readonly type: 'SkipTutorial' }
  | { readonly type: 'SkipVenueTutorial'; readonly venueType: VenueTutorialType }
  | { readonly type: 'ReplayVenueTutorial'; readonly venueType: VenueTutorialType };

export type ErrorKey =
  | 'error.notConstructionSite'
  | 'error.siteUnderConstruction'
  | 'error.replanActive'
  | 'error.replanChallenge'
  | 'error.replanNothingInZone'
  | 'error.notInReplan'
  | 'error.replanStashNotEmpty'
  | 'error.noCrossingHere'
  | 'error.unknownCommand'
  | 'error.unknownBuilding'
  | 'error.unknownFixture'
  | 'error.invalidPrice'
  | 'error.invalidArtist'
  | 'error.unknownPlayer'
  | 'error.notEnoughBudget'
  | 'error.squadFull'
  | 'error.squadTooSmall'
  | 'error.noClub'
  | 'error.invalidLineup'
  | 'error.noFixture'
  | 'error.matchNotStarted'
  | 'error.clubExists'
  | 'error.managerRequired'
  | 'error.rankTooLow'
  | 'error.nothingToRepair'
  | 'error.shelfBusy'
  | 'error.shelfFull'
  | 'error.menuFull'
  | 'error.invalidEventStart'
  | 'error.eventBusy'
  | 'error.eventCooldown'
  | 'error.eventStarted'
  | 'error.noEvent'
  | 'error.noStaffPost'
  | 'error.exitLimitReached'
  | 'error.noStaffToRelease'
  | 'error.wrongPackSize'
  | 'error.notAnExit'
  | 'error.noRestock'
  | 'error.restockerAlreadyAssigned'
  | 'error.notAssignable'
  | 'error.notUpstream'
  | 'error.fixtureLimitReached'
  | 'error.recyclingLimitReached'
  | 'error.noFocus'
  | 'error.staffAlreadyAssigned'
  | 'error.noFreeStaff'
  | 'error.noStaffAssigned'
  | 'error.noFreeRestocker'
  | 'error.noRestockerAssigned'
  | 'error.outsideOwnedParcels'
  | 'error.tilesOccupied'
  | 'error.homeExpansionBlocked'
  | 'error.casinoExpansionBlocked'
  | 'error.casinoShut'
  | 'error.invalidStake'
  | 'error.noOpenRound'
  | 'error.invalidRound'
  | 'error.needsRoad'
  | 'error.needsRoadOrBrt'
  | 'error.needsAccess'
  | 'error.buildingLimitReached'
  | 'error.noFarm'
  | 'error.fieldCapReached'
  | 'error.noFieldHere'
  | 'error.noWaterHere'
  | 'error.needsWater'
  | 'error.needsWaterBehind'
  | 'error.noTradePort'
  | 'error.exportCargoFull'
  | 'error.exportCargoEmpty'
  | 'error.exportCargoStock'
  | 'error.exportShipUnavailable'
  | 'error.bridgeNeedsWater'
  | 'error.bridgeNeedsRoad'
  | 'error.bridgeNeedsInfrastructure'
  | 'error.bridgeNeedsBrt'
  | 'error.bridgeNeedsPath'
  | 'error.bridgeLastCrossing'
  | 'error.bridgeCrossesAlong'
  | 'error.bridgeTile'
  | 'error.noBridgeHere'
  | 'error.bridgeNotMovable'
  | 'error.notOnMarinaWater'
  | 'error.marinaFull'
  | 'error.marinaInUse'
  | 'error.pirateCoveInUse'
  | 'error.showLocksCove'
  | 'error.noPirateShip'
  | 'error.noSeats'
  | 'error.needsPirateCoveWater'
  | 'error.needsWaterTiles'
  | 'error.noWaterForPirateShip'
  | 'error.unknownBoat'
  | 'error.waterInUse'
  | 'error.invalidHousePlan'
  | 'error.unknownHousePlan'
  | 'error.housePlanFootprintInUse'
  | 'error.housePlanLocked'
  | 'error.housePlanLimit'
  | 'error.districtGameUnderWay'
  | 'error.noDistrictGame'
  | 'error.invalidDistrictPlacement'
  | 'error.nothingToUndo'
  | 'error.noSeeds'
  | 'error.nothingToPlant'
  | 'error.seedStockFull'
  | 'error.townHallExists'
  | 'error.architectOfficeExists'
  | 'error.taxOfficeExists'
  | 'error.serviceRequired'
  | 'error.notEnoughUrbs'
  | 'error.lastAccessOfBuilding'
  | 'error.noRoadHere'
  | 'error.noWalkwayHere'
  | 'error.accessNeedsPath'
  | 'error.invalidCrossing'
  | 'error.maxRoadTier'
  | 'error.networkIntact'
  | 'error.cannotProduce'
  | 'error.notTransitStop'
  | 'error.queueFull'
  | 'error.nothingToRush'
  | 'error.nothingToCollect'
  | 'error.noStorehouse'
  | 'error.storageFull'
  | 'error.storageInUse'
  | 'error.missingMaterials'
  | 'error.maxSlots'
  | 'error.notAShop'
  | 'error.notSoldHere'
  | 'error.missingGoods'
  | 'error.marketLocked'
  | 'error.invalidQuantity'
  | 'error.outsideMap'
  | 'error.parcelOwned'
  | 'error.parcelNotAdjacent'
  | 'error.notEnoughPower'
  | 'error.notEnoughWater'
  | 'error.utilityInUse'
  | 'error.itemLocked'
  | 'error.annualEventClosed'
  | 'error.tierTooLow'
  | 'error.maxTier'
  | 'error.tutorialLocked'
  | 'error.nothingToSkip'
  | 'error.invalidBusLine'
  | 'error.stopNotOnNetwork'
  | 'error.networkNotConnected'
  | 'error.alreadyEquipped'
  | 'error.alreadyThisColor'
  | 'error.unavailableColor'
  | 'error.invalidTradeLot'
  | 'error.unknownTrade'
  | 'error.invalidChallenge'
  | 'error.challengeBusy'
  | 'error.noChallenge'
  | 'error.notInChallenge'
  | 'error.challengeSurplus'
  | 'error.challengeInProgress'
  | 'error.noGrants'
  | 'error.unknownOrdinance'
  | 'error.politicsInactive'
  | 'error.ordinanceLocked'
  | 'error.ordinanceAdopted'
  | 'error.ordinanceExcluded'
  | 'error.ordinanceWaiting';

export interface CommandError {
  key: ErrorKey;
}

export type CommandOutcome = { state: GameState; events: GameEvent[] } | CommandError;

export function isError(outcome: CommandOutcome): outcome is CommandError {
  return 'key' in outcome;
}

const fail = (key: ErrorKey): CommandError => ({ key });

// A Replan edits the layout alone: what the server-side escrow needs still goes through, nothing else does.
const ALLOWED_IN_REPLAN: readonly Command['type'][] = ['Signal', 'Replan', 'CancelReplan', 'FinishReplan', 'TradeApply', 'TradeConfirm', 'TradeRollback', 'ConfirmDonations'];

export function handleCommand(state: GameState, command: Command, now: number): CommandOutcome {
  if (!tutorialAllows(state, command)) return fail('error.tutorialLocked');
  if (state.replan && !ALLOWED_IN_REPLAN.includes(command.type)) return fail('error.replanActive');
  switch (command.type) {
    case 'SetExportCargoQuantity':
    case 'ClearExportCargo':
    case 'DepartExportCargo':
      return handleTradePortCommand(state, command, now);
    case 'DeliverConstructionSupplies':
      return deliverConstructionSupplies(state, command);
    case 'AbandonConstruction':
      return abandonConstruction(state, command.buildingId);
    case 'Signal':
      return { state, events: [] };
    case 'StartReplan':
      return startReplan(state, command.area);
    case 'CancelReplan':
      return cancelReplan(state);
    case 'FinishReplan':
      return finishReplan(state);
    case 'Replan':
      return replanAction(state, command.action);
    case 'BuildTransit':
    case 'DemolishTransit':
    case 'RepairTransitNetwork':
    case 'SetTransitLine':
    case 'DeleteTransitLine':
    case 'BuyTransitVehicle':
    case 'SellTransitVehicle':
    case 'AssignTransitVehicle':
      return transitCommand(state, command);
    case 'BuildRoad':
      return buildRoad(state, command.from, command.to, command.horizontalFirst ?? true);
    case 'UpgradeRoads':
      return upgradeRoads(state, command.tiles);
    case 'BuildPedestrianWay':
      return buildPedestrianWay(state, command.from, command.to, command.horizontalFirst ?? true);
    case 'UpgradePedestrianWays':
      return upgradePedestrianWays(state, command.tiles);
    case 'DemolishPedestrianWay':
      return demolishPedestrianWays(state, [{ x: command.x, y: command.y }]);
    case 'DemolishPedestrianWayPath':
      return demolishPedestrianWays(state, roadPath(command.from, command.to, command.horizontalFirst ?? true));
    case 'BuildWalkway':
      return buildWalkway(state, command.from, command.to, command.horizontalFirst ?? true);
    case 'DemolishWalkwayPath':
      return demolishWalkways(state, roadPath(command.from, command.to, command.horizontalFirst ?? true));
    case 'BuildPedestrianAccess':
      return buildPedestrianAccess(state, { x: command.x, y: command.y }, command.rotation);
    case 'MovePedestrianAccess':
      return movePedestrianAccess(state, command.from, { x: command.x, y: command.y }, command.rotation);
    case 'DemolishPedestrianAccess':
      return demolishPedestrianAccess(state, { x: command.x, y: command.y });
    case 'PlaceCrossing':
      return placeCrossing(state, { x: command.x, y: command.y });
    case 'RemoveCrossing':
      return removeCrossing(state, { x: command.x, y: command.y });
    case 'PlaceRoundabout':
      return placeRoundabout(state, { x: command.x, y: command.y });
    case 'DemolishRoad':
      return demolishRoad(state, [{ x: command.x, y: command.y }]);
    case 'DemolishRoadPath':
      return demolishRoad(state, roadPath(command.from, command.to, command.horizontalFirst ?? true));
    case 'PlaceBuilding':
      return placeBuilding(state, command.buildingType, command.x, command.y, now, command.rotation, command.solar, command.colorVariant, command.design);
    case 'RepaintBuilding':
      return repaintBuilding(state, command.buildingId, command.colorVariant);
    case 'EquipHome':
      return equipHome(state, command.buildingId);
    case 'EquipSolarPanels':
      return equipSolarPanels(state, command.buildingId);
    case 'SetCoalEnabled':
      return setCoalEnabled(state, command.buildingId, command.enabled);
    case 'RenameStop':
      return renameStop(state, command.buildingId, command.name);
    case 'SetBusLine':
      return setBusLine(state, command.id, command.stops, command.loop);
    case 'DeleteBusLine':
      return { state: { ...state, busLines: (state.busLines ?? []).filter(line => line.id !== command.id) }, events: [] };
    case 'ProposeOrdinance':
      return proposeOrdinance(state, command.id);
    case 'ClaimGrants':
      return claimGrants(state);
    case 'RepealOrdinance':
      return repealOrdinance(state, command.id);
    case 'SetDifficulty':
      return { state: { ...state, difficulty: command.difficulty }, events: [] };
    case 'DismissEcology':
      return { state: { ...state, ecologyDismissed: true }, events: [] };
    case 'LayFields':
      return layFields(state, command.tiles);
    case 'RemoveFields':
      return removeFields(state, command.tiles);
    case 'LayWater':
      return layWater(state, command.tiles);
    case 'RemoveWater':
      return removeWater(state, command.tiles);
    case 'BuyBoat':
      return buyBoat(state, command.family, command.marinaId, { x: command.x, y: command.y });
    case 'SellBoat':
      return sellBoat(state, command.id);
    case 'PlaceBridge':
      return placeBridge(state, { x: command.x, y: command.y, length: command.length, axis: command.axis, ...(command.carrier ? { carrier: command.carrier } : {}), ...(command.side ? { side: command.side } : {}) });
    case 'RemoveBridge':
      return removeBridge(state, { x: command.x, y: command.y });
    case 'MoveBridge':
      return moveBridgeCommand(state, command);
    case 'UpgradeBoat':
      return upgradeBoat(state, command.id);
    case 'CollectCatch':
      return collectCatch(state, command.marinaId);
    case 'Plant':
      return plantFields(state, command.crop, command.tiles);
    case 'Harvest':
      return harvestFields(state, command.tiles);
    case 'BuySeeds':
      return buySeeds(state, command.crop, command.quantity);
    case 'SellSeeds':
      return sellSeeds(state, command.crop, command.quantity);
    case 'QueueProduction':
      return queueProduction(state, command.buildingId, command.item, now);
    case 'RushProduction':
      return rushProduction(state, command.buildingId, now);
    case 'Collect':
      return collect(state, command.buildingId);
    case 'CollectMany':
      return collectMany(state, command.buildingIds);
    case 'MoveFixture':
      return moveFixture(state, command.buildingId, command.fixtureId, command.x, command.y, command.rotation);
    case 'HireStaff':
      return hireStaff(state, command.buildingId, command.role);
    case 'ReleaseStaff':
      return releaseStaff(state, command.buildingId, command.role);
    case 'CancelShow':
      return cancelShow(state, command.buildingId);
    case 'ScheduleShow':
      return scheduleShow(state, command.buildingId, command.startsInHours, command.artistId);
    case 'FoundClub':
      return foundClub(state, command.buildingId);
    case 'SetLineup':
      return setClubLineup(state, command.buildingId, { formation: command.formation, starters: [...command.starters], tactic: command.tactic });
    case 'PlayMatch':
      return recordMatchDecisions(state, command.buildingId, command.decisions);
    case 'SignPlayer':
      return signClubPlayer(state, command.buildingId, command.playerId);
    case 'ReleasePlayer':
      return releaseClubPlayer(state, command.buildingId, command.playerId);
    case 'SetTicket':
      return setTicket(state, command.buildingId, command.level);
    case 'SetVenuePrice':
      return setVenuePrice(state, command.buildingId, command.price);
    case 'ScheduleEvent':
      return scheduleEvent(state, command.buildingId, command.startsInHours);
    case 'CancelEvent':
      return cancelEvent(state, command.buildingId);
    case 'StockShelf':
      return stockShelf(state, command.buildingId, command.fixtureId, command.good);
    case 'UnstockShelf':
      return unstockShelf(state, command.buildingId, command.fixtureId);
    case 'SetShelfGood':
      return setShelfGood(state, command.buildingId, command.fixtureId, command.good);
    case 'SetMenu':
      return setMenu(state, command.buildingId, command.menu);
    case 'RepairFixture':
      return repairFixture(state, command.buildingId, command.fixtureId);
    case 'RemoveFixture':
      return removeFixture(state, command.buildingId, command.fixtureId);
    case 'PlaceInteriorFixture':
      return placeInteriorFixture(state, command.buildingId, command.fixture, command.x, command.y, command.rotation ?? 0);
    case 'MoveInteriorFixture':
      return moveInteriorFixture(state, command.buildingId, command.fixtureId, command.x, command.y, command.rotation);
    case 'RemoveInteriorFixture':
      return removeInteriorFixture(state, command.buildingId, command.fixtureId);
    case 'RepairInteriorFixture':
      return repairInteriorFixture(state, command.buildingId, command.fixtureId);
    case 'RepairAllInteriorFixtures':
      return repairAllInteriorFixtures(state, command.buildingId);
    case 'SetInteriorParquet':
      return setInteriorParquet(state, command.buildingId, command.parquet);
    case 'SaveHousePlan':
      return saveHousePlan(state, command.name, command.plan);
    case 'DeleteHousePlan':
      return deleteHousePlan(state, command.id);
    case 'StartDistrictGame':
      return startDistrictGame(state, command.buildingId);
    case 'PlaceDistrictHex':
      return placeDistrictHex(state, command.buildingId, command.cell, command.rotation);
    case 'GiveUpDistrictGame':
      return giveUpDistrictGame(state, command.buildingId);
    case 'UndoDistrictHex':
      return undoDistrictHex(state, command.buildingId);
    case 'SetInteriorBreaker':
      return setInteriorBreaker(state, command.buildingId, command.off);
    case 'HireInteriorTechnician':
      return hireInteriorTechnician(state, command.buildingId);
    case 'ReleaseInteriorTechnician':
      return releaseInteriorTechnician(state, command.buildingId);
    case 'HireInteriorStaff':
      return hireInteriorStaff(state, command.buildingId, command.role);
    case 'ReleaseInteriorStaff':
      return releaseInteriorStaff(state, command.buildingId, command.role);
    case 'SetInteriorFocus':
      return setInteriorFocus(state, command.buildingId, command.fixtureId, command.good);
    case 'AssignInteriorStaff':
      return assignInteriorStaff(state, command.buildingId, command.fixtureId);
    case 'UnassignInteriorStaff':
      return unassignInteriorStaff(state, command.buildingId, command.fixtureId);
    case 'HireInteriorRestocker':
      return hireInteriorRestocker(state, command.buildingId);
    case 'ReleaseInteriorRestocker':
      return releaseInteriorRestocker(state, command.buildingId);
    case 'SetExitRestock':
      return setExitRestock(state, command.buildingId, command.fixtureId, command.good);
    case 'AssignInteriorRestocker':
      return assignInteriorRestocker(state, command.buildingId, command.fixtureId);
    case 'UnassignInteriorRestocker':
      return unassignInteriorRestocker(state, command.buildingId, command.fixtureId);
    case 'PlaceFixture':
      return placeFixture(state, command.buildingId, command.fixture, command.x, command.y, command.rotation ?? 0);
    case 'StockShop':
      return stockShop(state, command.buildingId, command.good, now);
    case 'UnstockShop':
      return unstockShop(state, command.buildingId, command.slot);
    case 'SellToMarket':
      return sellToMarket(state, command.good, command.quantity, now);
    case 'DonateItems':
      return donateItems(state, command);
    case 'ConfirmDonations':
      return { state: { ...state, donations: (state.donations ?? []).filter(donation => !command.ids.includes(donation.id)) }, events: [] };
    case 'UpgradeBuilding':
      return upgradeBuilding(state, command.buildingId);
    case 'PlaySlotMachine':
      return playSlotMachine(state, command.buildingId, command.stake);
    case 'StartCasinoRound':
      return startCasinoRound(state, command.buildingId, command.game, command.stake);
    case 'SettleBlackjack':
      return settleBlackjack(state, command.buildingId, command.actions);
    case 'SettleBlockmatch':
      return settleBlockmatch(state, command.buildingId, command.stars);
    case 'AbandonCasinoRound':
      return abandonCasinoRound(state);
    case 'BuyParcel':
      return buyParcel(state, { x: command.x, y: command.y });
    case 'BuySlot':
      return buySlot(state, command.buildingId);
    case 'SellBuilding':
      return sellBuilding(state, command.id);
    case 'MoveBuilding':
      return moveBuilding(state, command.id, command.x, command.y, command.rotation, now);
    case 'TradeApply':
      return tradeOutcome(applyTradeEffect(state, command, now));
    case 'TradeConfirm':
      return tradeOutcome(confirmTradeEffect(state, command.offerId, command.effect));
    case 'TradeRollback':
      return tradeOutcome(rollbackTradeEffect(state, command.offerId, command.effect));
    case 'ChallengeStart':
      return challengeOutcome(startChallenge(state, command));
    case 'ChallengeSetAside':
      return challengeOutcome(setAsideForChallenge(state, command.item, command.quantity));
    case 'ChallengeComplete':
      return challengeOutcome(completeChallenge(state, command.id, command.rewardKind, now));
    case 'ChallengeClear':
      return { state: clearChallenge(state), events: [] };
    case 'ClaimPuzzleReward':
      return { state: claimPuzzleReward(state, command.seed, command.difficulty), events: [] };
    case 'SkipTime':
      return skipTime(state, command.hours, now);
    case 'SkipToCycleHour':
      return skipToCycleHour(state, command.cycleHour, now);
    case 'SkipTutorialStep':
      return skipTutorialStep(state, now);
    case 'SkipTutorial':
      return skipTutorial(state);
    case 'SkipVenueTutorial':
      return { state: skipVenueTutorial(state, command.venueType), events: [] };
    case 'ReplayVenueTutorial':
      return { state: replayVenueTutorial(state, command.venueType), events: [] };
    default:
      return fail('error.unknownCommand');
  }
}

function skipTime(state: GameState, hours: number, now: number): CommandOutcome {
  if (state.challenge) return fail('error.challengeInProgress');
  if (!Number.isFinite(hours) || hours <= 0 || hours * HOUR_MS > Number.MAX_SAFE_INTEGER) return fail('error.invalidQuantity');
  return skipMs(state, hours * HOUR_MS, now);
}

function skipToCycleHour(state: GameState, cycleHour: number, now: number): CommandOutcome {
  if (state.challenge) return fail('error.challengeInProgress');
  if (!Number.isInteger(cycleHour) || cycleHour < 0 || cycleHour >= DAY_CYCLE.cycleHours) return fail('error.invalidQuantity');
  return skipMs(state, msUntilCycleHour(state, now, cycleHour), now);
}

function skipTutorialStep(state: GameState, now: number): CommandOutcome {
  if (state.challenge) return fail('error.challengeInProgress');
  const skippedMs = tutorialSkipMs(state, now);
  if (skippedMs === null) return fail('error.nothingToSkip');
  return skipMs(state, skippedMs, now);
}

function skipTutorial(state: GameState): CommandOutcome {
  if (state.tutorial === null) return { state, events: [] };
  const untouched = state.buildings.length === 0 && state.roads.length === 0;
  return { state: untouched ? withStartingCity(state) : { ...state, tutorial: null }, events: [] };
}

function skipMs(state: GameState, skippedMs: number, now: number): CommandOutcome {
  const earlier = { ...shiftRunningTimers(state, -skippedMs), lastSeen: state.lastSeen - skippedMs, ...(state.adaptationUntil === undefined ? {} : { adaptationUntil: state.adaptationUntil - skippedMs }), timeOffset: (state.timeOffset ?? 0) + skippedMs };
  return advance(earlier, now);
}

function buildRoad(state: GameState, from: Coord, to: Coord, horizontalFirst: boolean): CommandOutcome {
  const path = roadPath(from, to, horizontalFirst);
  if (!path.every((tile) => isInsideOwnedParcels(state, tile))) return fail('error.outsideOwnedParcels');
  const blocked = occupiedTiles(state);
  const missing = missingRoadTiles(state, path);
  const dedicated = new Set([...(state.brtRoads ?? []), ...(state.rails ?? [])].map(tileKey));
  const underSpan = spanKeys(state);
  if (missing.some((tile) => blocked.has(tileKey(tile)) && !dedicated.has(tileKey(tile)) && !underSpan.has(tileKey(tile)))) return fail('error.tilesOccupied');
  const cost = roadBuildCost(state, path);
  if (state.urbs < cost) return fail('error.notEnoughUrbs');
  const proposed = { ...state, roads: [...state.roads, ...missing.map(tile => ({ ...tile, kind: 'road' as const }))] };
  if (!validNetworkCrossings(proposed)) return fail('error.invalidCrossing');
  const clearance = bridgeClearanceFailure(proposed);
  if (clearance) return fail(clearance);
  return {
    state: { ...state, urbs: state.urbs - cost, roads: [...state.roads, ...missing.map((tile) => ({ ...tile, kind: 'road' as const }))] },
    events: [{ type: 'RoadBuilt', tiles: missing.length }],
  };
}

function upgradeRoads(state: GameState, tiles: readonly Coord[]): CommandOutcome {
  const targets = new Set(tiles.map(tileKey));
  const bridges = roadBridgesAt(state, targets);
  const onBridge = bridgeRoadKeys(state);
  const roads = state.roads.filter((road) => targets.has(tileKey(road)) && !onBridge.has(tileKey(road)));
  if (roads.length === 0 && bridges.length === 0) return fail('error.noRoadHere');
  const upgradable = roads.filter((road) => roadTierUpgradeCost(road.tier ?? 1) !== null);
  const upgradableBridges = bridges.filter((bridge) => roadTierUpgradeCost(bridge.tier ?? 1) !== null);
  if (upgradable.length === 0 && upgradableBridges.length === 0) return fail('error.maxRoadTier');
  const total = upgradable.reduce((sum, road) => sum + (roadTierUpgradeCost(road.tier ?? 1) ?? 0), 0) + upgradableBridges.reduce((sum, bridge) => sum + bridgeUpgradeCost(bridge), 0);
  if (state.urbs < total) return fail('error.notEnoughUrbs');
  const upgraded = upgradedBridges(state, upgradableBridges);
  return {
    state: {
      ...state,
      urbs: state.urbs - total,
      roads: state.roads.map((road) => (upgradable.includes(road) ? { ...road, tier: (road.tier ?? 1) + 1 } : upgraded.ramps.get(tileKey(road)) ?? road)),
      bridges: bridgesOf(state).map((bridge) => upgraded.bridges.get(bridge) ?? bridge),
    },
    events: [],
  };
}

function buildPedestrianWay(state: GameState, from: Coord, to: Coord, horizontalFirst: boolean): CommandOutcome {
  const path = roadPath(from, to, horizontalFirst);
  if (!path.every((tile) => isInsideOwnedParcels(state, tile))) return fail('error.outsideOwnedParcels');
  const blocked = occupiedTiles(state);
  const existing = new Set((state.pedestrianWays ?? []).map(tileKey));
  const missing = path.filter((tile) => !existing.has(tileKey(tile)));
  if (missing.some((tile) => blocked.has(tileKey(tile)))) return fail('error.tilesOccupied');
  const cost = pedestrianWayBuildCost(state, path);
  if (state.urbs < cost) return fail('error.notEnoughUrbs');
  return {
    state: {
      ...state,
      urbs: state.urbs - cost,
      pedestrianWays: [...(state.pedestrianWays ?? []), ...missing],
    },
    events: [],
  };
}

function upgradePedestrianWays(state: GameState, tiles: readonly Coord[]): CommandOutcome {
  const targets = new Set(tiles.map(tileKey));
  const ways = (state.pedestrianWays ?? []).filter((tile) => targets.has(tileKey(tile)));
  if (ways.length === 0) return fail('error.noRoadHere');
  const upgradable = ways.filter((tile) => roadTierUpgradeCost(tile.tier ?? 1) !== null);
  if (upgradable.length === 0) return fail('error.maxRoadTier');
  const total = upgradable.reduce((sum, tile) => sum + Math.round((roadTierUpgradeCost(tile.tier ?? 1) ?? 0) * PEDESTRIAN_WAY_COST_FACTOR), 0);
  if (state.urbs < total) return fail('error.notEnoughUrbs');
  const upgraded = new Set(upgradable.map(tileKey));
  return {
    state: {
      ...state,
      urbs: state.urbs - total,
      pedestrianWays: (state.pedestrianWays ?? []).map((tile) => upgraded.has(tileKey(tile)) ? { ...tile, tier: (tile.tier ?? 1) + 1 } : tile),
    },
    events: [],
  };
}

function demolishPedestrianWays(state: GameState, tiles: Coord[]): CommandOutcome {
  const targets = new Set(tiles.map(tileKey));
  const removed = (state.pedestrianWays ?? []).filter((tile) => targets.has(tileKey(tile)));
  if (removed.length === 0) return fail('error.noRoadHere');
  return {
    state: { ...state, pedestrianWays: (state.pedestrianWays ?? []).filter((tile) => !targets.has(tileKey(tile))) },
    events: [],
  };
}

function placeBrtCrossing(state: GameState, brtTile: TransitTile): CommandOutcome {
  const isStraight = brtTile.exits.length === 2 && ((brtTile.exits.includes('E') && brtTile.exits.includes('W')) || (brtTile.exits.includes('N') && brtTile.exits.includes('S')));
  if (brtTile.kind === 'crossing' || !isStraight) return fail('error.invalidCrossing');
  if (state.urbs < GAME_CONFIG.crossingCost) return fail('error.notEnoughUrbs');
  return {
    state: {
      ...state,
      urbs: state.urbs - GAME_CONFIG.crossingCost,
      brtRoads: (state.brtRoads ?? []).map((candidate) => (candidate === brtTile ? { ...candidate, kind: 'crossing' as const } : candidate)),
    },
    events: [],
  };
}

function removeCrossing(state: GameState, tile: Coord): CommandOutcome {
  const isTile = (candidate: Coord) => candidate.x === tile.x && candidate.y === tile.y;
  const road = state.roads.find((candidate) => isTile(candidate) && candidate.kind === 'crossing');
  if (road) return { state: { ...state, roads: state.roads.map((candidate) => (candidate === road ? { ...candidate, kind: 'road' as const } : candidate)) }, events: [] };
  const brtTile = (state.brtRoads ?? []).find((candidate) => isTile(candidate) && candidate.kind === 'crossing');
  if (!brtTile) return fail('error.noCrossingHere');
  return { state: { ...state, brtRoads: (state.brtRoads ?? []).map((candidate) => (candidate === brtTile ? { x: candidate.x, y: candidate.y, exits: candidate.exits } : candidate)) }, events: [] };
}

function placeCrossing(state: GameState, tile: Coord): CommandOutcome {
  const road = state.roads.find((candidate) => candidate.x === tile.x && candidate.y === tile.y);
  if (!road) {
    const brtTile = (state.brtRoads ?? []).find((candidate) => candidate.x === tile.x && candidate.y === tile.y);
    return brtTile ? placeBrtCrossing(state, brtTile) : fail('error.noRoadHere');
  }
  const exits = roadExits(state, tile);
  const isStraight = exits.length === 2 && ((exits.includes('E') && exits.includes('W')) || (exits.includes('N') && exits.includes('S')));
  if (road.kind === 'crossing' || !isStraight) return fail('error.invalidCrossing');
  if (state.urbs < GAME_CONFIG.crossingCost) return fail('error.notEnoughUrbs');
  return {
    state: {
      ...state,
      urbs: state.urbs - GAME_CONFIG.crossingCost,
      roads: state.roads.map((candidate) => (candidate === road ? { ...candidate, kind: 'crossing' as const } : candidate)),
    },
    events: [],
  };
}

function placeRoundabout(state: GameState, center: Coord): CommandOutcome {
  const tiles = roundaboutTiles(center);
  if (!tiles.every((tile) => isInsideOwnedParcels(state, tile))) return fail('error.outsideOwnedParcels');
  const occupied = occupiedTiles(state);
  if (tiles.some((tile) => occupied.has(tileKey(tile)))) return fail('error.tilesOccupied');
  if (state.urbs < GAME_CONFIG.roundaboutCost) return fail('error.notEnoughUrbs');
  return {
    state: { ...state, urbs: state.urbs - GAME_CONFIG.roundaboutCost, roundabouts: [...state.roundabouts, center] },
    events: [],
  };
}

function demolishRoad(state: GameState, tiles: Coord[]): CommandOutcome {
  const isTarget = (candidate: Coord) => tiles.some((tile) => tile.x === candidate.x && tile.y === candidate.y);
  const roundabouts = state.roundabouts.filter((center) => roundaboutTiles(center).some(isTarget));
  const onBridge = bridgeRoadKeys(state);
  const targeted = state.roads.filter(isTarget);
  const roads = targeted.filter((road) => !onBridge.has(tileKey(road)));
  if (roads.length === 0 && roundabouts.length === 0) return fail(targeted.length > 0 ? 'error.bridgeTile' : 'error.noRoadHere');
  const next: GameState = {
    ...state,
    roads: state.roads.filter((candidate) => !roads.includes(candidate)),
    roundabouts: state.roundabouts.filter((center) => !roundabouts.includes(center)),
  };
  if (strandsBuilding(state, next)) return fail('error.lastAccessOfBuilding');
  if (bridgeLosesCrossing(next)) return fail('error.bridgeLastCrossing');
  return { state: next, events: [] };
}

function moveBridgeCommand(state: GameState, command: Extract<Command, { type: 'MoveBridge' }>): CommandOutcome {
  const outcome = moveBridge(state, command.from, { x: command.x, y: command.y, axis: command.axis, side: command.side });
  if (!('state' in outcome)) return outcome;
  return strandsBuilding(state, outcome.state) ? fail('error.lastAccessOfBuilding') : outcome;
}

function removeBridge(state: GameState, tile: Coord): CommandOutcome {
  const bridge = bridgeAt(state, tile);
  if (!bridge) return fail('error.noBridgeHere');
  const next = withoutBridge(state, bridge);
  if (strandsBuilding(state, next)) return fail('error.lastAccessOfBuilding');
  return { state: { ...next, urbs: next.urbs + refundOf(bridge) }, events: [] };
}

function strandsBuilding(before: GameState, after: GameState): boolean {
  const hasAccess = (state: GameState, building: Building) => frontHasAccess(state, building.type, building.x, building.y, building.rotation, building.tier);
  return before.buildings.some(
    (building) => !['busStop', 'brtStation', 'railStation', 'metroStation'].includes(building.type) && BUILDING_SPECS[building.type].requiresRoad && hasAccess(before, building) && !hasAccess(after, building),
  );
}

// Scenery laid or grown over a Boat pushes it to a free tile of its water.
function withScenerySettled(type: BuildingType, state: GameState): GameState {
  return isSeaSceneryType(type) ? withBoatsMovedOffScenery(state) : state;
}

// A house plan is built as the Home type of its size; the plan prices it.
function placeBuilding(state: GameState, type: BuildingType, x: number, y: number, now: number, requestedRotation?: Rotation, solar = false, colorVariant?: ColorVariant, design?: HouseDesign): CommandOutcome {
  if (isHousePlanType(type) !== (design !== undefined) || (design && !isDesignOfType(type, design))) return fail('error.invalidHousePlan');
  if (design && !isPlanUnlockedAt(design.plan, architectTierOf(state))) return fail('error.housePlanLocked');
  if (design?.planId !== undefined && !state.housePlans?.some((saved) => saved.id === design.planId)) return fail('error.unknownHousePlan');
  if ((isRetired(type) && !design) || citizenCount(state) < (ECOLOGY_UNLOCKS[type] ?? 0) || (solar && citizenCount(state) < solarPanelsUnlockCitizens(type))) return fail('error.itemLocked');
  if (!isBuildableAt(type, now)) return fail('error.annualEventClosed');
  if (solar && !isHomeType(type)) return fail('error.cannotProduce');
  const extraCost = solar ? solarInstallCostOf(type) : 0;
  const rotation = requestedRotation ?? autoRotation(state, type, x, y);
  const issue = placementIssue(state, type, x, y, rotation);
  if (issue) return fail(issue);
  const cost = design ? designCostOf(design) : nextCopyCost(state, type);
  if (state.urbs < cost + extraCost) return fail('error.notEnoughUrbs');
  const created = { ...createBuilding(state.nextId, type, x, y, rotation), ...(design ? { design: structuredClone(design) } : {}), ...(isStandsType(type) ? { coveId: coveForStands(state, type, x, y, rotation)!.id } : {}) };
  const orchardQueue = newOrchardQueue(type, state.lastSeen);
  const site = constructionPhasesOf(type) ? { construction: { phase: 0, delivered: {} }, slotCount: 0, stacks: [] } : {};
  const building = { ...created, ...site, ...(orchardQueue ? { queue: orchardQueue } : {}), ...(solar ? { solar: true } : {}), ...(isHomeType(type) && colorVariant ? { colorVariant } : {}), ...(type === 'battery' ? { storedEnergy: 0 } : {}) };
  const utilityIssue = isHomeType(type) ? utilityIssueFor(state, tierDemand(homeLevelOf(building))) : isFacilityType(type) ? utilityIssueFor(state, { power: 0, water: FACILITIES[type].water }) : null;
  if (utilityIssue) return fail(utilityIssue);
  return {
    state: withScenerySettled(type, { ...state, urbs: state.urbs - cost - extraCost, nextId: state.nextId + 1, buildings: [...state.buildings, building] }),
    events: building.construction ? [] : [{ type: 'BuildingPlaced', id: building.id }],
  };
}

function deliverConstructionSupplies(state: GameState, command: Extract<Command, { type: 'DeliverConstructionSupplies' }>): CommandOutcome {
  const { buildingId, item, quantity, phase } = command;
  const building = state.buildings.find(candidate => candidate.id === buildingId);
  const site = building?.construction;
  if (!building || !site || site.phase !== phase) return fail('error.notConstructionSite');
  const phases = constructionPhasesOf(building.type)!;
  const active = phases[phase]!;
  const delivered = site.delivered[item] ?? 0;
  const kind = stockKindOf(item);
  if (!kind || !Object.hasOwn(active.supplies, item) || !Number.isSafeInteger(quantity) || quantity <= 0 || delivered + quantity > active.supplies[item]!) return fail('error.invalidQuantity');
  const available = constructionStockOf(state.storage, item);
  if (quantity > available) return fail(kind === 'goods' ? 'error.missingGoods' : 'error.missingMaterials');

  const nextDelivery = { ...site.delivered, [item]: delivered + quantity };
  const phaseComplete = phaseSupplies(active.supplies).every(([supply, required]) => (nextDelivery[supply] ?? 0) >= required);
  const opened = phaseComplete && phase + 1 === phases.length;
  let next: Building = { ...building, construction: { phase, delivered: nextDelivery } };
  if (opened) next = createBuilding(building.id, building.type, building.x, building.y, building.rotation);
  else if (phaseComplete) next.construction = { phase: phase + 1, delivered: {} };
  return {
    state: {
      ...state,
      storage: { ...state.storage, [kind]: { ...state.storage[kind], [item]: available - quantity } },
      buildings: state.buildings.map(candidate => candidate === building ? next : candidate),
    },
    events: opened ? [{ type: 'BuildingPlaced', id: building.id }] : [],
  };
}

function abandonConstruction(state: GameState, id: number): CommandOutcome {
  const site = state.buildings.find(building => building.id === id && building.construction);
  if (!site) return fail('error.notConstructionSite');
  return { state: { ...state, buildings: state.buildings.filter(building => building !== site) }, events: [] };
}

function setCoalEnabled(state: GameState, id: number, enabled: boolean): CommandOutcome {
  const building = state.buildings.find(b => b.id === id);
  if (!building) return fail('error.unknownBuilding');
  if (building.type !== 'coalPlant') return fail('error.cannotProduce');
  return { state: { ...state, buildings: state.buildings.map(b => b === building ? { ...b, coalEnabled: enabled } : b) }, events: [] };
}

function renameStop(state: GameState, id: number, rawName: string): CommandOutcome {
  const building = state.buildings.find(b => b.id === id);
  if (!building) return fail('error.unknownBuilding');
  if (!isTransitStopType(building.type)) return fail('error.notTransitStop');
  const name = rawName.trim().slice(0, STOP_NAME_MAX_LENGTH);
  const renamed = { ...building };
  if (name) renamed.name = name;
  else delete renamed.name;
  return { state: { ...state, buildings: state.buildings.map(b => b === building ? renamed : b) }, events: [] };
}

function sellBuilding(state: GameState, id: number): CommandOutcome {
  const building = state.buildings.find((candidate) => candidate.id === id);
  if (!building) return fail('error.unknownBuilding');
  if (building.construction) return fail('error.siteUnderConstruction');
  if ((isStorageType(building.type) || isProductionType(building.type)) && !canRemoveStorage(state, building.id)) return fail('error.storageInUse');
  if ((building.type === 'powerPlant' || building.type === 'waterTower') && !canLoseUtility(state, building)) return fail('error.utilityInUse');
  if (building.type === 'marina' && boatsOfMarina(state, building.id).length > 0) return fail('error.marinaInUse');
  if (isPirateCoveInUse(state, building)) return fail('error.pirateCoveInUse');
  if (isStandsType(building.type) && isCoveLocked(state, building.coveId ?? 0)) return fail('error.showLocksCove');
  const refund = Math.floor((building.design ? designCostOf(building.design) : placementCost(building.type)) * GAME_CONFIG.sellRefundRatio);
  return {
    state: withoutBrokenLines({ ...state, urbs: state.urbs + refund, buildings: state.buildings.filter((candidate) => candidate !== building) }, id, true),
    events: [{ type: 'BuildingSold', id }],
  };
}

function withoutDanglingExits(tiles: TransitTile[]): TransitTile[] {
  const keys = new Set(tiles.map(tileKey));
  return tiles.map(tile => {
    const exits = tile.exits.filter(d => keys.has(tileKey(neighbour(tile, d))));
    return exits.length === tile.exits.length ? tile : { ...tile, exits };
  });
}

function withoutBrokenLines(state: GameState, stopId: number, removed: boolean): GameState {
  const broken = (line: BusLine) => line.stops.includes(stopId) && (removed || !routeForLine(state, line));
  const dropped = new Set([...(state.busLines ?? []), ...(state.transitLines ?? [])].filter(broken).map(line => line.id));
  if (dropped.size === 0) return state;
  return {
    ...state,
    busLines: (state.busLines ?? []).filter(line => !dropped.has(line.id)),
    transitLines: (state.transitLines ?? []).filter(line => !dropped.has(line.id)),
    transitFleet: (state.transitFleet ?? []).map(vehicle => vehicle.lineId !== undefined && dropped.has(vehicle.lineId) ? { ...vehicle, lineId: undefined } : vehicle),
  };
}

function moveBuilding(state: GameState, id: number, x: number, y: number, requestedRotation: Rotation | undefined, now: number): CommandOutcome {
  const building = state.buildings.find((candidate) => candidate.id === id);
  if (!building) return fail('error.unknownBuilding');
  if (building.construction) return fail('error.siteUnderConstruction');
  if (building.type === 'marina' && boatsOfMarina(state, building.id).length > 0) return fail('error.marinaInUse');
  if (isPirateCoveInUse(state, building)) return fail('error.pirateCoveInUse');
  const without: GameState = { ...state, buildings: state.buildings.filter((candidate) => candidate !== building) };
  const rotation = requestedRotation ?? autoRotation(without, building.type, x, y, building.tier);
  const issue = placementIssue(without, building.type, x, y, rotation, { isMove: true, tier: building.tier });
  if (issue) return fail(issue);
  if (isStandsType(building.type) && !standsCanStayAt(without, building.coveId ?? 0, { type: building.type, x, y, rotation })) return fail('error.needsPirateCoveWater');
  return {
    state: withScenerySettled(building.type, withoutBrokenLines({ ...state, buildings: state.buildings.map((candidate) => (candidate === building ? restartRunningProduction({ ...building, x, y, rotation }, now) : candidate)) }, id, false)),
    events: [{ type: 'BuildingMoved', id }],
  };
}

function queueProduction(state: GameState, buildingId: number, item: string, now: number): CommandOutcome {
  const building = state.buildings.find((candidate) => candidate.id === buildingId);
  if (!building) return fail('error.unknownBuilding');
  return queueItem(state, building, item, now);
}

function rushProduction(state: GameState, buildingId: number, now: number): CommandOutcome {
  const building = state.buildings.find((candidate) => candidate.id === buildingId);
  if (!building) return fail('error.unknownBuilding');
  const running = runningEntry(building);
  if (!running) return fail('error.nothingToRush');
  const price = rushPrice(running, now);
  if (state.urbs < price) return fail('error.notEnoughUrbs');
  return {
    state: {
      ...state,
      urbs: state.urbs - price,
      buildings: state.buildings.map((candidate) => (candidate === building ? rushRunningProduction(building, now) : candidate)),
    },
    events: [{ type: 'ProductionCompleted', buildingId, item: running.item, at: now }],
  };
}

function collectMany(state: GameState, buildingIds: readonly number[]): CommandOutcome {
  let current = state;
  const events: GameEvent[] = [];
  for (const buildingId of buildingIds) {
    const outcome = collect(current, buildingId);
    if (isError(outcome)) continue;
    current = outcome.state;
    events.push(...outcome.events);
  }
  return current === state ? fail('error.nothingToCollect') : { state: current, events };
}

function collect(state: GameState, buildingId: number): CommandOutcome {
  const building = state.buildings.find((candidate) => candidate.id === buildingId);
  if (!building) return fail('error.unknownBuilding');
  if (building.construction) return fail('error.siteUnderConstruction');
  if (isShopType(building.type)) return collectShopEarnings(state, building);
  if (hasCounter(building.type)) return collectCounter(state, building);
  if (isHomeType(building.type)) return collectTax(state, building);
  if (isOfficeType(building.type)) return collectOfficeEarnings(state, building);
  if (isVenue(building)) return collectTakings(state, building);
  if (sellsTickets(building)) return collectAttractionTakings(state, building);
  return collectProduction(state, building);
}

function collectProduction(state: GameState, building: Building): CommandOutcome {
  const buildingId = building.id;
  if (!building.queue.some((entry) => entry.done)) return fail('error.nothingToCollect');
  if (!hasStorage(state)) return fail('error.noStorehouse');

  const capacity = storageCapacity(state);
  const used = storageUsed(state.storage);
  const materials = { ...state.storage.materials };
  const goods = { ...state.storage.goods };
  const remaining: QueueEntry[] = [];
  let collected = 0;
  for (const entry of building.queue) {
    const compartment = compartmentOf(entry.item);
    if (!entry.done || used[compartment] + entry.quantity > capacity[compartment]) {
      remaining.push(entry);
      continue;
    }
    if (isMaterial(entry.item)) materials[entry.item] = (materials[entry.item] ?? 0) + entry.quantity;
    else goods[entry.item] = (goods[entry.item] ?? 0) + entry.quantity;
    used[compartment] += entry.quantity;
    collected += 1;
  }
  if (collected === 0) return fail('error.storageFull');
  const events: GameEvent[] = [{ type: 'ItemsCollected', buildingId }];
  if (remaining.some((entry) => entry.done)) events.push({ type: 'StorageFull', buildingId });
  return {
    state: {
      ...state,
      storage: { materials, goods },
      marketUnlocked: state.marketUnlocked || Object.values(goods).some((amount) => (amount ?? 0) > 0),
      buildings: state.buildings.map((candidate) => {
        if (candidate !== building) return candidate;
        const orchardQueue = newOrchardQueue(building.type, state.lastSeen);
        return { ...building, queue: orchardQueue && collected > 0 ? orchardQueue : remaining };
      }),
    },
    events,
  };
}

function maxSlotsOf(building: Building): number {
  return isShopType(building.type) ? shopTierOf(building).maxSlots : productionTierOf(building).maxSlots;
}

function buySlot(state: GameState, buildingId: number): CommandOutcome {
  const building = state.buildings.find((candidate) => candidate.id === buildingId);
  if (!building) return fail('error.unknownBuilding');
  if (building.construction) return fail('error.siteUnderConstruction');
  if (BUILDING_SPECS[building.type].initialSlots === 0) return fail('error.cannotProduce');
  if (building.slotCount >= maxSlotsOf(building)) return fail('error.maxSlots');
  const price = isShopType(building.type) ? slotPriceOf(building, building.slotCount + 1) : (SLOT_PRICES[building.slotCount + 1] ?? 0);
  if (state.urbs < price) return fail('error.notEnoughUrbs');
  return {
    state: {
      ...state,
      urbs: state.urbs - price,
      buildings: state.buildings.map((candidate) => (candidate === building ? { ...building, slotCount: building.slotCount + 1, stacks: isShopType(building.type) ? [...building.stacks, emptyStack()] : building.stacks } : candidate)),
    },
    events: [],
  };
}

// A counter pays out its sales first, then the finished production is collected as usual; a full storage never blocks the sales.
function collectCounter(state: GameState, building: Building): CommandOutcome {
  const paid = building.stacks.some((stack) => stack.earned > 0) ? collectShopEarnings(state, building) : null;
  const afterSales = paid && 'state' in paid ? paid.state : state;
  const refreshed = afterSales.buildings.find((candidate) => candidate.id === building.id)!;
  const produced = refreshed.queue.some((entry) => entry.done) ? collectProduction(afterSales, refreshed) : null;
  if (produced && 'state' in produced) return paid && 'state' in paid ? { ...produced, events: [...paid.events, ...produced.events] } : produced;
  return paid ?? produced ?? fail('error.nothingToCollect');
}

// Sold-out stacks leave the counter and the stacks still selling move up.
function withoutSoldOut(stacks: readonly ShopStack[]): ShopStack[] {
  const remaining = stacks.filter((stack) => stack.stock > 0).map((stack) => ({ ...stack, earned: 0 }));
  return [...remaining, ...Array.from({ length: stacks.length - remaining.length }, emptyStack)];
}

function collectShopEarnings(state: GameState, building: Building): CommandOutcome {
  const earned = building.stacks.reduce((total, stack) => total + stack.earned, 0);
  if (earned === 0) return fail('error.nothingToCollect');
  return {
    state: {
      ...state,
      urbs: state.urbs + earned,
      buildings: state.buildings.map((candidate) =>
        candidate === building ? { ...building, stacks: withoutSoldOut(building.stacks) } : candidate,
      ),
    },
    events: [{ type: 'ItemsCollected', buildingId: building.id }],
  };
}

function stockShop(state: GameState, buildingId: number, good: GoodId, now: number): CommandOutcome {
  const building = state.buildings.find((candidate) => candidate.id === buildingId);
  if (!building) return fail('error.unknownBuilding');
  if (building.construction) return fail('error.siteUnderConstruction');
  if (!sellsGoods(building.type) || !Object.hasOwn(GOODS, good)) return fail('error.notAShop');
  if (!canSell(building, good)) return fail('error.notSoldHere');
  const current = stacksOf(building);
  const slotIndex = current.findIndex((stack) => stack.stock === 0);
  if (slotIndex === -1) return fail('error.queueFull');
  const available = state.storage.goods[good] ?? 0;
  if (available < SHOP.stackSize) return fail('error.missingGoods');
  const alreadySelling = current.some((stack) => stack.stock > 0);
  const nextSaleAt = alreadySelling && !sellsInParallel(building.type) ? null : now + saleIntervalOf(building, good);
  const stacks = current.map((stack, index) =>
    index === slotIndex ? { ...stack, good, stock: SHOP.stackSize, nextSaleAt } : stack,
  );
  return {
    state: {
      ...state,
      storage: { ...state.storage, goods: { ...state.storage.goods, [good]: available - SHOP.stackSize } },
      buildings: state.buildings.map((candidate) => (candidate === building ? { ...building, stacks } : candidate)),
    },
    events: [],
  };
}

// The unsold units go back to the Storehouse; what the stack already earned stays to collect.
function unstockShop(state: GameState, buildingId: number, slot: number): CommandOutcome {
  const building = state.buildings.find((candidate) => candidate.id === buildingId);
  if (!building) return fail('error.unknownBuilding');
  if (building.construction) return fail('error.siteUnderConstruction');
  if (!sellsGoods(building.type)) return fail('error.notAShop');
  const stack = building.stacks[slot];
  if (!stack || stack.good === null || stack.stock === 0) return fail('error.nothingToCollect');
  const returned = { ...state.storage.goods, [stack.good]: (state.storage.goods[stack.good] ?? 0) + stack.stock };
  const emptied = stack.earned > 0 ? { ...stack, stock: 0, nextSaleAt: null } : emptyStack();
  const stacks = building.stacks.map((candidate, index) => (index === slot ? emptied : candidate));
  return {
    state: {
      ...state,
      storage: { ...state.storage, goods: returned },
      buildings: state.buildings.map((candidate) => (candidate === building ? { ...building, stacks } : candidate)),
    },
    events: [],
  };
}

function challengeOutcome(result: ChallengeResult): CommandOutcome {
  return 'error' in result ? fail(result.error) : { state: result.state, events: [] };
}

function tradeOutcome(result: TradeResult): CommandOutcome {
  return 'error' in result ? fail(result.error) : { state: result.state, events: [] };
}

function donateItems(state: GameState, command: Extract<Command, { type: 'DonateItems' }>): CommandOutcome {
  if (!state.marketUnlocked) return fail('error.marketLocked');
  const { id, item, quantity, accountId } = command;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || !Number.isSafeInteger(quantity) || quantity <= 0) return fail('error.invalidQuantity');
  if (!isGood(item) && !isMaterial(item)) return fail('error.invalidQuantity');
  if ((state.donations ?? []).some(donation => donation.id === id)) return { state, events: [] };
  const kind = isGood(item) ? 'goods' : 'materials';
  const stock = state.storage[kind] as Partial<Record<ItemId, number>>;
  const available = stock[item] ?? 0;
  if (available < quantity) return fail(kind === 'goods' ? 'error.missingGoods' : 'error.missingMaterials');
  const quote = donationQuote(state, item, quantity);
  if (!Number.isSafeInteger(quote.value) || quote.value <= 0) return fail('error.invalidQuantity');
  return {
    state: {
      ...state,
      storage: { ...state.storage, [kind]: { ...stock, [item]: available - quantity } },
      solidarityMs: quote.remainingMs,
      donations: [...(state.donations ?? []), { id, value: quote.value, ...(accountId ? { accountId } : {}) }],
    },
    events: [],
  };
}

function sellToMarket(state: GameState, good: GoodId, quantity: number, now: number): CommandOutcome {
  if (!state.marketUnlocked) return fail('error.marketLocked');
  if (!Number.isInteger(quantity) || quantity <= 0 || !Object.hasOwn(GOODS, good)) return fail('error.invalidQuantity');
  const available = state.storage.goods[good] ?? 0;
  if (available < quantity) return fail('error.missingGoods');
  const quote = marketQuote(state, good, quantity, now);
  return {
    state: {
      ...state,
      urbs: state.urbs + quote.total,
      storage: { ...state.storage, goods: { ...state.storage.goods, [good]: available - quantity } },
      market: { ...state.market, [good]: { points: quote.endPoints, updatedAt: now } },
    },
    events: [],
  };
}

function buyParcel(state: GameState, parcel: Coord): CommandOutcome {
  if (!isInsideMap(parcel)) return fail('error.outsideMap');
  if (isOwned(state, parcel)) return fail('error.parcelOwned');
  if (!isAdjacentToOwned(state, parcel)) return fail('error.parcelNotAdjacent');
  const price = parcelPrice(state);
  if (state.urbs < price) return fail('error.notEnoughUrbs');
  return { state: { ...state, urbs: state.urbs - price, ownedParcels: [...state.ownedParcels, parcel] }, events: [] };
}

function tierDemand(tier: number): UtilityTotals {
  const spec = HOME_TIERS[tier - 1];
  return { power: spec?.power ?? 0, water: spec?.water ?? 0 };
}

function utilityIssueFor(state: GameState, extra: UtilityTotals): ErrorKey | null {
  const capacity = utilityCapacity(state);
  const demand = utilityDemand(state);

  if (demand.water + extra.water > capacity.water) return 'error.notEnoughWater';
  return null;
}

function canLoseUtility(state: GameState, sold: Building): boolean {
  const remaining: GameState = { ...state, buildings: state.buildings.filter((candidate) => candidate !== sold) };
  const capacity = utilityCapacity(remaining);
  const demand = utilityDemand(remaining);
  return sold.type === 'powerPlant' || capacity.water >= demand.water;
}

function collectOfficeEarnings(state: GameState, building: Building): CommandOutcome {
  const yieldMultiplier = officeYieldMultiplierOf(state);
  const due = officeUrbsDue(building, yieldMultiplier);
  if (due === 0) return fail('error.nothingToCollect');
  const remainder = building.taxCitizenMs - due * OFFICE.hourMs / (OFFICE.urbsPerJobPerHour * yieldMultiplier);
  return {
    state: {
      ...state,
      urbs: state.urbs + due,
      buildings: state.buildings.map((candidate) => (candidate === building ? { ...building, taxCitizenMs: remainder } : candidate)),
    },
    events: [{ type: 'ItemsCollected', buildingId: building.id }],
  };
}

function collectTax(state: GameState, building: Building): CommandOutcome {
  const due = taxDue(building);
  if (due === 0) return fail('error.nothingToCollect');
  const remainder = building.taxCitizenMs - due * TAX.hourMs;
  return {
    state: {
      ...state,
      urbs: state.urbs + due,
      buildings: state.buildings.map((candidate) => (candidate === building ? { ...building, taxCitizenMs: remainder } : candidate)),
    },
    events: [{ type: 'ItemsCollected', buildingId: building.id }],
  };
}

function upgradeBuilding(state: GameState, buildingId: number): CommandOutcome {
  const building = state.buildings.find((candidate) => candidate.id === buildingId);
  if (!building) return fail('error.unknownBuilding');
  if (building.tier >= maxTierOf(building.type)) return fail('error.maxTier');
  const nextTier = building.tier + 1;
  const cost = upgradeCostOf(building.type, nextTier);
  if (!cost) return fail('error.maxTier');
  const isHome = isHomeType(building.type);
  if (isHome && missingServicesOf(state, building, nextTier).length > 0) return fail('error.serviceRequired');
  let grown = building;
  if (isHome || building.type === 'casino' || isSeaSceneryType(building.type)) {
    const expansion = expandedPlacement(state, building, nextTier);
    if (expansion.issue === 'error.tilesOccupied' && !isSeaSceneryType(building.type)) return fail(isHome ? 'error.homeExpansionBlocked' : 'error.casinoExpansionBlocked');
    if (expansion.issue) return fail(expansion.issue);
    grown = { ...building, x: expansion.x, y: expansion.y };
  }

  if (state.urbs < cost.urbs) return fail('error.notEnoughUrbs');
  const goods = { ...state.storage.goods };
  for (const [good, amount] of Object.entries(cost.goods)) {
    const available = goods[good as GoodId] ?? 0;
    if (available < amount) return fail('error.missingGoods');
    goods[good as GoodId] = available - amount;
  }
  if (isHome) {
    const before = tierDemand(building.tier);
    const after = tierDemand(nextTier);
    const utilityIssue = utilityIssueFor(state, { power: after.power - before.power, water: after.water - before.water });
    if (utilityIssue) return fail(utilityIssue);
  }

  return {
    state: withScenerySettled(building.type, {
      ...state,
      urbs: state.urbs - cost.urbs,
      storage: { ...state.storage, goods },
      buildings: state.buildings.map((candidate) => (candidate === building ? upgradedTo(grown, nextTier) : candidate)),
    }),
    events: [{ type: 'BuildingUpgraded', buildingId, tier: nextTier }],
  };
}

// A bigger footprint may reach into the room behind the building: any origin whose footprint still covers the current tiles is tried, the current one first.
function expandedPlacement(state: GameState, building: Building, tier: number): { x: number; y: number; issue: PlacementIssue | null } {
  const before = footprintOf(building.type, building.rotation, building.tier);
  const after = footprintOf(building.type, building.rotation, tier);
  const shifts = (grow: number) => Array.from({ length: Math.max(grow, 0) + 1 }, (_, shift) => shift);
  const candidates = shifts(after.width - before.width).flatMap((dx) => shifts(after.depth - before.depth).map((dy) => ({ x: building.x - dx, y: building.y - dy })));
  const options = { ignoreBuildingId: building.id, isMove: true, tier };
  const issues = candidates.map((origin) => ({ ...origin, issue: placementIssue(state, building.type, origin.x, origin.y, building.rotation, options) }));
  return issues.find((candidate) => candidate.issue === null) ?? issues[0]!;
}

// A new Tier can change the model's kit, and with it the colors on offer: a color the kit lacks goes back to the default.
function upgradedTo(building: Building, tier: number): Building {
  const { colorVariant, ...rest } = building;
  const keptColor = colorVariant && colorVariantsOf(building.type, tier).includes(colorVariant) ? { colorVariant } : {};
  const grown = { ...rest, ...keptColor, tier };
  return hasCounter(building.type) && !isShopType(building.type) ? { ...grown, stacks: stacksOf(grown) } : grown;
}

function equipHome(state: GameState, id: number): CommandOutcome {
  const home = state.buildings.find(b => b.id === id);
  if (!home || !isHomeType(home.type)) return fail('error.unknownBuilding');
  if (home.insulated) return fail('error.alreadyEquipped');
  if (citizenCount(state) < 6) return fail('error.itemLocked');
  const cost = ECOLOGY.insulationCost * home.tier;
  if (state.urbs < cost) return fail('error.notEnoughUrbs');
  return { state: { ...state, urbs: state.urbs - cost, buildings: state.buildings.map(b => b.id === id ? { ...b, insulated: true } : b) }, events: [] };
}

function equipSolarPanels(state: GameState, id: number): CommandOutcome {
  const building = state.buildings.find(b => b.id === id);
  if (!building || !canHaveSolarPanels(building.type)) return fail('error.unknownBuilding');
  if (building.construction) return fail('error.siteUnderConstruction');
  if (building.solar) return fail('error.alreadyEquipped');
  if (citizenCount(state) < solarPanelsUnlockCitizens(building.type)) return fail('error.itemLocked');
  const cost = solarPanelsCost(building);
  if (state.urbs < cost) return fail('error.notEnoughUrbs');
  return { state: { ...state, urbs: state.urbs - cost, buildings: state.buildings.map(b => b.id === id ? { ...b, solar: true } : b) }, events: [] };
}

function repaintBuilding(state: GameState, id: number, colorVariant: ColorVariant): CommandOutcome {
  const building = state.buildings.find(b => b.id === id);
  if (!building || !isRepaintableType(building.type)) return fail('error.unknownBuilding');
  if (!colorVariantsOf(building.type, building.tier).includes(colorVariant)) return fail('error.unavailableColor');
  if ((building.colorVariant ?? 'default') === colorVariant) return fail('error.alreadyThisColor');
  const cost = ECOLOGY.repaintCost * building.tier;
  if (state.urbs < cost) return fail('error.notEnoughUrbs');
  return { state: { ...state, urbs: state.urbs - cost, buildings: state.buildings.map(b => b.id === id ? { ...b, colorVariant } : b) }, events: [] };
}

const ROUTE_ERRORS = { invalid: 'error.invalidBusLine', stopNotOnNetwork: 'error.stopNotOnNetwork', notConnected: 'error.networkNotConnected' } as const;

function setBusLine(state: GameState, id: number | undefined, stops: number[], loop?: boolean): CommandOutcome {
  if (citizenCount(state) < 32) return fail('error.itemLocked');
  if (id !== undefined && !(state.busLines ?? []).some(line => line.id === id)) return fail('error.invalidBusLine');
  const line: BusLine = { id: id ?? state.nextId, stops, ...(loop ? { loop } : {}) };
  const failure = routeFailure(state, line);
  if (failure) return fail(ROUTE_ERRORS[failure]);
  return { state: { ...state, nextId: id === undefined ? state.nextId + 1 : state.nextId, busLines: [...(state.busLines ?? []).filter(l => l.id !== line.id), line] }, events: [] };
}

function transitCommand(state: GameState, command: Extract<Command, { type: 'BuildTransit' | 'DemolishTransit' | 'RepairTransitNetwork' | 'SetTransitLine' | 'DeleteTransitLine' | 'BuyTransitVehicle' | 'SellTransitVehicle' | 'AssignTransitVehicle' }>): CommandOutcome {
  const lines = state.transitLines ?? [], fleet = state.transitFleet ?? [];
  if (command.type === 'BuildTransit') {
    if (citizenCount(state) < TRANSIT[command.mode].unlock) return fail('error.itemLocked');
    const result = extendNetwork(state, command.mode, command.from, command.to, command.horizontalFirst ?? true);
    if ('key' in result) return result;
    if (state.urbs < result.cost) return fail('error.notEnoughUrbs');
    return { state: { ...state, urbs: state.urbs - result.cost, [NETWORK_KEY[command.mode]]: result.tiles }, events: [] };
  }
  if (command.type === 'DemolishTransit') {
    if (![command.from.x, command.from.y, command.to.x, command.to.y].every(n => Number.isSafeInteger(n) && n >= 0) || !isInsideOwnedParcels(state, command.from) || !isInsideOwnedParcels(state, command.to)) return fail('error.outsideOwnedParcels');
    const targets = new Set(roadPath(command.from, command.to, command.horizontalFirst ?? true).map(tileKey));
    const kept = networkTiles(state, command.mode).filter(p => !targets.has(tileKey(p)));
    if (kept.length === networkTiles(state, command.mode).length) return fail('error.noRoadHere');
    if (bridgesOf(state).some(bridge => bridgeRamps(bridge).some(ramp => command.mode === (bridge.carrier ?? 'water') && targets.has(tileKey(ramp))))) return fail('error.bridgeTile');
    const tiles = withoutDanglingExits(kept);
    const next = { ...state, [NETWORK_KEY[command.mode]]: tiles };
    if (strandsBuilding(state, next)) return fail('error.lastAccessOfBuilding');
    if (bridgeLosesCrossing(next)) return fail('error.bridgeLastCrossing');
    return { state: next, events: [] };
  }
  if (command.type === 'RepairTransitNetwork') {
    const tiles = repairNetwork(state, command.mode);
    if (!tiles) return fail('error.networkIntact');
    return { state: { ...state, [NETWORK_KEY[command.mode]]: tiles }, events: [] };
  }
  if (command.type === 'DeleteTransitLine') return { state: { ...state, transitLines: lines.filter(l => l.id !== command.id), transitFleet: fleet.map(v => v.lineId === command.id ? { ...v, lineId: undefined } : v) }, events: [] };
  if (command.type === 'SetTransitLine') {
    if (citizenCount(state) < TRANSIT[command.mode].unlock) return fail('error.itemLocked');
    if (![command.peakHeadway, command.offPeakHeadway].every(n => Number.isFinite(n) && n > 0 && n <= 60)) return fail('error.invalidQuantity');
    if (command.mode === 'brt' && (command.peakHeadway < 5 || command.peakHeadway > 10 || command.offPeakHeadway < 10 || command.offPeakHeadway > 15)) return fail('error.invalidQuantity');
    if (command.id !== undefined && !lines.some(l => l.id === command.id && l.mode === command.mode)) return fail('error.invalidBusLine');
    const line: TransitLine = { id: command.id ?? state.nextId, mode: command.mode, stops: command.stops, ...(command.loop ? { loop: true } : {}), peakHeadway: command.peakHeadway, offPeakHeadway: command.offPeakHeadway };
    const failure = routeFailure(state, line);
  if (failure) return fail(ROUTE_ERRORS[failure]);
    return { state: { ...state, nextId: command.id === undefined ? state.nextId + 1 : state.nextId, transitLines: [...lines.filter(l => l.id !== line.id), line] }, events: [] };
  }
  if (command.type === 'BuyTransitVehicle') {
    if (!Object.hasOwn(TRANSIT, command.kind) || !('price' in TRANSIT[command.kind])) return fail('error.invalidQuantity');
    const spec = TRANSIT[command.kind];
    if (citizenCount(state) < TRANSIT[spec.mode].unlock) return fail('error.itemLocked');
    if (state.urbs < spec.price) return fail('error.notEnoughUrbs');
    return { state: { ...state, urbs: state.urbs - spec.price, nextId: state.nextId + 1, transitFleet: [...fleet, { id: state.nextId, kind: command.kind, purchasePrice: spec.price }] }, events: [] };
  }
  const vehicle = fleet.find(v => v.id === command.id);
  if (!vehicle) return fail('error.invalidQuantity');
  if (command.type === 'SellTransitVehicle') return { state: { ...state, urbs: state.urbs + vehicle.purchasePrice / 2, transitFleet: fleet.filter(v => v.id !== vehicle.id) }, events: [] };
  const line = lines.find(l => l.id === command.lineId);
  if (command.lineId !== undefined && (!line || line.mode !== TRANSIT[vehicle.kind].mode)) return fail('error.invalidBusLine');
  return { state: { ...state, transitFleet: fleet.map(v => v.id === vehicle.id ? { ...v, lineId: command.lineId } : v) }, events: [] };
}
