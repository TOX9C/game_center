import Link from 'next/link';
import styles from './page.module.css';

const games = [
  {
    id: 'super-tictactoe',
    name: 'Super Tic-Tac-Toe',
    description: 'Strategic 9x9 nested tic-tac-toe',
    players: '2 players',
  },
];

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Games</h1>
          <p className={styles.subtitle}>Select a game to play</p>
        </header>

        <div className={styles.gameGrid}>
          {games.map((game) => (
            <Link href={`/games/${game.id}`} key={game.id} className={styles.gameCard}>
              <h2 className={styles.gameName}>{game.name}</h2>
              <p className={styles.gameDescription}>{game.description}</p>
              <span className={styles.gamePlayers}>{game.players}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
