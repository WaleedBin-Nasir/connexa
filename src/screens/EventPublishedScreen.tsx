import React, { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Share2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header, HeroStrip } from '../components/Header';
import { Banner, StateBlock } from '../components/Feedback';
import { Button } from '../components/Button';

export const EventPublishedScreen: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get('eventId');
  const { events, shareContent, t } = useApp();

  const event = useMemo(
    () => (eventId ? events.find((e) => e.id === eventId) : events[0]),
    [events, eventId]
  );

  if (!event) {
    return (
      <>
        <Header variant="back" disableBack />
        <div className="screen-scroll">
          <HeroStrip title={t('eventPublished')} />
          <main className="screen-body">
            <StateBlock
              kind="empty"
              title={t('eventPublished')}
              body="Return to Organizer Tools to view your events."
              primaryLabel={t('backToOrganizerTools')}
              onPrimary={() => navigate('/organizer', { replace: true })}
            />
          </main>
        </div>
      </>
    );
  }

  const priceText = event.priceRs === 0 ? t('free') : `Rs ${event.priceRs}`;

  return (
    <>
      <Header variant="back" disableBack />
      <div className="screen-scroll">
        <HeroStrip title={t('eventPublished')} />

        <main className="screen-body" style={{ paddingBottom: 32 }}>
          <Banner kind="success" message={t('yourEventIsLive')} />

          <section
            style={{
              background: 'var(--color-surface)',
              borderRadius: 20,
              padding: 20,
              boxShadow: 'var(--shadow-card)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <h2 className="type-h2">{event.title}</h2>
            <p className="type-caption-strong" style={{ color: 'var(--color-text)' }}>
              {event.dateTimeDisplay}
            </p>
            <p className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
              {event.venue}
            </p>
            <hr className="divider" style={{ margin: '4px 0' }} />
            <p className="type-caption-strong" style={{ color: 'var(--color-primary)' }}>
              {event.totalSeats} seats · {priceText} · {event.communityName}
            </p>
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
            <Button
              variant="lime"
              fullWidth
              icon={<Share2 size={18} strokeWidth={2} />}
              onClick={() => shareContent(event.title, `/events/${event.id}`)}
            >
              {t('share')}
            </Button>

            <Button
              variant="secondary"
              fullWidth
              onClick={() => navigate(`/events/${event.id}`)}
            >
              {t('viewEvent')}
            </Button>

            <Button
              variant="text"
              fullWidth
              onClick={() => navigate('/organizer', { replace: true })}
            >
              {t('backToOrganizerTools')}
            </Button>
          </div>
        </main>
      </div>
    </>
  );
};
