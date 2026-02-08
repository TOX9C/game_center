'use client';

import { GameState } from '@/types/game';
import styles from './GameStatus.module.css';

interface GameStatusProps {
    gameState: GameState;
    onReset: () => void;
}

export default function GameStatus({ gameState, onReset }: GameStatusProps) {
    const getStatusMessage = () => {
        if (gameState.gameWinner === 'draw') {
            return "It's a draw!";
        }
        if (gameState.gameWinner) {
            return `Player ${gameState.gameWinner} wins!`;
        }
        return `Player ${gameState.currentPlayer}'s turn`;
    };

    const getHintMessage = () => {
        if (gameState.isGameOver) return null;
        if (gameState.activeBoard === null) {
            return 'Play in any highlighted board';
        }
        return `Play in the highlighted board`;
    };

    return (
        <div className={styles.status}>
            <div className={styles.turnIndicator}>
                <div className={`${styles.playerIcon} ${styles[gameState.currentPlayer.toLowerCase()]} ${gameState.isGameOver ? styles.winner : ''}`}>
                    {gameState.gameWinner && gameState.gameWinner !== 'draw' ? gameState.gameWinner : gameState.currentPlayer}
                </div>
            </div>

            <div className={styles.messageContainer}>
                <h2 className={`${styles.message} ${gameState.isGameOver ? styles.gameOver : ''}`}>
                    {getStatusMessage()}
                </h2>
                {getHintMessage() && (
                    <p className={styles.hint}>{getHintMessage()}</p>
                )}
            </div>

            <button className={styles.resetButton} onClick={onReset}>
                <span className={styles.resetIcon}>↺</span>
                <span>New Game</span>
            </button>
        </div>
    );
}
