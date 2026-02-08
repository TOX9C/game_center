'use client';

import { CellValue, Player } from '@/types/game';
import styles from './Cell.module.css';

interface CellProps {
    value: CellValue;
    onClick: () => void;
    isPlayable: boolean;
    isWinningCell?: boolean;
}

export default function Cell({ value, onClick, isPlayable, isWinningCell }: CellProps) {
    const handleClick = () => {
        if (isPlayable && value === null) {
            onClick();
        }
    };

    return (
        <button
            className={`${styles.cell} ${value ? styles[value.toLowerCase()] : ''} ${isPlayable && !value ? styles.playable : ''} ${isWinningCell ? styles.winning : ''}`}
            onClick={handleClick}
            disabled={!isPlayable || value !== null}
            aria-label={value ? `Cell marked ${value}` : 'Empty cell'}
        >
            {value && <span className={styles.mark}>{value}</span>}
        </button>
    );
}
