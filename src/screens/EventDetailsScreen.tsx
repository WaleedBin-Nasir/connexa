import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Calendar, Clock, Flag, MapPin, Share2, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { Tag } from '../components/Tag';
import { Button } from '../components/Button';
import { ListRow } from '../components/ListRow';
import { EventCard } from '../components/EventCard';
import { InputField } from '../components/InputField';
import { StateBlock } from '../components/Feedback';
import { TabBar } from '../components/TabBar';
import { useSimulatedLoad } from '../hooks/useSimulatedLoad';

export const EventDetailsScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    events,
    waitlistEventIds,
    joinWaitlist,
    shareContent,
    submitReportOrSupport,
    showToast,
    updateDemoSettings,
    t,
  } = useApp();

  const { status, retry } = useSimulatedLoad(`event-${id}`);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportError, setReportError] = useState('');

  const event = useMemo(() => events.find((e) => e.id === id), [events, id]);
  const similarEvents = useMemo(() => {
    if (!event) return [];
    if (event.similarEventIds && event.similarEventIds.length > 0) {
      return events.filter((e) => event.similarEventIds?.includes(e.id));
    }
    return events
      .filter((e) => e.id !== event.id && e.status === 'upcoming')
      .slice(0, 2);
  }, [event, events]);

  if (status === 'server_error') {
    return (
      <>
        <Header variant="back" />
        <div className="screen-scroll">
          <main className="screen-body with-tabbar">
            <StateBlock
              kind="error"
              title="Couldn’t load this event"
              body="Check your connection and try again."
              primaryLabel={t('tryAgain')}
              onPrimary={() => {
                updateDemoSettings({ simulateServerError: false });
                retry();
              }}
              secondaryLabel="Back to Events"
              onSecondary={() => navigate('/events')}
            />
          </main>
        </div>
        <TabBar />
      </>
    );
  }

  if (!event) {
    return (
      <>
        <Header variant="back" />
        <div className="screen-scroll">
          <main className="screen-body with-tabbar">
            <StateBlock
              kind="error"
              title="Couldn’t load this event"
              body="This event may have been cancelled or moved."
              primaryLabel={t('tryAgain')}
              onPrimary={retry}
              secondaryLabel="Back to Events"
              onSecondary={() => navigate('/events')}
            />
          </main>
        </div>
        <TabBar />
      </>
    );
  }

  const isFull = event.seatsLeft <= 0 && event.status === 'upcoming';
  const isEnded = event.status === 'ended';
  const isFree = event.priceRs === 0;
  const onWaitlist = waitlistEventIds.includes(event.id);

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim()) {
      setReportError('Please enter a short reason.');
      return;
    }
    void submitReportOrSupport('report_event', event.title, reportReason.trim());
    setReportOpen(false);
    setReportReason('');
    setReportError('');
    showToast('success', 'Report submitted. Our team will review this event.');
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
          {event.image && (
            <img
              src={event.image}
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
                'linear-gradient(180deg, rgba(11,66,230,0.32) 0%, rgba(4,30,117,0.82) 100%)',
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
            <Calendar size={30} strokeWidth={2} />
          </div>
        </div>

        <main className="screen-body with-tabbar">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h1 className="type-h1">{event.title}</h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text-secondary)' }}>
                <Clock size={18} strokeWidth={2} aria-hidden="true" />
                <span className="type-caption-strong" style={{ color: 'var(--color-text)' }}>
                  {event.dateTimeDisplay}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text-secondary)' }}>
                <MapPin size={18} strokeWidth={2} aria-hidden="true" />
                <span className="type-caption">{event.venue}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {event.verified && <Tag kind="verified" label={t('verifiedTag')} />}
              {isFree ? (
                <Tag kind="success" label={t('free')} />
              ) : (
                <Tag kind="info" label={`Rs ${event.priceRs}`} showIcon={false} />
              )}
              {isEnded ? (
                <Tag kind="neutral" label={t('ended')} showIcon={false} />
              ) : isFull ? (
                <Tag kind="full" label={t('eventFull')} />
              ) : (
                <Tag kind="warning" label={t('seatsLeft', { count: event.seatsLeft })} />
              )}
            </div>
          </div>

          {isEnded ? (
            <Button variant="secondary" fullWidth disabled>
              {t('eventEnded')}
            </Button>
          ) : isFull ? (
            <Button
              variant="secondary"
              fullWidth
              disabled={onWaitlist}
              onClick={() => joinWaitlist(event.id)}
            >
              {onWaitlist ? t('joinedWaitlist') : t('joinWaitlist')}
            </Button>
          ) : (
            <Button
              variant="lime"
              fullWidth
              onClick={() => navigate(`/events/${event.id}/register`)}
            >
              {isFree ? t('register') : t('buyTicket')}
            </Button>
          )}

          <section style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <h2 className="type-h2">{t('about')}</h2>
            <p className="type-body" style={{ color: 'var(--color-text)' }}>
              {event.about}
            </p>
          </section>

          <ListRow
            label={t('hostedBy', { name: event.communityName })}
            subtitle={t('tapToViewCommunity')}
            icon={<Users size={20} strokeWidth={2} />}
            onClick={() => navigate(`/communities/${event.communityId}`)}
          />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button
              type="button"
              className="link-action"
              onClick={() => shareContent(event.title, `/events/${event.id}`)}
              style={{ gap: 6 }}
            >
              <Share2 size={16} strokeWidth={2} aria-hidden="true" />
              <span>{t('share')}</span>
            </button>

            <button
              type="button"
              className="link-action"
              onClick={() => setReportOpen((v) => !v)}
              style={{ gap: 6 }}
            >
              <Flag size={16} strokeWidth={2} aria-hidden="true" />
              <span>{t('reportEvent')}</span>
            </button>
          </div>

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
                label="Report reason"
                placeholder="Describe the issue with this event"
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

          {similarEvents.length > 0 && (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2 className="type-h2">{t('similarEvents')}</h2>
              {similarEvents.map((sim) => (
                <EventCard
                  key={sim.id}
                  event={sim}
                  onClick={() => navigate(`/events/${sim.id}`)}
                />
              ))}
            </section>
          )}
        </main>
      </div>
      <TabBar />
    </>
  );
};
