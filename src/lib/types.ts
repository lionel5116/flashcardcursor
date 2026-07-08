export interface Deck {
  id: number;
  owner_clerk_id: string;
  title: string;
  description: string | null;
  card_count: number;
  created_at: string;
  updated_at: string;
}

export interface Flashcard {
  id: number;
  deck_id: number;
  front: string;
  back: string;
  created_at: string;
  updated_at: string;
}
