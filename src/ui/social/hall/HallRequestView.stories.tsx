import type { Meta, StoryObj } from '@storybook/react-vite';
import { HallRequestView } from './HallRequestView';

const meta = { title: 'Social/HallRequestView', component: HallRequestView, args: { state: 'offer', failure: null, onSend: () => {}, onSetup: () => {} } } satisfies Meta<typeof HallRequestView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Offer: Story = {};
export const Sent: Story = { args: { state: 'sent' } };
export const MissingHandle: Story = { args: { state: 'missing-handle' } };
export const Failed: Story = { args: { failure: 'Too many pending requests.' } };
