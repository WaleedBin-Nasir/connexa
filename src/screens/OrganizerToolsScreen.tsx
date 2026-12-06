import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_INTERESTS } from '../data/constants';
import { translateInterest } from '../i18n/translations';
import { Header, HeroStrip } from '../components/Header';
import { Button } from '../components/Button';
import { CommunityCard } from '../components/CommunityCard';
import { InputField } from '../components/InputField';
import { SegmentedControl } from '../components/SegmentedControl';
import { Dialog, StateBlock } from '../components/Feedback';
import type { Interest } from '../types';

export const OrganizerToolsScreen: React.FC = () => {
  const navigate = useNavigate();
  const {
    currentUser,
    events,
    communities,
    cancelEventAsOrganizer,
    createCommunity,
    showToast,
    language,
    t,
  } = useApp();

  const [cancelEventId, setCancelEventId] = useState<string | null>(null);
  const [participantsEventId, setParticipantsEventId] = useState<string | null>(null);
  const [createCommOpen, setCreateCommOpen] = useState(false);
  const [commName, setCommName] = useState('');
  const [commInterest, setCommInterest] = useState<Interest>('Photography');
  const [commVisibility, setCommVisibility] = useState<'public' | 'private'>('public');
  const [commAbout, setCommAbout] = useState('');
  const [commError, setCommError] = useState('');

  const myCommunities = useMemo(() => {
    if (!currentUser) return [];
    return communities.filter((c) => c.organizerId === currentUser.id);
  }, [communities, currentUser]);

  const myEvents = useMemo(() => {
    const commIds = new Set(myCommunities.map((c) => c.id));
    return events.filter((e) => e.status === 'upcoming' && commIds.has(e.communityId));
  }, [events, myCommunities]);

  const handleCreateCommunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commName.trim()) {
      setCommError('Enter a community name.');
      return;
    }
    const created = await createCommunity({
      name: commName,
      interest: commInterest,
      isPublic: commVisibility === 'public',
      about: commAbout || `Local ${commInterest.toLowerCase()} group in Faisalabad.`,
    });
    setCreateCommOpen(false);
    setCommName('');
    setCommAbout('');
    setCommError('');
    showToast('success', `${created.name} created`);
  };

  const activeParticipantEvent = events.find((e) => e.id === participantsEventId);

  return (
    <>
      <Header variant="back" onBack={() => navigate('/profile')} />
      <div className="screen-scroll">
        <HeroStrip title={t('organizerTools')} />

        <main className="screen-body" style={{ paddingBottom: 32 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Button
              variant="lime"
              fullWidth
              onClick={() => navigate('/organizer/create')}
            >
              {t('createEvent')}
            </Button>
            <Button
              variant="secondary"
              fullWidth
              onClick={() => setCreateCommOpen((v) => !v)}
            >
              {t('createCommunity')}
            </Button>
          </div>

          {createCommOpen && (
            <form
              onSubmit={handleCreateCommunity}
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
              <h2 className="type-h2">{t('createCommunity')}</h2>
              <InputField
                label="Community name"
                required
                placeholder="e.g. Street Sketchers"
                value={commName}
                onChange={(v) => {
                  setCommName(v);
                  if (commError) setCommError('');
                }}
                error={commError}
              />
              <InputField
                label={t('interest')}
                value={commInterest}
                onChange={(v) => setCommInterest(v as Interest)}
                options={ALL_INTERESTS.map((i) => ({
                  value: i,
                  label: translateInterest(language, i),
                }))}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="type-body-strong">Privacy</span>
                <SegmentedControl
                  value={commVisibility}
                  onChange={setCommVisibility}
                  options={[
                    { value: 'public', label: t('publicTag') },
                    { value: 'private', label: t('privateTag') },
                  ]}
                />
              </div>
              <InputField
                label={t('about')}
                multiline
                placeholder="What is this community about?"
                value={commAbout}
                onChange={setCommAbout}
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <Button type="submit" variant="primary" compact fullWidth>
                  Create
                </Button>
                <Button variant="text" compact onClick={() => setCreateCommOpen(false)}>
                  {t('cancel')}
                </Button>
              </div>
            </form>
          )}

          <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="type-h2">
              {t('myEvents')} ({myEvents.length})
            </h2>

            {myEvents.length === 0 ? (
              <StateBlock
                kind="empty"
                title={t('noEventsYet')}
                body={t('noEventsYetSub')}
                primaryLabel={t('createEvent')}
                onPrimary={() => navigate('/organizer/create')}
              />
            ) : (
              myEvents.map((ev) => {
                const registered =
                  ev.organizerRegisteredCount ??
                  Math.max(0, ev.totalSeats - ev.seatsLeft);
                const pct = Math.min(100, Math.round((registered / ev.totalSeats) * 100));

                return (
                  <article
                    key={ev.id}
                    className="stagger-card"
                    style={{
                      background: 'var(--color-surface)',
                      borderRadius: 20,
                      padding: 16,
                      boxShadow: 'var(--shadow-card)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div>
                      <h3 className="type-h3">{ev.title}</h3>
                      <p className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                        {ev.dateTimeDisplay}
                      </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <span className="type-caption-strong">
                        {t('registeredProgress', { reg: registered, total: ev.totalSeats })}
                      </span>
                      <div
                        style={{
                          height: 8,
                          borderRadius: 999,
                          background: 'var(--color-border)',
                          overflow: 'hidden',
                        }}
                        role="progressbar"
                        aria-valuenow={registered}
                        aria-valuemin={0}
                        aria-valuemax={ev.totalSeats}
                      >
                        <div
                          style={{
                            width: `${pct}%`,
                            height: '100%',
                            background: 'var(--gradient-brand)',
                            borderRadius: 999,
                            transition: 'width 350ms var(--ease-out)',
                          }}
                        />
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 4,
                      }}
                    >
                      <button
                        type="button"
                        className="link-action"
                        onClick={() => setParticipantsEventId(ev.id)}
                        style={{ gap: 2 }}
                      >
                        <span>{t('participantList')}</span>
                        <ChevronRight size={16} aria-hidden="true" />
                      </button>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button
                          type="button"
                          className="link-action"
                          onClick={() => navigate(`/organizer/create?edit=${ev.id}`)}
                        >
                          {t('edit')}
                        </button>
                        <button
                          type="button"
                          className="link-action danger"
                          onClick={() => setCancelEventId(ev.id)}
                        >
                          {t('cancelEvent')}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </section>

          <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 className="type-h2">
              {t('myCommunities')} ({myCommunities.length})
            </h2>
            {myCommunities.map((comm) => (
              <CommunityCard
                key={comm.id}
                community={comm}
                onClick={() => navigate(`/communities/${comm.id}`)}
              />
            ))}
          </section>
        </main>
      </div>

      <Dialog
        open={Boolean(cancelEventId)}
        kind="danger"
        title="Cancel this event?"
        body="Registered participants will be notified and seats will be released."
        primaryLabel={t('cancelEvent')}
        secondaryLabel="Keep event"
        onPrimary={() => {
          if (cancelEventId) cancelEventAsOrganizer(cancelEventId);
          setCancelEventId(null);
        }}
        onSecondary={() => setCancelEventId(null)}
        onClose={() => setCancelEventId(null)}
      />

      <Dialog
        open={Boolean(activeParticipantEvent)}
        title={
          activeParticipantEvent
            ? `Participants · ${activeParticipantEvent.title}`
            : 'Participants'
        }
        body={
          activeParticipantEvent
            ? `${
                activeParticipantEvent.organizerRegisteredCount ??
                activeParticipantEvent.totalSeats - activeParticipantEvent.seatsLeft
              } of ${activeParticipantEvent.totalSeats} seats filled. Confirmed attendees include Hamza Raza, Ayesha Siddiqui, Bilal Tariq, and Zainab Malik.`
            : ''
        }
        primaryLabel="Done"
        secondaryLabel=""
        onPrimary={() => setParticipantsEventId(null)}
        onClose={() => setParticipantsEventId(null)}
      />
    </>
  );
};
