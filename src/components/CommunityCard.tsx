import React from 'react';
import { ChevronRight, Lock } from 'lucide-react';
import type { Community } from '../types';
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
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${styles.card} ${onClick ? styles.cardInteractive : ''}`}
    >
      {showImage && (
        <div className={styles.imageTile} aria-hidden="true">
          <CategoryIcon icon={community.icon} size={30} />
        </div>
      )}

      <div className={styles.content}>
        <h3 className={styles.title}>{community.name}</h3>
        <p className={styles.meta}>
          {community.memberCount} members · {community.interest}
        </p>
        <p className={styles.nextEvent}>{community.nextEventSummary}</p>
        {matchedNote && <p className={styles.matched}>{matchedNote}</p>}
        <div className={styles.tagsRow}>
          {community.verified && <Tag kind="verified" label="Verified" />}
          {!community.isPublic && (
            <Tag kind="neutral" label="Private" showIcon={false} />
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
  return (
    <button type="button" onClick={onClick} className={styles.miniTile}>
      <div className={styles.miniTileImage} aria-hidden="true">
        <CategoryIcon icon={community.icon} size={30} />
      </div>
      <div className={styles.content}>
        <h3 className={styles.title}>{community.name}</h3>
        <p className={styles.meta}>{community.memberCount} members</p>
        <div className={styles.tagsRow}>
          {community.verified && <Tag kind="verified" label="Verified" />}
        </div>
      </div>
    </button>
  );
};
