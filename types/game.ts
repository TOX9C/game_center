// Player types
export type Player = 'X' | 'O';
export type CellValue = Player | null;

// A single inner board (3x3 grid)
export type InnerBoard = CellValue[][];

// Winner of an inner board (null = no winner yet, 'draw' = full with no winner)
export type BoardWinner = Player | 'draw' | null;

// Position on a board
export interface Position {
  row: number;
  col: number;
}

// Full game state
export interface GameState {
  // 3x3 grid of inner boards (each inner board is 3x3)
  boards: InnerBoard[][];
  // Winner of each inner board
  boardWinners: BoardWinner[][];
  // Current player's turn
  currentPlayer: Player;
  // Which outer board is active (null = player can choose any)
  activeBoard: Position | null;
  // Overall game winner
  gameWinner: Player | 'draw' | null;
  // Game over flag
  isGameOver: boolean;
}

// Move made by a player
export interface Move {
  outerRow: number;
  outerCol: number;
  innerRow: number;
  innerCol: number;
}
