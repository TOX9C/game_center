'use client';

import { GameState, Move } from '@/types/game';
import InnerBoard from './InnerBoard';
import styles from './GameBoard.module.css';

interface GameBoardProps {
    gameState: GameState;
    onMove: (move: Move) => void;
}

export default function GameBoard({ gameState, onMove }: GameBoardProps) {
    const handleCellClick = (outerRow: number, outerCol: number, innerRow: number, innerCol: number) => {
        onMove({ outerRow, outerCol, innerRow, innerCol });
    };

    const isOuterBoardActive = (row: number, col: number): boolean => {
        if (gameState.isGameOver) return false;
        if (gameState.activeBoard === null) {
            // Any playable board is valid
            return gameState.boardWinners[row][col] === null;
        }
        return gameState.activeBoard.row === row && gameState.activeBoard.col === col;
    };

    return (
        <div className={styles.gameBoard}>
            <div className={styles.outerGrid}>
                {gameState.boards.map((row, rowIndex) =>
                    row.map((board, colIndex) => (
                        <InnerBoard
                            key={`${rowIndex}-${colIndex}`}
                            board={board}
                            winner={gameState.boardWinners[rowIndex][colIndex]}
                            isActive={isOuterBoardActive(rowIndex, colIndex)}
                            isGameOver={gameState.isGameOver}
                            onCellClick={(innerRow, innerCol) =>
                                handleCellClick(rowIndex, colIndex, innerRow, innerCol)
                            }
                        />
                    ))
                )}
            </div>
        </div>
    );
}
