import { t } from '../../i18n/t';
import { MobileRail } from './MobileRail';
import { NavActionButton } from './NavActionButton';
import { useCompactInterface } from './useCompactInterface';
import type { NavAction } from './useNavActions';

export function ModernRail({ actions }: { actions: NavAction[] }) {
  const compact = useCompactInterface();
  if (compact) return <MobileRail actions={actions} />;
  return (
    <nav className="modern-rail" aria-label={t('interface.navigation')}>
      {actions.map((action) => <NavActionButton key={action.id} action={action} variant="dock" />)}
    </nav>
  );
}
