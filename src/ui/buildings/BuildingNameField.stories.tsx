import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Building } from '../../core';
import { BuildingOfType } from '../../../.storybook/BuildingOfType';
import { BuildingNameField } from './BuildingNameField';

const meta = { title: 'Main/Buildings/BuildingNameField', parameters: { game: 'showcase' } } satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BusStop: Story = {
  render: () => (
    <BuildingOfType type="busStop">{(building: Building) => <BuildingNameField building={building} />}</BuildingOfType>
  ),
};

export const Home: Story = {
  render: () => (
    <BuildingOfType type="home">{(building: Building) => <BuildingNameField building={building} />}</BuildingOfType>
  ),
};
