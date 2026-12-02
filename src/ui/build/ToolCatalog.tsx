import { useId, useState, type ReactNode } from 'react';
import { matchesSearch } from '../../codex/matchesSearch';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { Dropdown } from '../common/Dropdown';
import { Icon } from '../common/Icon';
import { IconButton } from '../common/IconButton';
import { SearchField } from '../common/SearchField';
import type { FlyoutItemProps } from '../layout/FlyoutItem';

export interface CatalogItem extends FlyoutItemProps {
  id: string;
  detail?: ReactNode;
  thumbnail?: ReactNode;
}

export interface CatalogGroup {
  id: string;
  label: string;
  items: CatalogItem[];
  options?: ReactNode;
}

interface ToolCatalogProps {
  groups: CatalogGroup[];
  initialCategory?: string;
  displayOnMap?: boolean;
  confirmLabel?: string;
  related?: ReactNode;
}

export function ToolCatalog({ groups, initialCategory = '', displayOnMap = false, confirmLabel, related }: ToolCatalogProps) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [selection, setSelection] = useState<string | null>(null);
  const [repeat, setRepeat] = useState(false);
  const availableGroups = groups.filter(group => group.items.length > 0);
  const activeCategory = availableGroups.some(group => group.id === category) ? category : '';
  const visible = availableGroups
    .filter(group => activeCategory === '' || group.id === activeCategory)
    .map(group => ({ ...group, items: group.items.filter(item => matchesSearch(item.label, query)) }))
    .filter(group => group.items.length > 0);
  const count = visible.reduce((total, group) => total + group.items.length, 0);
  const selected = visible.flatMap(group => group.items).find(item => item.id === selection && !item.disabled);

  const resetSelection = () => {
    setSelection(null);
    setRepeat(false);
  };

  return (
    <div className="tool-catalog">
      <div className="tool-catalog__toolbar">
        <label>
          <span>{t('catalog.search')}</span>
          <SearchField label={t('catalog.search')} value={query} onChange={(value) => {
            setQuery(value);
            resetSelection();
          }} />
        </label>
        <div className="tool-catalog__category">
          <span>{t('catalog.category')}</span>
          <Dropdown className="dropdown--fill" label={t('catalog.category')}
            options={[{ value: '', label: t('catalog.all') }, ...availableGroups.map(group => ({ value: group.id, label: group.label }))]}
            value={activeCategory} onChange={(value) => {
              setCategory(value);
              resetSelection();
            }} />
        </div>
      </div>
      <p className="tool-catalog__count" role="status">{t(count === 1 ? 'catalog.oneResult' : 'catalog.results').replace('{count}', String(count))}</p>
      <div className="tool-catalog__results">
        {activeCategory === '' && query.trim() === '' && related}
        {visible.map(group => (
          <section key={group.id} aria-label={group.label}>
            <h3>{group.label}</h3>
            {group.options}
            <ul className="tool-catalog__grid">
              {group.items.map(item => {
                const picture = item.icon ? `${import.meta.env.BASE_URL}assets/icons/${item.icon}` : item.preview;
                const descriptionId = item.badge || item.cost ? `${id}-${item.id}` : undefined;
                return (
                  <li key={item.id}>
                    <div className="tool-catalog__tile" data-choice={item.choiceId}>
                      <button type="button" className="flyout-item" aria-pressed={selected?.id === item.id}
                        aria-label={item.label} aria-describedby={descriptionId}
                        data-selected={selected?.id === item.id} data-guided={item.guided}
                        disabled={item.disabled} onClick={() => {
                          setSelection(selected?.id === item.id ? null : item.id);
                          setRepeat(false);
                        }}>
                        {item.thumbnail ?? (picture && <img src={picture} alt="" width={38} height={32} loading="lazy" />)}
                        <span className="tool-catalog__label" data-tone={item.labelTone}>{item.label}</span>
                        {descriptionId && <span className="tool-catalog__details" id={descriptionId}>
                          {item.badge && <small className="flyout-badge">{item.badge}</small>}
                          {item.cost && <small className="tool-catalog__price">{item.cost}</small>}
                        </span>}
                      </button>
                      {item.onInfo && <IconButton label={t('codex.about').replace('{name}', item.label)} onClick={item.onInfo}>
                        <Icon name="book" />
                      </IconButton>}
                    </div>
                    {selected?.id === item.id && item.detail}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {count === 0 && <p>{t('catalog.empty')}</p>}
      </div>
      {(selected || confirmLabel) && <footer className="tool-catalog__footer">
        {selected && <strong>{selected.label}</strong>}
        {selected?.onChooseRepeat && <label>
          <input type="checkbox" checked={repeat} onChange={(event) => setRepeat(event.currentTarget.checked)} />
          {t('catalog.repeat')}
        </label>}
        <ActionButton variant="primary" disabled={!selected} onClick={() => {
          if (!selected) return;
          const action = repeat && selected.onChooseRepeat ? selected.onChooseRepeat : selected.onChoose;
          resetSelection();
          action();
        }}>{confirmLabel ?? t(displayOnMap ? 'catalog.show' : 'catalog.place')}</ActionButton>
      </footer>}
    </div>
  );
}
