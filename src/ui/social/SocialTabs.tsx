import type { SocialTab } from '../../store/uiStore';
import { t } from '../../i18n/t';
import type { IconName } from '../common/iconRegistry';
import { Tabs } from '../common/Tabs';

interface SocialTabsProps {
    tab: SocialTab;
    inboxPending: number;
    friendsPending: number;
    groupsPending: number;
    exchangesPending: number;
    onSelect: (tab: SocialTab) => void;
}

const ORDER: readonly { id: SocialTab; icon: IconName }[] = [
    {id: 'inbox', icon: 'inbox'},
    {id: 'friends', icon: 'citizens'},
    {id: 'groups', icon: 'group'},
    {id: 'exchanges', icon: 'transport'},
    {id: 'hall', icon: 'trophy'},
    {id: 'profile', icon: 'profile'},
];

export function SocialTabs({tab, inboxPending, friendsPending, groupsPending, exchangesPending, onSelect}: SocialTabsProps) {
    const pending: Record<SocialTab, number> = {inbox: inboxPending, friends: friendsPending, groups: groupsPending, exchanges: exchangesPending, hall: 0, profile: 0};
    const tabs = ORDER.map(({id, icon}) => ({id, icon, label: t(`social.tab.${id}`), count: pending[id]}));
    return <Tabs wrap label={t('social.title')} idPrefix="social-tab" panelId="social-panel" tabs={tabs} selected={tab} onSelect={onSelect}/>;
}
