import type { MedalInfo } from '../challenges/types';
import { TRADE_EFFECTS, TRADE_LIMITS, type TradeEffect, type TradeLine } from '../core';
import { SocialError, type BlockedPlayer, type Friend, type Group, type GroupMessage, type GroupsSnapshot, type FriendRequest, type Message, type SocialSnapshot, type TradeClaim, type TradeOffer, type TradeOfferState, type TradeSlot } from './types';

type Row = Record<string, unknown>;

function isRow(value: unknown): value is Row {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function rows(value: unknown): Row[] {
  if (!Array.isArray(value) || !value.every(isRow)) throw new SocialError('unknown');
  return value;
}

function text(row: Row, key: string): string {
  const value = row[key];
  if (typeof value !== 'string') throw new SocialError('unknown');
  return value;
}

function time(row: Row, key: string): number {
  const parsed = Date.parse(text(row, key));
  if (Number.isNaN(parsed)) throw new SocialError('unknown');
  return parsed;
}

function optionalText(row: Row, key: string): string | null {
  const value = row[key];
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') throw new SocialError('unknown');
  return value;
}

function number(row: Row, key: string): number {
  const value = row[key];
  if (typeof value !== 'number') throw new SocialError('unknown');
  return value;
}

// The Medals of a Friend; an older server sends none.
function parseMedals(value: unknown): MedalInfo[] {
  if (value === undefined) return [];
  return rows(value).map((row) => ({ medalCode: text(row, 'medalCode'), nameFr: optionalText(row, 'nameFr'), nameEn: optionalText(row, 'nameEn'), earnedAt: time(row, 'earnedAt') }));
}

export function parseSnapshot(json: unknown): SocialSnapshot {
  if (!isRow(json)) throw new SocialError('unknown');
  const revision = number(json, 'revision');
  if (json.changed === false) return { changed: false, revision };
  if (typeof json.findable !== 'boolean') throw new SocialError('unknown');
  return {
    changed: true,
    revision,
    handle: text(json, 'handle'),
    avatar: optionalText(json, 'avatar'),
    findable: json.findable,
    acceptsHallRequests: json.acceptsHallRequests !== false,
    handleChangedAt: time(json, 'handleChangedAt'),
    friends: rows(json.friends).map((row): Friend => ({ userId: text(row, 'userId'), handle: text(row, 'handle'), avatar: optionalText(row, 'avatar'), since: time(row, 'since'), unread: number(row, 'unread'), lastMessageAt: row.lastMessageAt === null ? null : time(row, 'lastMessageAt'), medals: parseMedals(row.medals) })),
    incoming: rows(json.incoming).map((row): FriendRequest => ({ userId: text(row, 'userId'), handle: text(row, 'handle'), avatar: optionalText(row, 'avatar'), at: time(row, 'at') })),
    outgoing: rows(json.outgoing).map((row): FriendRequest => ({ userId: text(row, 'userId'), handle: text(row, 'handle'), avatar: optionalText(row, 'avatar'), at: time(row, 'at') })),
    elsewhere: [],
    offers: json.offers === undefined ? [] : rows(json.offers).map(parseOffer),
    blocked: rows(json.blocked).map((row): BlockedPlayer => ({ userId: text(row, 'userId'), handle: text(row, 'handle'), avatar: optionalText(row, 'avatar') })),
  };
}

export function parseMessages(json: unknown): Message[] {
  return rows(json).map((row): Message => {
    if (typeof row.fromMe !== 'boolean') throw new SocialError('unknown');
    return { id: number(row, 'id'), fromMe: row.fromMe, body: text(row, 'body'), at: time(row, 'at') };
  });
}

const OFFER_STATES: readonly TradeOfferState[] = ['open', 'accepted', 'refused', 'cancelled', 'expired', 'lapsed'];
const SLOTS: readonly TradeSlot[] = ['lot', 'payment'];

function parseLot(value: unknown): TradeLine[] {
  const lines = rows(value);
  if (lines.length < 1 || lines.length > TRADE_LIMITS.maxLines) throw new SocialError('unknown');
  return lines.map((line) => ({ item: text(line, 'item'), quantity: number(line, 'quantity') }));
}

function oneOf<T extends string>(row: Row, key: string, allowed: readonly T[]): T {
  const value = text(row, key);
  if (!allowed.includes(value as T)) throw new SocialError('unknown');
  return value as T;
}

function slotsOf(value: unknown): TradeSlot[] {
  if (!Array.isArray(value) || !value.every((slot) => SLOTS.includes(slot as TradeSlot))) throw new SocialError('unknown');
  return value as TradeSlot[];
}

function parseOffer(row: Row): TradeOffer {
  const claimable = slotsOf(row.claimable);
  const claimed = row.claimed === undefined ? [] : slotsOf(row.claimed);
  return {
    id: text(row, 'id'),
    role: oneOf(row, 'role', ['sender', 'recipient'] as const),
    cityId: optionalText(row, 'cityId'),
    peerId: text(row, 'peerId'),
    peerHandle: text(row, 'peerHandle'),
    peerAvatar: optionalText(row, 'peerAvatar'),
    lot: parseLot(row.lot),
    price: number(row, 'price'),
    state: oneOf(row, 'state', OFFER_STATES),
    createdAt: time(row, 'createdAt'),
    expiresAt: time(row, 'expiresAt'),
    claimDeadline: row.claimDeadline === null || row.claimDeadline === undefined ? null : time(row, 'claimDeadline'),
    claimable,
    claimed,
  };
}

export function parseTradeClaim(json: unknown): TradeClaim {
  if (!isRow(json)) throw new SocialError('unknown');
  const claim: TradeClaim = {
    offerId: text(json, 'offerId'),
    slot: oneOf(json, 'slot', SLOTS),
    effect: oneOf<TradeEffect>(json, 'effect', TRADE_EFFECTS),
    alreadyClaimed: json.alreadyClaimed === true,
  };
  if (json.lot !== null && json.lot !== undefined) claim.lot = parseLot(json.lot);
  if (json.urbs !== null && json.urbs !== undefined) claim.urbs = number(json, 'urbs');
  return claim;
}

export function parseGroups(json: unknown): GroupsSnapshot {
  if (!isRow(json)) throw new SocialError('unknown');
  const revision = number(json, 'revision');
  if (json.changed === false) return { changed: false, revision };
  return {
    changed: true,
    revision,
    groups: rows(json.groups).map((row): Group => ({
      id: text(row, 'id'),
      name: text(row, 'name'),
      creatorId: text(row, 'creatorId'),
      members: rows(row.members).map((member) => ({ userId: text(member, 'userId'), handle: text(member, 'handle'), avatar: optionalText(member, 'avatar') })),
      unread: number(row, 'unread'),
      lastMessageAt: row.lastMessageAt === null ? null : time(row, 'lastMessageAt'),
      lastMessageFrom: optionalText(row, 'lastMessageFrom'),
      lastMessagePreview: optionalText(row, 'lastMessagePreview'),
    })),
  };
}

export function parseGroupMessages(json: unknown): GroupMessage[] {
  return rows(json).map((row): GroupMessage => {
    if (typeof row.fromMe !== 'boolean') throw new SocialError('unknown');
    return {
      id: number(row, 'id'),
      fromMe: row.fromMe,
      senderId: text(row, 'senderId'),
      senderHandle: text(row, 'senderHandle'),
      senderAvatar: optionalText(row, 'senderAvatar'),
      body: text(row, 'body'),
      at: time(row, 'at'),
    };
  });
}
