// Deck of Cards API — Kart Çek, 21 Oyunu ve Yüksek/Alçak ekranlarının ortak türleri.
export const DECK_API = 'https://deckofcardsapi.com/api/deck';

export type Card = {
  code: string;
  image: string;
  value: string;
  suit: string;
};

export type DeckResponse = {
  success: boolean;
  deck_id: string;
  remaining: number;
};

export type DrawResponse = {
  success: boolean;
  cards: Card[];
  remaining: number;
};

export const suitNames: Record<string, string> = {
  HEARTS: 'Kupa',
  DIAMONDS: 'Karo',
  CLUBS: 'Sinek',
  SPADES: 'Maça',
};

export const valueNames: Record<string, string> = {
  ACE: 'As',
  KING: 'Papaz',
  QUEEN: 'Kız',
  JACK: 'Vale',
};

export function cardName(card: Card) {
  return `${suitNames[card.suit]} ${valueNames[card.value] ?? card.value}`;
}
