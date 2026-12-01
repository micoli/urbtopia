import type { ReactNode } from 'react';
import { CloseButton } from './CloseButton';
import { CopyJsonButton } from './CopyJsonButton';

interface PanelHeaderProps {
    icon?: ReactNode;
    title: string|ReactNode;
    subtitle?: ReactNode;
    onClose: () => void;
    actions?: ReactNode;
    // The node the panel shows: with the debug preference on, a button copies it as JSON.
    debugNode?: unknown;
}

export function PanelHeader({ icon, title, subtitle, onClose, debugNode, actions }: PanelHeaderProps) {
    return (
        <header className="side-panel-header">
            <div className="side-panel-header__identity">
                {icon}
                <div>
                    <h2>{title}</h2>
                    {subtitle && <p className="side-panel-header__subtitle">{subtitle}</p>}
                </div>
            </div>
            <div className="side-panel-header__actions">
                {debugNode === undefined ? null : <CopyJsonButton node={debugNode} />}
                {actions}
                <CloseButton onClick={onClose} />
            </div>
        </header>
    );
}
