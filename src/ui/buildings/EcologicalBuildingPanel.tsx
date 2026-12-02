import {
    ECOLOGY,
    greenProfileOf,
    energyStats,
    greenSpaceCoverage,
    transportStats,
    isTransitStopType,
    type Building, isHomeType } from '../../core';
import {lineStatusKey} from '../stats/management/transit/lineStatusKey';
import {t} from '../../i18n/t';
import {useGame} from '../common/hooks';
import {factorsAt} from '../../core/environment/energy';
import { DrawerPanel } from '../common/DrawerPanel';
import { Icon } from '../common/Icon';
import { ReachToggle } from '../common/ReachToggle';
import { SolarProductionRow } from './SolarProductionRow';

export function EcologicalBuildingPanel({ building, showInstalledSolar = true }: { building: Building; showInstalledSolar?: boolean }) {
    const state = useGame(s => s.state);
    const energy = energyStats(state);
    const transport = transportStats(state);
    const stopFlow = transport.stopFlows.get(building.id) ?? {boarded: 0, alighted: 0};
    const greenProfile = greenProfileOf(building.type, building.tier);
    const coveredCitizens = greenProfile ? greenSpaceCoverage(state, building) : 0;
    return <DrawerPanel>
        {building.type === 'battery' && <>
            <DrawerPanel.LabelValue
                label={t('eco.storage')}
                value={<>{(building.storedEnergy ?? 0).toFixed(1)} / ${ECOLOGY.batteryCapacity}</>}
            >
                <Icon name="power" /> {(energy.batteryRates.get(building.id) ?? 0).toFixed(1)} / h
            </DrawerPanel.LabelValue>
        </>}

        {building.type === 'solar' && <DrawerPanel.LabelValue
            label={t('eco.solar')}
            value={<>{(16 * factorsAt(state, state.lastSeen).solar).toFixed(1)} / h</>}/>}

        {building.type === 'backup' && <DrawerPanel.LabelValue
            label={t('eco.backup')}
            value={<>{ECOLOGY.backupCapacity} / h</>}
        >
            {t('eco.cost')}: {ECOLOGY.backupCost} / <Icon name="power" /> · {t('eco.emissions')}: 2 / <Icon name="power" />
        </DrawerPanel.LabelValue>}

        {greenProfile && <DrawerPanel.LabelValue
            label={t('eco.greenCoverage')}
            value={coveredCitizens}
        >
            {t('eco.greenHelp')}
        </DrawerPanel.LabelValue>}
        {greenProfile && <ReachToggle />}


        {isTransitStopType(building.type) && <DrawerPanel.LabelValue
            label={`${t('eco.stop')} #${building.id} · (${building.x}, ${building.y})`}
            value={t('transit.lines')}
        >
            {transport.lines
                .filter(l => l.stops
                    .includes(building.id))
                .map(l => `#${l.id}`).join(', ') || '—'}
            <p>{t('eco.stopFlow')}: {stopFlow.boarded.toFixed(0)} {t('eco.stopBoarded')} · {stopFlow.alighted.toFixed(0)} {t('eco.stopAlighted')}</p>
            <p>{t('eco.lineHelp')}</p>
            {transport.lines.filter(l => l.stops
                .includes(building.id))
                .map(l => <p
                    key={l.id}
                >
                    #{l.id} · {t(lineStatusKey(l.status))} · {t('transit.headway')}: {Number.isFinite(l.headway) ? `${l.headway.toFixed(1)} min` : '—'}
                </p>)
            }
        </DrawerPanel.LabelValue>}

        {showInstalledSolar && building.solar && <SolarProductionRow building={building} showHomeDemand={isHomeType(building.type)} />}
    </DrawerPanel>;
}
