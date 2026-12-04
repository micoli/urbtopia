import type { Meta, StoryObj } from '@storybook/react-vite';
import { FriendCitiesView } from './FriendCitiesView';

const cities = [
  { cityId: 'c1', cityName: 'Story Heights', citizens: 12150, publishedAt: Date.UTC(2026, 11, 1) },
  { cityId: 'c2', cityName: 'Harbour Town', citizens: 90, publishedAt: Date.UTC(2026, 10, 12) },
];

const meta = {
  title: 'Social/FriendCitiesView',
  component: FriendCitiesView,
  args: { list: { userId: 'u1', handle: 'MayorStory', status: 'ready', cities }, visitBusy: false, visitFailure: null, onBack: () => {}, onVisit: () => {} },
} satisfies Meta<typeof FriendCitiesView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const None: Story = { args: { list: { userId: 'u1', handle: 'MayorStory', status: 'ready', cities: [] } } };
export const Offline: Story = { args: { list: { userId: 'u1', handle: 'MayorStory', status: 'offline', cities: [] } } };
