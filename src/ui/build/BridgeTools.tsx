import { BRIDGES, BRIDGE_LENGTHS, bridgeCost, isPedestrianBridge, totalCitizens } from '../../core';
import { t } from '../../i18n/t';
import { FlyoutItem } from '../layout/FlyoutItem';
import { useGame, useUi } from '../common/hooks';
import { UrbsAmount } from '../common/UrbsAmount';
import type { CatalogItem } from './ToolCatalog';

const CARRIERS = ['road', 'brt'] as const;

interface BridgeToolsProps {
  variant: 'maritime' | 'road' | 'footbridge';
}

export function useBridgeItems() {
  const citizens = useGame((store) => totalCitizens(store.state));
  const hasFootbridge = useGame((store) => (store.state.bridges ?? []).some(isPedestrianBridge));
  const hasRoadBridge = useGame((store) => (store.state.bridges ?? []).some((bridge) => bridge.carrier === 'road' || bridge.carrier === 'brt'));
  const chooseTool = useUi((store) => store.chooseTool);
  const openCodex = useUi((store) => store.openCodex);
  return (variant: BridgeToolsProps['variant'], catalog = false): CatalogItem[] => {
    if (citizens < BRIDGES.unlockCitizens) return [];
    const carriers: readonly ('road' | 'brt' | 'pedestrian' | null)[] = variant === 'road' ? CARRIERS : [variant === 'footbridge' ? 'pedestrian' : null];
    const items: CatalogItem[] = carriers.flatMap(carrier => BRIDGE_LENGTHS.map(length => {
      const size = `${length} ${t('water.bridgeTiles')}`;
      const label = carrier === 'pedestrian' ? `${t('water.footbridge')} ${size}`
        : catalog ? `${t(carrier === 'brt' ? 'tool.brt' : carrier === 'road' ? 'tool.road' : 'water.bridge')} · ${size}` : size;
      return {
        id: `bridge-${carrier ?? 'maritime'}-${length}`,
        label,
        icon: 'bridge.png',
        codexId: 'bridge',
        onInfo: () => openCodex('bridge'),
        cost: <UrbsAmount value={(carrier ? bridgeCost(length, carrier) : BRIDGES.costs[length]) ?? 0} />,
        onChoose: () => chooseTool({ kind: 'bridge', length, ...(carrier ? { carrier } : {}) }),
      };
    }));
    if ((variant === 'footbridge' && hasFootbridge) || (variant === 'road' && hasRoadBridge)) {
      items.push({ id: 'move-bridge', icon: 'bridge.png', label: t('water.moveBridge'), onChoose: () => chooseTool({ kind: 'moveBridge', bridge: null }) });
    }
    if (variant === 'footbridge' && hasFootbridge) {
      items.push({ id: 'remove-bridge', icon: 'bridge.png', label: t('water.removeBridge'), onChoose: () => chooseTool({ kind: 'removeBridge' }) });
    }
    return items;
  };
}

export function BridgeTools({ variant }: BridgeToolsProps) {
  return useBridgeItems()(variant).map(item => <FlyoutItem key={item.id} {...item} />);
}
