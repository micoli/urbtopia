import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Building } from '../../core';
import { BuildingOfType } from '../../../.storybook/BuildingOfType';
import { BuildingTitle } from './BuildingTitle';

const meta = { title: 'Main/Buildings/BuildingTitle', parameters: { game: 'showcase' } } satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BusStop: Story = {
  render: () => (
    <BuildingOfType type="busStop">{(building: Building) => <BuildingTitle building={building} />}</BuildingOfType>
  ),
};

export const Home: Story = {
  render: () => (
    <BuildingOfType type="home">{(building: Building) => <BuildingTitle building={building} />}</BuildingOfType>
  ),
};
