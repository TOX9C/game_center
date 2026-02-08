'use client';

import { Suspense } from 'react';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { GameState, Move } from '@/types/game';
import { createInitialState, makeMove, isValidMove } from '@/utils/gameLogic';
import GameBoard from '@/components/GameBoard';
import GameStatus from '@/components/GameStatus';
import OnlineGame from '@/components/OnlineGame';
import styles from './page.module.css';

type GameMode = 'select' | 'local' | 'online';

function GameContent() {
    const searchParams = useSearchParams();
    const roomFromUrl = searchParams.get('room');

    const [mode, setMode] = useState<GameMode>(roomFromUrl ? 'online' : 'select');
    const [gameState, setGameState] = useState<GameState>(createInitialState());

    const handleMove = (move: Move) => {
        if (isValidMove(gameState, move)) {
            const newState = makeMove(gameState, move);
            setGameState(newState);
        }
    };

    const handleReset = () => {
        setGameState(createInitialState());
    };

    const handleBack = () => {
        setMode('select');
        setGameState(createInitialState());
    };

    // Mode selection screen
    if (mode === 'select') {
        return (
            <div className={styles.container}>
                <Link href="/" className={styles.backLink}>← Back to Games</Link>

                <header className={styles.header}>
                    <h1 className={styles.title}>Super Tic-Tac-Toe</h1>
                    <p className={styles.subtitle}>Choose how to play</p>
                </header>

                <div className={styles.modeGrid}>
                    <button className={styles.modeCard} onClick={() => setMode('local')}>
                        <span className={styles.modeIcon}>👥</span>
                        <h2 className={styles.modeName}>Local</h2>
                        <p className={styles.modeDescription}>Two players, one device</p>
                    </button>

                    <button className={styles.modeCard} onClick={() => setMode('online')}>
                        <span className={styles.modeIcon}>🌐</span>
                        <h2 className={styles.modeName}>Online</h2>
                        <p className={styles.modeDescription}>Play with someone remotely</p>
                    </button>
                </div>

                <details className={styles.rules}>
                    <summary className={styles.rulesSummary}>How to Play</summary>
                    <div className={styles.rulesContent}>
                        <p>🎯 Win three inner boards in a row to win</p>
                        <p>📍 Your move determines which board your opponent plays next</p>
                        <p>🔓 If sent to a won/full board, play anywhere</p>
                    </div>
                </details>
            </div>
        );
    }

    // Online mode
    if (mode === 'online') {
        return <OnlineGame initialRoom={roomFromUrl} onBack={handleBack} />;
    }

    // Local mode
    return (
        <div className={styles.container}>
            <button className={styles.backButton} onClick={handleBack}>← Back</button>

            <header className={styles.header}>
                <h1 className={styles.title}>Super Tic-Tac-Toe</h1>
                <span className={styles.modeLabel}>Local Game</span>
            </header>

            <GameStatus gameState={gameState} onReset={handleReset} />
            <GameBoard gameState={gameState} onMove={handleMove} />
        </div>
    );
}

export default function SuperTicTacToe() {
    return (
        <main className={styles.main}>
            <Suspense fallback={<div className={styles.loading}>Loading...</div>}>
                <GameContent />
            </Suspense>
        </main>
    );
}
