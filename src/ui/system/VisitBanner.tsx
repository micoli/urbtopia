import { useShowcase } from '../common/hooks';
import { HallRequest } from '../social/hall/HallRequest';
import { VisitBannerView } from './VisitBannerView';

export function VisitBanner() {
    const visit = useShowcase(s => s.visit);
    const actions = useShowcase(s => s.actions);
    const entries = useShowcase(s => s.entries);
    if (visit.kind !== 'visiting' || !actions) return null;
    const owner = entries.find(entry => entry.userId === visit.userId);
    return <VisitBannerView handle={visit.handle} cityName={visit.cityName} onLeave={actions.leaveVisit}>
        {owner ? <HallRequest userId={owner.userId} handle={owner.handle} acceptsRequests={owner.acceptsRequests} size="sm" overlay/> : null}
    </VisitBannerView>;
}
