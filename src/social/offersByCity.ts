import type { TradeOffer } from './types';

// An offer belongs to the City on the viewer's side; a recipient who has not accepted yet sees it from every City.
export function offersByCity(offers: readonly TradeOffer[], cityId: string): { offers: TradeOffer[]; elsewhere: TradeOffer[] } {
  const here = (offer: TradeOffer) => offer.cityId == null || offer.cityId === cityId;
  return { offers: offers.filter(here), elsewhere: offers.filter((offer) => !here(offer)) };
}
