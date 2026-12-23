import { useRef, useState } from 'react';
import { BUILDING_NAME_MAX_LENGTH, type Building } from '../../core';
import { defaultBuildingName } from '../../i18n/buildingName';
import { t } from '../../i18n/t';
import { gameStore } from '../../store/gameStore';
import { useGame } from '../common/hooks';
import { TextField } from '../common/TextField';

interface BuildingNameFieldProps {
  building: Building;
  onDone: (leftWith: 'keyboard' | 'blur') => void;
}

export function BuildingNameField({ building, onDone }: BuildingNameFieldProps) {
  const seed = useGame((store) => store.state.seed);
  const [draft, setDraft] = useState(building.name ?? '');
  // Removing the focused field can blur it: the name must not be sent twice, nor after Escape.
  const done = useRef(false);
  const finish = (save: boolean, leftWith: 'keyboard' | 'blur') => {
    if (done.current) return;
    done.current = true;
    if (save && draft.trim() !== (building.name ?? '')) {
      gameStore.getState().send({ type: 'RenameBuilding', buildingId: building.id, name: draft });
    }
    onDone(leftWith);
  };
  return <div className="building-name-field" onKeyDown={(event) => {
    // The pencil takes the focus back: without this, the same Enter would press it.
    if (event.key === 'Enter') event.preventDefault();
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    finish(false, 'keyboard');
  }}>
    <TextField
      autoFocus
      label={t('panel.buildingName')}
      value={draft}
      maxLength={BUILDING_NAME_MAX_LENGTH}
      placeholder={defaultBuildingName(seed, building)}
      onChange={setDraft}
      onSubmit={() => finish(true, 'keyboard')}
      onBlur={() => finish(true, 'blur')}
    />
  </div>;
}
