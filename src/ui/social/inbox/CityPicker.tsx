import { t } from '../../../i18n/t';
import type { CityEntry } from '../../../persistence/cities';
import { ActionButton } from '../../common/ActionButton';
import { cityLabel } from './cityLabel';

interface CityPickerProps {
    cities: CityEntry[];
    disabled: boolean;
    onPick: (cityId: string) => void;
    onCancel: () => void;
}

export function CityPicker({cities, disabled, onPick, onCancel}: CityPickerProps) {
    return <div className="inbox-cities" role="group" aria-label={t('inbox.otherCity')}>
        {cities.map(city => <ActionButton key={city.id} disabled={disabled} onClick={() => onPick(city.id)}>{t('inbox.openCity').replace('{C}', cityLabel(cities, city.id))}</ActionButton>)}
        <ActionButton onClick={onCancel}>{t('inbox.otherCity.cancel')}</ActionButton>
    </div>;
}
