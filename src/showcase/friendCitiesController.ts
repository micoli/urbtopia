import type { FriendCitiesState } from '../store/showcaseStore';
import { ShowcaseError, type ShowcaseClient } from './types';

export class FriendCitiesController {
  private requested = 0;

  constructor(
    private client: ShowcaseClient,
    private onState: (state: FriendCitiesState | null) => void,
  ) {}

  async open(userId: string, handle: string): Promise<void> {
    const request = ++this.requested;
    this.onState({ userId, handle, status: 'loading', cities: [] });
    const loaded = await this.load(userId);
    if (request !== this.requested) return;
    this.onState({ userId, handle, ...loaded });
  }

  close(): void {
    this.requested += 1;
    this.onState(null);
  }

  private async load(userId: string): Promise<Pick<FriendCitiesState, 'status' | 'cities'>> {
    try {
      return { status: 'ready', cities: await this.client.listFriendCities(userId) };
    } catch (error) {
      return { status: error instanceof ShowcaseError && error.kind === 'offline' ? 'offline' : 'error', cities: [] };
    }
  }
}
