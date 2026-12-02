import { JSX, ReactNode } from 'react';
import { cn } from './cn';
import { Icon } from './Icon';
import type { IconName } from './iconRegistry';

interface DrawerPanelLabelValueProps {
    label: string;
    value?: string | number | JSX.Element;
    tone?: 'warn';
    icon?: IconName;
    children?: ReactNode;
}

export function DrawerPanelLabelValue({ label, value, tone, icon, children }: DrawerPanelLabelValueProps) {
    return (
        <div className={cn('drawer-metric', tone && `note note--${tone}`)}>
            <strong className="drawer-metric__label">
                {icon && <span className="drawer-metric__icon"><Icon name={icon} /></span>}
                {label}
            </strong><span className="drawer-metric__separator">: </span>
            <span className="drawer-metric__value">{value}{children ? <> {children}</> : null}</span>
        </div>
    );
}
