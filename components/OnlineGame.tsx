'use client';

import { useState, useEffect, useCallback } from 'react';
import { GameState, Move, Player } from '@/types/game';
import { createInitialState, makeMove, isValidMove } from '@/utils/gameLogic';
import { connectSocket, disconnectSocket } from '@/lib/socket';
import GameBoard from './GameBoard';
import GameStatus from './GameStatus';
import styles from './OnlineGame.module.css';

type ConnectionStatus = 'connecting' | 'creating' | 'waiting' | 'joining' | 'playing' | 'disconnected';

interface OnlineGameProps {
    initialRoom: string | null;
    onBack: () => void;
}

export default function OnlineGame({ initialRoom, onBack }: OnlineGameProps) {
    const [status, setStatus] = useState<ConnectionStatus>('connecting');
    const [roomCode, setRoomCode] = useState<string>('');
    const [inputCode, setInputCode] = useState<string>(initialRoom || '');
    const [playerRole, setPlayerRole] = useState<Player | null>(null);
    const [gameState, setGameState] = useState<GameState>(createInitialState());
    const [error, setError] = useState<string>('');
    const [opponentDisconnected, setOpponentDisconnected] = useState(false);

    useEffect(() => {
        const socket = connectSocket();

        socket.on('connect', () => {
            setStatus(initialRoom ? 'joining' : 'creating');
            setError('');

            if (initialRoom) {
                socket.emit('join-room', initialRoom);
            }
        });

        socket.on('room-created', (data) => {
            setRoomCode(data.roomCode);
            setPlayerRole(data.playerRole);
            setGameState(data.gameState);
            setStatus('waiting');
        });

        socket.on('room-joined', (data) => {
            setRoomCode(data.roomCode);
            setPlayerRole(data.playerRole);
            setGameState(data.gameState);
        });

        socket.on('join-error', (message) => {
            setError(message);
            setStatus('creating');
        });

        socket.on('game-start', (data) => {
            setGameState(data.gameState);
            setStatus('playing');
            setOpponentDisconnected(false);
        });

        socket.on('opponent-move', (data) => {
            setGameState(data.gameState);
        });

        socket.on('game-reset', (data) => {
            setGameState(data.gameState);
        });

        socket.on('opponent-disconnected', () => {
            setOpponentDisconnected(true);
        });

        socket.on('disconnect', () => {
            setStatus('disconnected');
        });

        return () => {
            socket.off('connect');
            socket.off('room-created');
            socket.off('room-joined');
            socket.off('join-error');
            socket.off('game-start');
            socket.off('opponent-move');
            socket.off('game-reset');
            socket.off('opponent-disconnected');
            socket.off('disconnect');
            disconnectSocket();
        };
    }, [initialRoom]);

    const createRoom = useCallback(() => {
        const socket = connectSocket();
        setStatus('creating');
        socket.emit('create-room');
    }, []);

    const joinRoom = useCallback(() => {
        if (!inputCode.trim()) {
            setError('Please enter a room code');
            return;
        }
        const socket = connectSocket();
        setError('');
        socket.emit('join-room', inputCode.toUpperCase());
    }, [inputCode]);

    const handleMove = useCallback((move: Move) => {
        if (!playerRole || gameState.currentPlayer !== playerRole) return;
        if (!isValidMove(gameState, move)) return;

        const newState = makeMove(gameState, move);
        setGameState(newState);

        const socket = connectSocket();
        socket.emit('make-move', {
            roomCode,
            move,
            newGameState: newState,
        });
    }, [gameState, playerRole, roomCode]);

    const handleReset = useCallback(() => {
        const socket = connectSocket();
        socket.emit('reset-game', roomCode);
    }, [roomCode]);

    const getInviteUrl = () => {
        if (typeof window === 'undefined') return '';
        return `${window.location.origin}/games/super-tictactoe?room=${roomCode}`;
    };

    const copyInviteLink = () => {
        navigator.clipboard.writeText(getInviteUrl());
    };

    // Connecting state
    if (status === 'connecting') {
        return (
            <div className={styles.container}>
                <button className={styles.backButton} onClick={onBack}>← Back</button>
                <div className={styles.centerBox}>
                    <p className={styles.statusText}>Connecting...</p>
                </div>
            </div>
        );
    }

    // Disconnected state
    if (status === 'disconnected') {
        return (
            <div className={styles.container}>
                <button className={styles.backButton} onClick={onBack}>← Back</button>
                <div className={styles.centerBox}>
                    <p className={styles.statusText}>Disconnected from server</p>
                    <button className={styles.button} onClick={() => window.location.reload()}>
                        Reconnect
                    </button>
                </div>
            </div>
        );
    }

    // Create or Join room state
    if (status === 'creating' || status === 'joining') {
        return (
            <div className={styles.container}>
                <button className={styles.backButton} onClick={onBack}>← Back</button>
                <div className={styles.centerBox}>
                    <h2 className={styles.title}>Online Game</h2>

                    <div className={styles.optionGroup}>
                        <button className={styles.button} onClick={createRoom}>
                            Create New Game
                        </button>
                    </div>

                    <div className={styles.divider}>or</div>

                    <div className={styles.optionGroup}>
                        <label className={styles.label}>Join with code</label>
                        <input
                            type="text"
                            className={styles.input}
                            placeholder="Enter room code"
                            value={inputCode}
                            onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                            maxLength={6}
                        />
                        <button className={styles.button} onClick={joinRoom}>
                            Join Game
                        </button>
                    </div>

                    {error && <p className={styles.error}>{error}</p>}
                </div>
            </div>
        );
    }

    // Waiting for opponent
    if (status === 'waiting') {
        return (
            <div className={styles.container}>
                <button className={styles.backButton} onClick={onBack}>← Back</button>
                <div className={styles.centerBox}>
                    <h2 className={styles.title}>Waiting for opponent</h2>

                    <div className={styles.roomInfo}>
                        <p className={styles.label}>Room Code</p>
                        <p className={styles.roomCode}>{roomCode}</p>
                    </div>

                    <div className={styles.shareBox}>
                        <p className={styles.label}>Share this link</p>
                        <div className={styles.linkRow}>
                            <input
                                type="text"
                                className={styles.input}
                                value={getInviteUrl()}
                                readOnly
                            />
                            <button className={styles.copyButton} onClick={copyInviteLink}>
                                Copy
                            </button>
                        </div>
                    </div>

                    <p className={styles.hint}>You are Player X</p>
                </div>
            </div>
        );
    }

    // Playing state
    const isMyTurn = gameState.currentPlayer === playerRole;

    return (
        <div className={styles.container}>
            <button className={styles.backButton} onClick={onBack}>← Back</button>

            <header className={styles.header}>
                <h1 className={styles.gameTitle}>Super Tic-Tac-Toe</h1>
                <div className={styles.gameInfo}>
                    <span className={styles.roomLabel}>Room: {roomCode}</span>
                    <span className={styles.roleLabel}>You are {playerRole}</span>
                </div>
            </header>

            {opponentDisconnected && (
                <div className={styles.warning}>
                    Opponent disconnected. Waiting for them to reconnect...
                </div>
            )}

            <div className={styles.turnStatus}>
                {gameState.isGameOver ? (
                    <p className={styles.turnText}>
                        {gameState.gameWinner === 'draw'
                            ? "It's a draw!"
                            : gameState.gameWinner === playerRole
                                ? 'You win!'
                                : 'You lose!'}
                    </p>
                ) : (
                    <p className={`${styles.turnText} ${isMyTurn ? styles.yourTurn : ''}`}>
                        {isMyTurn ? 'Your turn' : "Opponent's turn"}
                    </p>
                )}
            </div>

            <GameBoard gameState={gameState} onMove={handleMove} />

            <div className={styles.actions}>
                <button className={styles.resetButton} onClick={handleReset}>
                    New Game
                </button>
            </div>
        </div>
    );
}
