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
        <HeroStrip title="My Activity" />

        {demoSettings.simulateOffline && (
          <Banner
            kind="offline"
            fullBleed
            message="No internet. Showing saved data."
            actionLabel="Retry"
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
              { value: 'events', label: 'Upcoming events' },
              { value: 'communities', label: 'Communities' },
            ]}
          />

          {status === 'server_error' ? (
            <StateBlock
              kind="error"
              title="Couldn’t load My Activity"
              body="Your tickets are safe. Try again."
              primaryLabel="Try again"
              onPrimary={() => {
                updateDemoSettings({ simulateServerError: false });
                retry();
              }}
            />
          ) : status === 'loading' ? (
            <LoadingList message="Loading your activity…" count={2} />
          ) : !currentUser || completelyEmpty ? (
            <StateBlock
              kind="empty"
              title="Nothing booked yet"
              body="Your tickets and joined communities show here."
              primaryLabel="Find events"
              onPrimary={() => navigate('/events')}
              secondaryLabel="Find communities"
              onSecondary={() => navigate('/communities')}
            />
          ) : tab === 'events' ? (
            eventItems.length === 0 ? (
              <StateBlock
                kind="empty"
                title="No upcoming events booked"
                body="Your tickets and registrations will appear here."
                primaryLabel="Find events"
                onPrimary={() => navigate('/events')}
              />
            ) : (
              <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 className="type-h2">Upcoming events ({eventItems.length})</h2>
                {eventItems.map(({ reg, event }) => (
                  <article
                    key={reg.code}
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div>
                        <h3 className="type-h3">{event.title}</h3>
                        <p className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                          {event.dateTimeDisplay} · {event.venue}
                        </p>
                      </div>
                      <Tag
                        kind="success"
                        label={reg.status === 'ticket_ready' ? 'Ticket ready' : 'Registered'}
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
                          Open ticket
                        </Button>
                      </div>
                      <Button
                        variant="text"
                        compact
                        onClick={() => setCancelCode(reg.code)}
                      >
                        Cancel registration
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
              primaryLabel="Find communities"
              onPrimary={() => navigate('/communities')}
            />
          ) : (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="type-h2">Joined communities ({myCommunities.length})</h2>
              {myCommunities.map(({ community, state }) => (
                <CommunityCard
                  key={community.id}
                  community={community}
                  statusTag={
                    state === 'pending'
                      ? { kind: 'info', label: 'Pending' }
                      : { kind: 'success', label: 'Joined' }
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
        title="Cancel this registration?"
        body="Your seat goes back to the event. You can register again if seats are left."
        primaryLabel="Cancel registration"
        secondaryLabel="Keep it"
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
