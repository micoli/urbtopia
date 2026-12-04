import type { Meta, StoryObj } from '@storybook/react-vite';
import { PendingHallRequestView } from './PendingHallRequestView';

const meta = { title: 'Social/PendingHallRequestView', component: PendingHallRequestView, args: { handle: 'MayorStory', failure: null, onSend: () => {}, onDismiss: () => {} } } satisfies Meta<typeof PendingHallRequestView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
