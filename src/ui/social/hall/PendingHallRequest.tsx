import { hallRequestState } from '../../../social/hallRequest';
import { useShowcase, useSocial } from '../../common/hooks';
import { friendsErrorMessage } from '../friends/friendsErrorMessage';
import { PendingHallRequestView } from './PendingHallRequestView';

export function PendingHallRequest() {
    const pending = useSocial(s => s.pendingHallRequest);
    const status = useSocial(s => s.status);
    const profile = useSocial(s => s.profile);
    const requested = useSocial(s => s.hallRequested);
    const failure = useSocial(s => s.hallRequestFailure);
    const actions = useSocial(s => s.actions);
    const setPending = useSocial(s => s.setPendingHallRequest);
    const entries = useShowcase(s => s.entries);
    if (!pending || !actions) return null;
    const acceptsRequests = entries.find(entry => entry.userId === pending.userId)?.acceptsRequests ?? true;
    const state = hallRequestState({userId: pending.userId, acceptsRequests, hasEmail: true, status, profile, requested});
    if (state !== 'offer') return null;
    return <PendingHallRequestView handle={pending.handle} onDismiss={() => setPending(null)}
                                   failure={failure?.userId === pending.userId ? friendsErrorMessage(failure.error, failure.retryAfterSeconds) : null}
                                   onSend={() => void actions.requestFromHall(pending.userId)}/>;
}
