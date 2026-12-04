import { t } from '../../../i18n/t';
import type { CityEntry } from '../../../persistence/cities';

export function cityLabel(cities: readonly CityEntry[], cityId: string | null | undefined): string {
  return cities.find((city) => city.id === cityId)?.name ?? t('inbox.unknownCity');
}
