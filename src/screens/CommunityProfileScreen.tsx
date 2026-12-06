import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Check, Flag, MessageSquare, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translateInterest } from '../i18n/translations';
import { Header } from '../components/Header';
import { CategoryIcon } from '../components/CategoryIcon';
import { Tag } from '../components/Tag';
import { Button } from '../components/Button';
import { EventCard } from '../components/EventCard';
import { ListRow } from '../components/ListRow';
import { InputField } from '../components/InputField';
import { Dialog, StateBlock } from '../components/Feedback';
import { TabBar } from '../components/TabBar';

export const CommunityProfileScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    communities,
    events,
    joinedCommunityIds,
    pendingCommunityIds,
    joinCommunity,
    leaveCommunity,
    setPendingJoinAction,
    submitReportOrSupport,
    showToast,
    language,
    t,
  } = useApp();

  const community = useMemo(() => communities.find((c) => c.id === id), [communities, id]);
  const upcomingEvents = useMemo(
    () => events.filter((e) => e.communityId === id && e.status === 'upcoming'),
    [events, id]
  );

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportError, setReportError] = useState('');
  const [membersDialogOpen, setMembersDialogOpen] = useState(false);
  const [discussionDialogOpen, setDiscussionDialogOpen] = useState(false);

  if (!community) {
    return (
      <>
        <Header variant="back" />
        <div className="screen-scroll">
          <main className="screen-body with-tabbar">
            <StateBlock
              kind="error"
              title="Community not found"
              body="This community may have been removed."
              primaryLabel={t('communities')}
              onPrimary={() => navigate('/communities')}
            />
          </main>
        </div>
        <TabBar />
      </>
    );
  }

  const isJoined = joinedCommunityIds.includes(community.id);
  const isPending = pendingCommunityIds.includes(community.id);

  const handleJoinAction = () => {
    if (isJoined) {
      leaveCommunity(community.id);
      return;
    }
    if (isPending) {
      showToast('info', 'Request sent. The organizer will review it.');
      return;
    }
    const result = joinCommunity(community.id);
    if (result === 'needs_auth') {
      setPendingJoinAction({
        communityId: community.id,
        returnTo: location.pathname,
      });
      navigate('/signup', { state: { from: location.pathname } });
    }
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim()) {
      setReportError('Please enter a short reason.');
      return;
    }
    void submitReportOrSupport('report_community', community.name, reportReason.trim());
    setReportOpen(false);
    setReportReason('');
    setReportError('');
    showToast('success', 'Report submitted. Our team will review it.');
  };

  return (
    <>
      <Header variant="back" />
      <div className="screen-scroll">
        <div
          style={{
            position: 'relative',
            height: 156,
            minHeight: 156,
            background: 'var(--gradient-brand)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottomLeftRadius: 28,
            borderBottomRightRadius: 28,
            overflow: 'hidden',
          }}
          aria-hidden="true"
        >
          {community.image && (
            <img
              src={community.image}
              alt=""
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          )}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(11,66,230,0.35) 0%, rgba(4,30,117,0.82) 100%)',
            }}
          />
          <div
            style={{
              position: 'relative',
              zIndex: 1,
              width: 64,
              height: 64,
              borderRadius: 20,
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              border: '1.5px solid rgba(166, 255, 0, 0.75)',
              color: '#A6FF00',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CategoryIcon icon={community.icon} size={32} />
          </div>
        </div>

        <main className="screen-body with-tabbar">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h1 className="type-h1">{community.name}</h1>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {community.verified && <Tag kind="verified" label={t('verifiedTag')} />}
              <Tag
                kind="neutral"
                label={translateInterest(language, community.interest)}
                showIcon={false}
              />
              <Tag
                kind="neutral"
                label={community.isPublic ? t('publicTag') : t('privateTag')}
                showIcon={false}
              />
            </div>

            <p className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
              {t('membersCount', { count: community.memberCount })} ·{' '}
              {t('organizerLabel', { name: community.organizerName })}
            </p>
          </div>

          <p className="type-body" style={{ color: 'var(--color-text)' }}>
            {community.about}
          </p>

          {isJoined ? (
            <Button
              variant="secondary"
              fullWidth
              icon={<Check size={18} strokeWidth={2.4} />}
              onClick={handleJoinAction}
            >
              {t('joined')}
            </Button>
          ) : isPending ? (
            <Button variant="secondary" fullWidth disabled>
              {t('requestSent')}
            </Button>
          ) : (
            <Button variant="lime" fullWidth onClick={handleJoinAction}>
              {community.isPublic ? t('join') : t('requestToJoin')}
            </Button>
          )}

          <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 className="type-h2">
              {t('upcomingEvents')} ({upcomingEvents.length})
            </h2>
            {upcomingEvents.length === 0 ? (
              <p className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                No upcoming events scheduled yet.
              </p>
            ) : (
              upcomingEvents.map((ev) => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  onClick={() => navigate(`/events/${ev.id}`)}
                />
              ))
            )}
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <ListRow
              label={t('membersCount', { count: community.memberCount })}
              icon={<Users size={20} strokeWidth={2} />}
              onClick={() => setMembersDialogOpen(true)}
            />
            <ListRow
              label={t('discussion')}
              subtitle={t('discussionSub')}
              icon={<MessageSquare size={20} strokeWidth={2} />}
              onClick={() => setDiscussionDialogOpen(true)}
            />
          </div>

          <button
            type="button"
            className="link-action"
            onClick={() => setReportOpen((v) => !v)}
            style={{ alignSelf: 'flex-start', gap: 6 }}
          >
            <Flag size={16} strokeWidth={2} aria-hidden="true" />
            <span>{t('reportCommunity')}</span>
          </button>

          {reportOpen && (
            <form
              onSubmit={handleReportSubmit}
              style={{
                background: 'var(--color-surface)',
                borderRadius: 20,
                padding: 16,
                boxShadow: 'var(--shadow-card)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <InputField
                label="Why are you reporting this community?"
                placeholder="e.g. Spam, misleading details, or unsafe conduct"
                value={reportReason}
                onChange={(val) => {
                  setReportReason(val);
                  if (reportError) setReportError('');
                }}
                error={reportError}
                multiline
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <Button type="submit" variant="primary" compact fullWidth>
                  {t('submitReport')}
                </Button>
                <Button
                  variant="text"
                  compact
                  onClick={() => {
                    setReportOpen(false);
                    setReportError('');
                  }}
                >
                  {t('cancel')}
                </Button>
              </div>
            </form>
          )}
        </main>
      </div>

      <Dialog
        open={membersDialogOpen}
        title={t('membersCount', { count: community.memberCount })}
        body={`Organizer: ${community.organizerName}. Active members include Hamza Raza, Bilal Tariq, Ayesha Siddiqui, and ${Math.max(0, community.memberCount - 4)} more.`}
        primaryLabel="Close"
        secondaryLabel=""
        onPrimary={() => setMembersDialogOpen(false)}
        onClose={() => setMembersDialogOpen(false)}
      />

      <Dialog
        open={discussionDialogOpen}
        title={t('discussion')}
        body={`${community.organizerName}: Welcome everyone! Check the upcoming events list above to reserve your seat early.`}
        primaryLabel="Got it"
        secondaryLabel=""
        onPrimary={() => setDiscussionDialogOpen(false)}
        onClose={() => setDiscussionDialogOpen(false)}
      />

      <TabBar />
    </>
  );
};
