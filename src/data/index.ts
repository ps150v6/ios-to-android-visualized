import type { VisualCard, VisualDeck, VisualRosettaCard } from '../types';
import { DECKS_PART_1 } from './decksPart1';
import { DECKS_PART_2 } from './decksPart2';
import { VISUAL_ROSETTA } from './rosettaCards';

export const ALL_DECKS: VisualDeck[] = [...DECKS_PART_1, ...DECKS_PART_2].sort(
  (a, b) => a.number - b.number
);

export const ALL_CARDS: VisualCard[] = ALL_DECKS.flatMap((deck) => deck.cards);

export { VISUAL_ROSETTA };

export function getDeckById(deckId: string): VisualDeck | undefined {
  return ALL_DECKS.find((deck) => deck.id === deckId);
}

export function getCardIndexInDeck(deck: VisualDeck, cardId?: string): number {
  if (!cardId) return 0;
  const idx = deck.cards.findIndex((c) => c.id === cardId);
  return idx >= 0 ? idx : 0;
}

export function getTotalVisualCount(): number {
  return ALL_CARDS.length;
}

export const ROSETTA_CATEGORIES: VisualRosettaCard['category'][] = [
  'Language',
  'Lifecycle',
  'UI & Layout',
  'State',
  'Concurrency',
  'Navigation',
  'Views & Interop',
  'Architecture & DI',
  'Testing & Build',
];
