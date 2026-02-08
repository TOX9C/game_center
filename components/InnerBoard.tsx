'use client';

import { InnerBoard as InnerBoardType, BoardWinner, Player } from '@/types/game';
import Cell from './Cell';
import styles from './InnerBoard.module.css';

interface InnerBoardProps {
    board: InnerBoardType;
    winner: BoardWinner;
    isActive: boolean;
    onCellClick: (row: number, col: number) => void;
    isGameOver: boolean;
}

export default function InnerBoard({ board, winner, isActive, onCellClick, isGameOver }: InnerBoardProps) {
    const isPlayable = isActive && winner === null && !isGameOver;

    return (
        <div className={`${styles.innerBoard} ${isActive ? styles.active : ''} ${winner ? styles.won : ''}`}>
            {winner && winner !== 'draw' && (
                <div className={`${styles.winnerOverlay} ${styles[winner.toLowerCase()]}`}>
                    <span className={styles.winnerMark}>{winner}</span>
                </div>
            )}
            {winner === 'draw' && (
                <div className={`${styles.winnerOverlay} ${styles.draw}`}>
                    <span className={styles.drawMark}>-</span>
                </div>
            )}
            <div className={styles.grid}>
                {board.map((row, rowIndex) =>
                    row.map((cell, colIndex) => (
                        <Cell
                            key={`${rowIndex}-${colIndex}`}
                            value={cell}
                            onClick={() => onCellClick(rowIndex, colIndex)}
                            isPlayable={isPlayable}
                        />
                    ))
                )}
            </div>
        </div>
    );
}
