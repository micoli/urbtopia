import { hallRequestState } from '../../../social/hallRequest';
import type { ComponentProps } from 'react';
import type { ActionButton } from '../../common/ActionButton';
import { useCloud, useShowcase, useSocial, useUi } from '../../common/hooks';
import { friendsErrorMessage } from '../friends/friendsErrorMessage';
import { HallRequestView } from './HallRequestView';

interface HallRequestProps {
    userId: string;
    handle: string;
    acceptsRequests: boolean;
    size?: ComponentProps<typeof ActionButton>['size'];
    overlay?: boolean;
}

export function HallRequest({userId, handle, acceptsRequests, size, overlay}: HallRequestProps) {
    const hasEmail = useCloud(s => Boolean(s.account?.email));
    const status = useSocial(s => s.status);
    const profile = useSocial(s => s.profile);
    const requested = useSocial(s => s.hallRequested);
    const failure = useSocial(s => s.hallRequestFailure);
    const actions = useSocial(s => s.actions);
    const setPending = useSocial(s => s.setPendingHallRequest);
    const visiting = useShowcase(s => s.visit.kind === 'visiting');
    const leaveVisit = useShowcase(s => s.actions?.leaveVisit);
    const socialOpen = useUi(s => s.socialOpen);
    const toggleSocial = useUi(s => s.toggleSocial);
    const setTab = useUi(s => s.setSocialTab);
    const openSettings = useUi(s => s.openSettingsFromSocial);
    if (!actions) return null;
    const state = hallRequestState({userId, acceptsRequests, hasEmail, status, profile, requested});
    const setUp = () => {
        setPending({userId, handle});
        if (visiting) leaveVisit?.();
        if (state === 'missing-email') return openSettings(true);
        if (!socialOpen) toggleSocial();
        setTab('profile');
    };
    return <HallRequestView state={state} size={size} overlay={overlay} onSetup={setUp} onSend={() => void actions.requestFromHall(userId)}
                            failure={failure?.userId === userId ? friendsErrorMessage(failure.error, failure.retryAfterSeconds) : null}/>;
}
