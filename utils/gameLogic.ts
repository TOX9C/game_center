import { CellValue, InnerBoard, BoardWinner, GameState, Move, Player, Position } from '@/types/game';

// Check if three values are the same and not null
const checkLine = (a: CellValue, b: CellValue, c: CellValue): Player | null => {
    if (a && a === b && b === c) {
        return a;
    }
    return null;
};

// Check winner of a 3x3 board
export const checkBoardWinner = (board: InnerBoard): BoardWinner => {
    // Check rows
    for (let i = 0; i < 3; i++) {
        const winner = checkLine(board[i][0], board[i][1], board[i][2]);
        if (winner) return winner;
    }

    // Check columns
    for (let i = 0; i < 3; i++) {
        const winner = checkLine(board[0][i], board[1][i], board[2][i]);
        if (winner) return winner;
    }

    // Check diagonals
    const diag1 = checkLine(board[0][0], board[1][1], board[2][2]);
    if (diag1) return diag1;

    const diag2 = checkLine(board[0][2], board[1][1], board[2][0]);
    if (diag2) return diag2;

    // Check for draw (board full)
    const isFull = board.every(row => row.every(cell => cell !== null));
    if (isFull) return 'draw';

    return null;
};

// Check if a board is playable (not won and has empty cells)
export const isBoardPlayable = (board: InnerBoard, winner: BoardWinner): boolean => {
    if (winner !== null) return false;
    return board.some(row => row.some(cell => cell === null));
};

// Create initial empty game state
export const createInitialState = (): GameState => {
    const createEmptyBoard = (): InnerBoard => [
        [null, null, null],
        [null, null, null],
        [null, null, null],
    ];

    return {
        boards: [
            [createEmptyBoard(), createEmptyBoard(), createEmptyBoard()],
            [createEmptyBoard(), createEmptyBoard(), createEmptyBoard()],
            [createEmptyBoard(), createEmptyBoard(), createEmptyBoard()],
        ],
        boardWinners: [
            [null, null, null],
            [null, null, null],
            [null, null, null],
        ],
        currentPlayer: 'X',
        activeBoard: null,
        gameWinner: null,
        isGameOver: false,
    };
};

// Check if a move is valid
export const isValidMove = (state: GameState, move: Move): boolean => {
    const { outerRow, outerCol, innerRow, innerCol } = move;

    // Game already over
    if (state.isGameOver) return false;

    // Check bounds
    if (outerRow < 0 || outerRow > 2 || outerCol < 0 || outerCol > 2) return false;
    if (innerRow < 0 || innerRow > 2 || innerCol < 0 || innerCol > 2) return false;

    // Check if the outer board is correct
    if (state.activeBoard !== null) {
        if (state.activeBoard.row !== outerRow || state.activeBoard.col !== outerCol) {
            return false;
        }
    }

    // Check if the inner board is playable
    const innerBoard = state.boards[outerRow][outerCol];
    const boardWinner = state.boardWinners[outerRow][outerCol];
    if (!isBoardPlayable(innerBoard, boardWinner)) return false;

    // Check if the cell is empty
    if (innerBoard[innerRow][innerCol] !== null) return false;

    return true;
};

// Get the next active board based on the move
export const getNextActiveBoard = (
    state: GameState,
    innerRow: number,
    innerCol: number
): Position | null => {
    const targetBoard = state.boards[innerRow][innerCol];
    const targetWinner = state.boardWinners[innerRow][innerCol];

    // If the target board is playable, that's the active board
    if (isBoardPlayable(targetBoard, targetWinner)) {
        return { row: innerRow, col: innerCol };
    }

    // Otherwise, player can choose any playable board
    return null;
};

// Make a move and return new state
export const makeMove = (state: GameState, move: Move): GameState => {
    if (!isValidMove(state, move)) {
        return state;
    }

    const { outerRow, outerCol, innerRow, innerCol } = move;
    const newState = JSON.parse(JSON.stringify(state)) as GameState;

    // Place the mark
    newState.boards[outerRow][outerCol][innerRow][innerCol] = state.currentPlayer;

    // Check if this inner board is now won
    const innerWinner = checkBoardWinner(newState.boards[outerRow][outerCol]);
    newState.boardWinners[outerRow][outerCol] = innerWinner;

    // Check if the overall game is won
    const gameWinner = checkBoardWinner(newState.boardWinners as CellValue[][]);
    if (gameWinner) {
        newState.gameWinner = gameWinner === 'draw' ? 'draw' : gameWinner;
        newState.isGameOver = true;
    }

    // Determine next active board
    newState.activeBoard = getNextActiveBoard(newState, innerRow, innerCol);

    // Switch player
    newState.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';

    return newState;
};

// Check if any board is playable
export const hasPlayableBoard = (state: GameState): boolean => {
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (isBoardPlayable(state.boards[i][j], state.boardWinners[i][j])) {
                return true;
            }
        }
    }
    return false;
};
