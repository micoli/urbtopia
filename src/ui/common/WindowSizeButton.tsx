import { t } from '../../i18n/t';
import { Icon } from './Icon';
import { IconButton } from './IconButton';

export function WindowSizeButton({ expanded, onToggle }: { expanded: boolean; onToggle: () => void }) {
  return (
    <IconButton size="md" label={t(expanded ? 'interface.window.reduce' : 'interface.window.expand')}
      data-window-size-button="" aria-pressed={expanded} onClick={onToggle}>
      <Icon name={expanded ? 'minimize' : 'maximize'} />
    </IconButton>
  );
}
