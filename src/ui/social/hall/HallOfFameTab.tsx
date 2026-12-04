import { useEffect } from 'react';
import { useShowcase } from '../../common/hooks';
import { HallOfFameList } from './HallOfFameList';
import { HallRequest } from './HallRequest';
import { PendingHallRequest } from './PendingHallRequest';

const REFRESH_MS = 60_000;

export function HallOfFameTab() {
    const state = useShowcase(s => s.hallOfFame);
    const entries = useShowcase(s => s.entries);
    const visit = useShowcase(s => s.visit);
    const actions = useShowcase(s => s.actions);
    useEffect(() => {
        if (!actions) return;
        void actions.refreshHallOfFame();
        const timer = setInterval(() => {
            if (document.visibilityState === 'visible') void actions.refreshHallOfFame();
        }, REFRESH_MS);
        return () => clearInterval(timer);
    }, [actions]);
    if (!actions) return null;
    return <>
        <PendingHallRequest/>
        <HallOfFameList state={state} entries={entries} visitBusy={visit.kind === 'loading'}
                           visitFailure={visit.kind === 'failed' ? visit.reason : null}
                           onVisit={(userId, cityId) => void actions.visit(userId, cityId)} onRefresh={() => void actions.refreshHallOfFame()}
                        requestOf={entry => <HallRequest userId={entry.userId} handle={entry.handle} acceptsRequests={entry.acceptsRequests}/>}/>
    </>;
}
