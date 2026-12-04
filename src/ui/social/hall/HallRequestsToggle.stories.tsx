import type { Meta, StoryObj } from '@storybook/react-vite';
import { HallRequestsToggle } from './HallRequestsToggle';

const meta = { title: 'Social/HallRequestsToggle', component: HallRequestsToggle, args: { accepts: true, onChange: () => {} } } satisfies Meta<typeof HallRequestsToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Accepting: Story = {};
export const Refusing: Story = { args: { accepts: false } };
