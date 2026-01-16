
export interface Game {
  id: string;
  numbers: number[];
  timestamp: number;
}

export interface UserProfile {
  name: string;
}

export interface AISuggestion {
  numbers: number[];
  rationale: string;
}
