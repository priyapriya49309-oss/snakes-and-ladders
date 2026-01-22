
export type PlayerId = number;

export interface Player {
  id: PlayerId;
  name: string;
  position: number;
  color: string;
  isAI: boolean;
}

export interface GameState {
  players: Player[];
  currentPlayerIndex: number;
  winner: Player | null;
  history: string[];
  lastRoll: number | null;
  commentary: string;
  isRolling: boolean;
}

export interface BoardConfig {
  snakes: Record<number, number>;
  ladders: Record<number, number>;
}
