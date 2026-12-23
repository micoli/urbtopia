import { useEffect, useState } from 'react';
import { BUILDING_NAME_MAX_LENGTH, type Building } from '../../core';
import { defaultBuildingName } from '../../i18n/buildingName';
import { t } from '../../i18n/t';
import { gameStore } from '../../store/gameStore';
import { useGame } from '../common/hooks';
import { TextField } from '../common/TextField';

export function BuildingNameField({ building }: { building: Building }) {
  const seed = useGame((store) => store.state.seed);
  const [draft, setDraft] = useState(building.name ?? '');
  useEffect(() => setDraft(building.name ?? ''), [building.id, building.name]);
  const commit = () => {
    if (draft.trim() === (building.name ?? '')) return;
    gameStore.getState().send({ type: 'RenameBuilding', buildingId: building.id, name: draft });
  };
  return <label className="building-name-field">
    <span>{t('panel.buildingName')}</span>
    <TextField
      label={t('panel.buildingName')}
      value={draft}
      maxLength={BUILDING_NAME_MAX_LENGTH}
      placeholder={defaultBuildingName(seed, building)}
      onChange={setDraft}
      onSubmit={commit}
      onBlur={commit}
    />
  </label>;
}
