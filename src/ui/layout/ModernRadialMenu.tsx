import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { t } from '../../i18n/t';
import { Icon } from '../common/Icon';
import { NavActionButton } from './NavActionButton';
import type { NavAction } from './useNavActions';

function positionOf(index: number, count: number): CSSProperties {
  const outerCount = Math.min(5, count);
  const inner = index >= outerCount;
  const ringCount = inner ? count - outerCount : outerCount;
  const rank = inner ? index - outerCount : index;
  const angle = ringCount === 1 ? Math.PI / 4 : rank / (ringCount - 1) * Math.PI / 2;
  const radius = inner ? 101 : 177;
  const fullAngle = index / count * Math.PI * 2 - Math.PI / 2;
  return {
    '--arc-x': -Math.cos(angle) * radius + 'px',
    '--arc-y': -Math.sin(angle) * radius + 'px',
    '--wheel-x': Math.cos(fullAngle) * 136 + 'px',
    '--wheel-y': Math.sin(fullAngle) * 136 + 'px',
  } as CSSProperties;
}

export function ModernRadialMenu({ actions, wheel }: { actions: NavAction[]; wheel: boolean }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        setOpen(false);
        trigger.current?.focus();
        return;
      }
      if (event.key !== 'Tab') return;
      const buttons = menu.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');
      if (!buttons?.length) return;
      const active = document.activeElement;
      if (event.shiftKey && active === buttons[0]) {
        event.preventDefault();
        trigger.current?.focus();
      } else if (!event.shiftKey && active === trigger.current) {
        event.preventDefault();
        buttons[0]?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [open]);

  const dismiss = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  return (
    <>
      {open && (
        <div className="modern-radial-overlay" onPointerDown={(event) => {
          if (event.target === event.currentTarget) dismiss();
        }}>
          <nav ref={menu} className="modern-radial-menu" data-wheel={wheel} aria-label={t('interface.navigation.radial')}>
            {actions.map((action, index) => (
              <div key={action.id} className="modern-radial-action" style={positionOf(index, actions.length)}>
                <NavActionButton action={action} variant="dock" onClick={() => {
                  dismiss();
                  action.onClick();
                }} />
              </div>
            ))}
          </nav>
        </div>
      )}
      <button ref={trigger} type="button" className="radial-fab modern-radial-trigger"
        aria-label={t(open ? 'interface.radial.close' : 'radial.open')} aria-expanded={open}
        data-guided={!open && actions.some((action) => action.guided)} onClick={() => open ? dismiss() : setOpen(true)}>
        <Icon name={open ? 'close' : 'menu'} />
      </button>
    </>
  );
}
