import React from 'react';
import { ChevronRight, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Community } from '../types';
import { translateInterest } from '../i18n/translations';
import { CategoryIcon } from './CategoryIcon';
import { Tag } from './Tag';
import styles from './Cards.module.css';

export interface CommunityCardProps {
  community: Community;
  onClick?: () => void;
  showImage?: boolean;
  matchedNote?: string;
  statusTag?: { kind: 'info' | 'success'; label: string };
}

export const CommunityCard: React.FC<CommunityCardProps> = ({
  community,
  onClick,
  showImage = true,
  matchedNote,
  statusTag,
}) => {
  const { language, t } = useApp();

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${styles.card} ${onClick ? styles.cardInteractive : ''} stagger-card`}
    >
      {showImage && (
        <div className={styles.imageTile} aria-hidden="true">
          {community.image ? (
            <>
              <img src={community.image} alt="" className={styles.tileImg} loading="lazy" />
              <span className={styles.tileBadge}>
                <CategoryIcon icon={community.icon} size={14} />
              </span>
            </>
          ) : (
            <CategoryIcon icon={community.icon} size={30} />
          )}
        </div>
      )}

      <div className={styles.content}>
        <h3 className={styles.title}>{community.name}</h3>
        <p className={styles.meta}>
          {t('membersCount', { count: community.memberCount })} ·{' '}
          {translateInterest(language, community.interest)}
        </p>
        <p className={styles.nextEvent}>{community.nextEventSummary}</p>
        {matchedNote && <p className={styles.matched}>{matchedNote}</p>}
        <div className={styles.tagsRow}>
          {community.verified && <Tag kind="verified" label={t('verifiedTag')} />}
          {!community.isPublic && (
            <Tag kind="neutral" label={t('privateTag')} showIcon={false} />
          )}
          {statusTag && <Tag kind={statusTag.kind} label={statusTag.label} />}
        </div>
      </div>

      {!community.isPublic && !statusTag && (
        <Lock size={16} strokeWidth={2} className={styles.chevron} aria-hidden="true" />
      )}
      <ChevronRight size={20} strokeWidth={2} className={styles.chevron} aria-hidden="true" />
    </button>
  );
};

export const CommunityMiniTile: React.FC<{ community: Community; onClick: () => void }> = ({
  community,
  onClick,
}) => {
  const { t } = useApp();

  return (
    <button type="button" onClick={onClick} className={`${styles.miniTile} stagger-card`}>
      <div className={styles.miniTileImage} aria-hidden="true">
        {community.image ? (
          <>
            <img src={community.image} alt="" className={styles.tileImg} loading="lazy" />
            <span className={styles.tileBadge}>
              <CategoryIcon icon={community.icon} size={14} />
            </span>
          </>
        ) : (
          <CategoryIcon icon={community.icon} size={30} />
        )}
      </div>
      <div className={styles.content}>
        <h3 className={styles.title}>{community.name}</h3>
        <p className={styles.meta}>{t('membersCount', { count: community.memberCount })}</p>
        <div className={styles.tagsRow}>
          {community.verified && <Tag kind="verified" label={t('verifiedTag')} />}
        </div>
      </div>
    </button>
  );
};
