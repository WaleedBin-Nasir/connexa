import React from 'react';
import { ChevronRight } from 'lucide-react';
import type { ConnexaEvent } from '../types';
import { Tag } from './Tag';
import styles from './Cards.module.css';

export interface EventCardProps {
  event: ConnexaEvent;
  onClick?: () => void;
  matchedNote?: string;
  hideSeatsTag?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onClick,
  matchedNote,
  hideSeatsTag = false,
}) => {
  const isFull = event.seatsLeft <= 0 && event.status === 'upcoming';
  const isFree = event.priceRs === 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${styles.card} ${onClick ? styles.cardInteractive : ''}`}
    >
      <div className={styles.dateBlock} aria-hidden="true">
        <span className={styles.dateDay}>{event.dayLabel}</span>
        <span className={styles.dateMonth}>{event.monthLabel}</span>
      </div>

      <div className={styles.content}>
        <h3 className={styles.title}>{event.title}</h3>
        <p className={styles.meta}>{event.shortMetaDisplay}</p>
        {matchedNote && <p className={styles.matched}>{matchedNote}</p>}
        <div className={styles.tagsRow}>
          {isFree ? (
            <Tag kind="success" label="Free" />
          ) : (
            <Tag kind="info" label={`Rs ${event.priceRs}`} showIcon={false} />
          )}
          {!hideSeatsTag && event.status === 'upcoming' && (
            isFull ? (
              <Tag kind="full" label="Event full" />
            ) : (
              <Tag kind="warning" label={`${event.seatsLeft} seats left`} />
            )
          )}
          {event.status === 'ended' && <Tag kind="neutral" label="Ended" showIcon={false} />}
        </div>
      </div>

      <ChevronRight size={20} strokeWidth={2} className={styles.chevron} aria-hidden="true" />
    </button>
  );
};
