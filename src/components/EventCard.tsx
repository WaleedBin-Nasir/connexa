import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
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
  const { t } = useApp();
  const isFull = event.seatsLeft <= 0 && event.status === 'upcoming';
  const isFree = event.priceRs === 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${styles.card} ${onClick ? styles.cardInteractive : ''} stagger-card`}
    >
      {event.image ? (
        <div className={styles.imageTile} style={{ width: 68, height: 68 }} aria-hidden="true">
          <img src={event.image} alt="" className={styles.tileImg} loading="lazy" />
          <span
            style={{
              position: 'absolute',
              bottom: 3,
              insetInlineStart: 3,
              padding: '2px 6px',
              borderRadius: 7,
              background: 'rgba(10, 20, 56, 0.84)',
              color: '#A6FF00',
              fontSize: 10,
              fontWeight: 800,
              lineHeight: '13px',
            }}
          >
            {event.dayLabel} {event.monthLabel}
          </span>
        </div>
      ) : (
        <div className={styles.dateBlock} aria-hidden="true">
          <span className={styles.dateDay}>{event.dayLabel}</span>
          <span className={styles.dateMonth}>{event.monthLabel}</span>
        </div>
      )}

      <div className={styles.content}>
        <h3 className={styles.title}>{event.title}</h3>
        <p className={styles.meta}>{event.shortMetaDisplay}</p>
        {matchedNote && <p className={styles.matched}>{matchedNote}</p>}
        <div className={styles.tagsRow}>
          {isFree ? (
            <Tag kind="success" label={t('free')} />
          ) : (
            <Tag kind="info" label={`Rs ${event.priceRs}`} showIcon={false} />
          )}
          {!hideSeatsTag &&
            event.status === 'upcoming' &&
            (isFull ? (
              <Tag kind="full" label={t('eventFull')} />
            ) : (
              <Tag kind="warning" label={t('seatsLeft', { count: event.seatsLeft })} />
            ))}
          {event.status === 'ended' && (
            <Tag kind="neutral" label={t('ended')} showIcon={false} />
          )}
        </div>
      </div>

      <ChevronRight size={20} strokeWidth={2} className={styles.chevron} aria-hidden="true" />
    </button>
  );
};
