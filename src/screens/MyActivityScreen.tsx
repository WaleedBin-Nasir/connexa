import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Header, HeroStrip } from '../components/Header';
import { SegmentedControl } from '../components/SegmentedControl';
import { Tag } from '../components/Tag';
import { Button } from '../components/Button';
import { CommunityCard } from '../components/CommunityCard';
import { Banner, Dialog, LoadingList, StateBlock } from '../components/Feedback';
import { TabBar } from '../components/TabBar';
import { useSimulatedLoad } from '../hooks/useSimulatedLoad';

export const MyActivityScreen: React.FC = () => {
  const navigate = useNavigate();
  const {
    currentUser,
    myRegistrations,
    events,
    communities,
    joinedCommunityIds,
    pendingCommunityIds,
    cancelRegistration,
    demoSettings,
    updateDemoSettings,
    t,
  } = useApp();

  const [tab, setTab] = useState<'events' | 'communities'>('events');
  const [cancelCode, setCancelCode] = useState<string | null>(null);
  const { status, retry } = useSimulatedLoad(`activity-${currentUser?.id || 'anon'}`);

  const eventItems = useMemo(() => {
    return myRegistrations
      .map((reg) => ({
        reg,
        event: events.find((e) => e.id === reg.eventId),
      }))
      .filter((item): item is { reg: typeof item.reg; event: NonNullable<typeof item.event> } =>
        Boolean(item.event)
      );
  }, [myRegistrations, events]);

  const myCommunities = useMemo(() => {
    const joined = communities
      .filter((c) => joinedCommunityIds.includes(c.id))
      .map((c) => ({ community: c, state: 'joined' as const }));
    const pending = communities
      .filter((c) => pendingCommunityIds.includes(c.id) && !joinedCommunityIds.includes(c.id))
      .map((c) => ({ community: c, state: 'pending' as const }));
    return [...joined, ...pending];
  }, [communities, joinedCommunityIds, pendingCommunityIds]);

  const completelyEmpty = eventItems.length === 0 && myCommunities.length === 0;

  return (
    <>
      <Header variant="root" />
      <div className="screen-scroll">
        <HeroStrip title={t('myActivity')} />

        {demoSettings.simulateOffline && (
          <Banner
            kind="offline"
            fullBleed
            message={t('offlineBanner')}
            actionLabel={t('retry')}
            onAction={() => {
              updateDemoSettings({ simulateOffline: false });
              retry();
            }}
          />
        )}

        <main className="screen-body with-tabbar">
          <SegmentedControl
            ariaLabel="My activity sections"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'events', label: t('upcomingEvents') },
              { value: 'communities', label: t('communities') },
            ]}
          />

          {status === 'server_error' ? (
            <StateBlock
              kind="error"
              title="Couldn’t load My Activity"
              body="Your tickets are safe. Try again."
              primaryLabel={t('tryAgain')}
              onPrimary={() => {
                updateDemoSettings({ simulateServerError: false });
                retry();
              }}
            />
          ) : status === 'loading' ? (
            <LoadingList message={t('loadingActivity')} count={2} />
          ) : !currentUser || completelyEmpty ? (
            <StateBlock
              kind="empty"
              title={t('nothingBookedYet')}
              body={t('nothingBookedSub')}
              primaryLabel={t('findEvents')}
              onPrimary={() => navigate('/events')}
              secondaryLabel={t('findCommunities')}
              onSecondary={() => navigate('/communities')}
            />
          ) : tab === 'events' ? (
            eventItems.length === 0 ? (
              <StateBlock
                kind="empty"
                title="No upcoming events booked"
                body={t('nothingBookedSub')}
                primaryLabel={t('findEvents')}
                onPrimary={() => navigate('/events')}
              />
            ) : (
              <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 className="type-h2">
                  {t('upcomingEvents')} ({eventItems.length})
                </h2>
                {eventItems.map(({ reg, event }) => (
                  <article
                    key={reg.code}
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
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 8,
                      }}
                    >
                      <div>
                        <h3 className="type-h3">{event.title}</h3>
                        <p className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                          {event.dateTimeDisplay} · {event.venue}
                        </p>
                      </div>
                      <Tag
                        kind="success"
                        label={reg.status === 'ticket_ready' ? t('ticketReady') : t('registeredTag')}
                      />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <div style={{ width: 140 }}>
                        <Button
                          variant="primary"
                          compact
                          fullWidth
                          onClick={() => navigate(`/ticket/${reg.code}`)}
                        >
                          {t('openTicket')}
                        </Button>
                      </div>
                      <Button
                        variant="text"
                        compact
                        onClick={() => setCancelCode(reg.code)}
                      >
                        {t('cancelRegistration')}
                      </Button>
                    </div>
                  </article>
                ))}
              </section>
            )
          ) : myCommunities.length === 0 ? (
            <StateBlock
              kind="empty"
              title="No communities joined yet"
              body="Join a community to see updates and events."
              primaryLabel={t('findCommunities')}
              onPrimary={() => navigate('/communities')}
            />
          ) : (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="type-h2">
                {t('joinedCommunities')} ({myCommunities.length})
              </h2>
              {myCommunities.map(({ community, state }) => (
                <CommunityCard
                  key={community.id}
                  community={community}
                  statusTag={
                    state === 'pending'
                      ? { kind: 'info', label: t('pendingTag') }
                      : { kind: 'success', label: t('joined') }
                  }
                  onClick={() => navigate(`/communities/${community.id}`)}
                />
              ))}
            </section>
          )}
        </main>
      </div>

      <Dialog
        open={Boolean(cancelCode)}
        kind="danger"
        title={t('cancelRegTitle')}
        body={t('cancelRegBody')}
        primaryLabel={t('cancelRegistration')}
        secondaryLabel={t('keepIt')}
        onPrimary={() => {
          if (cancelCode) cancelRegistration(cancelCode);
          setCancelCode(null);
        }}
        onSecondary={() => setCancelCode(null)}
        onClose={() => setCancelCode(null)}
      />

      <TabBar />
    </>
  );
};
