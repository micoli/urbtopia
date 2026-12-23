import type { ReactNode } from 'react';
import { CloseButton } from './CloseButton';
import { CopyJsonButton } from './CopyJsonButton';
import { Icon } from './Icon';
import { IconButton } from './IconButton';

interface PanelHeaderProps {
    icon?: ReactNode;
    title: string|ReactNode;
    // Replaces the plain heading, for a title with its own controls.
    heading?: ReactNode;
    subtitle?: ReactNode;
    onClose: () => void;
    actions?: ReactNode;
    backLabel?: string;
    // The node the panel shows: with the debug preference on, a button copies it as JSON.
    debugNode?: unknown;
}

export function PanelHeader({ icon, title, heading, subtitle, onClose, debugNode, actions, backLabel }: PanelHeaderProps) {
    return (
        <header className="side-panel-header">
            <div className="side-panel-header__identity">
                {icon}
                <div className="side-panel-header__titles">
                    {heading ?? <h2>{title}</h2>}
                    {subtitle && <p className="side-panel-header__subtitle">{subtitle}</p>}
                </div>
            </div>
            <div className="side-panel-header__actions">
                {debugNode === undefined ? null : <CopyJsonButton node={debugNode} />}
                {actions}
                {backLabel
                    ? <IconButton label={backLabel} className="panel-close" onClick={onClose}><Icon name="arrowLeft" /></IconButton>
                    : <CloseButton onClick={onClose} />}
            </div>
        </header>
    );
}
