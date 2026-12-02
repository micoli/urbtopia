import type { ComponentType } from 'react';
import type { Building, BuildingKind } from '../../core';
import { CasinoPanel } from '../casino/CasinoPanel';
import { ArchitectPanel } from '../architect/ArchitectPanel';
import { TaxOfficePanel } from '../taxOffice/TaxOfficePanel';
import { DistrictPanel } from '../district/DistrictPanel';
import { VenuePanel } from '../venue/VenuePanel';
import { FarmPanel } from './FarmPanel';
import { HomePanel } from './HomePanel';
import { MarinaPanel } from './MarinaPanel';
import { OfficePanel } from './OfficePanel';
import { PirateCovePanel } from './PirateCovePanel';
import { ProductionPanel } from './ProductionPanel';
import { ShopPanel } from './ShopPanel';
import { StandsPanel } from './StandsPanel';
import { StoragePanel } from './StoragePanel';

// The panel every building of a kind shows. Facility and utility panels need the building's own type, and the other panels depend on flags rather than on the kind.
export const PANEL_BY_KIND: Partial<Record<BuildingKind, ComponentType<{ building: Building; modern?: boolean }>>> = {
  production: ProductionPanel,
  farm: FarmPanel,
  home: HomePanel,
  marina: MarinaPanel,
  pirateCove: PirateCovePanel,
  stands: StandsPanel,
  casino: CasinoPanel,
  planning: DistrictPanel,
  architect: ArchitectPanel,
  taxOffice: TaxOfficePanel,
  venue: VenuePanel,
  shop: ShopPanel,
  office: OfficePanel,
  storage: StoragePanel,
};
