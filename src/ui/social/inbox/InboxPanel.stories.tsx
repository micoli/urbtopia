import type { Meta, StoryObj } from '@storybook/react-vite';
import { INBOX_PROPS } from '../../../../.storybook/inboxFixtures';
import { SOCIAL_PROFILE } from '../../../../.storybook/socialFixtures';
import { InboxPanel } from './InboxPanel';

const meta = { title: 'Social/InboxPanel', component: InboxPanel, args: INBOX_PROPS } satisfies Meta<typeof InboxPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Short: Story = { args: { shortfallOf: () => ({ locked: false, storage: [{ compartment: 'materials', missing: 12 }], urbs: 40 }) } };
export const Offline: Story = { args: { offline: true } };
export const OfferGone: Story = { args: { focus: 'missing' } };
export const SwitchRefused: Story = { args: { switchRefused: true } };
export const Empty: Story = { args: { profile: { ...SOCIAL_PROFILE, friends: [], incoming: [], offers: [] }, groups: [] } };
