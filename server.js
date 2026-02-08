const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// Store active game rooms
const rooms = new Map();

function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

function createEmptyBoard() {
    return [
        [null, null, null],
        [null, null, null],
        [null, null, null],
    ];
}

function createInitialGameState() {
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
}

app.prepare().then(() => {
    const httpServer = createServer((req, res) => {
        const parsedUrl = parse(req.url, true);
        handle(req, res, parsedUrl);
    });

    const io = new Server(httpServer, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST'],
        },
    });

    io.on('connection', (socket) => {
        console.log('Client connected:', socket.id);

        // Create a new room
        socket.on('create-room', () => {
            let roomCode = generateRoomCode();
            while (rooms.has(roomCode)) {
                roomCode = generateRoomCode();
            }

            const room = {
                code: roomCode,
                players: [{ id: socket.id, role: 'X' }],
                gameState: createInitialGameState(),
                createdAt: Date.now(),
            };

            rooms.set(roomCode, room);
            socket.join(roomCode);
            socket.roomCode = roomCode;
            socket.playerRole = 'X';

            socket.emit('room-created', {
                roomCode,
                playerRole: 'X',
                gameState: room.gameState,
            });

            console.log(`Room ${roomCode} created by ${socket.id}`);
        });

        // Join existing room
        socket.on('join-room', (roomCode) => {
            const room = rooms.get(roomCode);

            if (!room) {
                socket.emit('join-error', 'Room not found');
                return;
            }

            if (room.players.length >= 2) {
                socket.emit('join-error', 'Room is full');
                return;
            }

            room.players.push({ id: socket.id, role: 'O' });
            socket.join(roomCode);
            socket.roomCode = roomCode;
            socket.playerRole = 'O';

            socket.emit('room-joined', {
                roomCode,
                playerRole: 'O',
                gameState: room.gameState,
            });

            // Notify both players game can start
            io.to(roomCode).emit('game-start', {
                gameState: room.gameState,
            });

            console.log(`Player ${socket.id} joined room ${roomCode}`);
        });

        // Handle game moves
        socket.on('make-move', (data) => {
            const { roomCode, move, newGameState } = data;
            const room = rooms.get(roomCode);

            if (!room) return;

            room.gameState = newGameState;

            // Broadcast to all players in the room
            socket.to(roomCode).emit('opponent-move', {
                move,
                gameState: newGameState,
            });
        });

        // Handle game reset
        socket.on('reset-game', (roomCode) => {
            const room = rooms.get(roomCode);
            if (!room) return;

            room.gameState = createInitialGameState();
            io.to(roomCode).emit('game-reset', {
                gameState: room.gameState,
            });
        });

        // Handle disconnection
        socket.on('disconnect', () => {
            console.log('Client disconnected:', socket.id);

            if (socket.roomCode) {
                const room = rooms.get(socket.roomCode);
                if (room) {
                    // Notify other player
                    socket.to(socket.roomCode).emit('opponent-disconnected');

                    // Remove player from room
                    room.players = room.players.filter((p) => p.id !== socket.id);

                    // Delete room if empty
                    if (room.players.length === 0) {
                        rooms.delete(socket.roomCode);
                        console.log(`Room ${socket.roomCode} deleted`);
                    }
                }
            }
        });
    });

    httpServer.listen(port, () => {
        console.log(`> Ready on http://${hostname}:${port}`);
    });
});
