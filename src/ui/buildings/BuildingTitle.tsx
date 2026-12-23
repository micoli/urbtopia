import { useState } from 'react';
import { canBeNamed, type Building } from '../../core';
import { buildingName } from '../../i18n/buildingName';
import { t } from '../../i18n/t';
import { useGame } from '../common/hooks';
import { Icon } from '../common/Icon';
import { IconButton } from '../common/IconButton';
import { BuildingNameField } from './BuildingNameField';

export function BuildingTitle({ building }: { building: Building }) {
  const seed = useGame((store) => store.state.seed);
  const [editing, setEditing] = useState(false);
  const [focusPencil, setFocusPencil] = useState(false);
  const name = <h2>{buildingName(seed, building)}</h2>;
  if (!canBeNamed(building.type)) return name;
  return <>
    <div className="building-title">
      {name}
      <IconButton
        key={editing ? 'hidden' : 'shown'}
        autoFocus={focusPencil && !editing}
        className="building-title__edit"
        label={t('panel.renameBuilding')}
        title={t('panel.renameBuilding')}
        onClick={() => setEditing(true)}
      ><Icon name="edit" size={14} /></IconButton>
    </div>
    {editing ? <BuildingNameField building={building} onDone={(leftWith) => {
      setFocusPencil(leftWith === 'keyboard');
      setEditing(false);
    }} /> : null}
  </>;
}
