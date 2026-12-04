import type { ReactNode } from 'react';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { OverlayBanner } from '../common/OverlayBanner';

interface VisitBannerViewProps {
    handle: string;
    cityName: string;
    onLeave: () => void;
    children?: ReactNode;
}

export function VisitBannerView({handle, cityName, onLeave, children}: VisitBannerViewProps) {
    return <OverlayBanner variant="banner" role="alert" className="visit-banner" message={t('visit.banner').replace('{HANDLE}', handle).replace('{CITY}', cityName)}>
        {children}
        <ActionButton size="sm" overlay variant="primary" onClick={onLeave}>{t('visit.leave')}</ActionButton>
    </OverlayBanner>;
}
