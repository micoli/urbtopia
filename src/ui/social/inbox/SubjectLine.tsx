import { AvatarImage } from '../AvatarImage';
import { CountBadge } from '../../common/CountBadge';

interface SubjectLineProps {
    label: string;
    detail?: string | null;
    avatar?: { userId: string; avatar: string | null };
    count: number;
    disabled: boolean;
    onOpen: () => void;
}

export function SubjectLine({label, detail, avatar, count, disabled, onOpen}: SubjectLineProps) {
    return <li>
        <button type="button" className="inbox-subject" disabled={disabled} onClick={onOpen}>
            {avatar ? <AvatarImage userId={avatar.userId} avatar={avatar.avatar}/> : null}
            <strong>{label}</strong>
            <CountBadge count={count}/>
            {detail ? <span className="inbox-subject-detail">{detail}</span> : null}
        </button>
    </li>;
}
