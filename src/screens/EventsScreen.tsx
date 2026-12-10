import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { EVENT_LOCATIONS } from '../data/constants';
import { Header, HeroStrip } from '../components/Header';
import { SegmentedControl } from '../components/SegmentedControl';
import { Chip } from '../components/Chip';
import { EventCard } from '../components/EventCard';
import { Banner, LoadingList, StateBlock } from '../components/Feedback';
import { TabBar } from '../components/TabBar';
import { useSimulatedLoad } from '../hooks/useSimulatedLoad';

const DATE_OPTIONS = [
  { label: 'All dates', value: 'All dates' },
  { label: '14 Nov', value: '14 Nov' },
  { label: '15 Nov', value: '15 Nov' },
  { label: '16 Nov', value: '16 Nov' },
  { label: '18 Nov', value: '18 Nov' },
  { label: '20 Nov', value: '20 Nov' },
  { label: '21 Nov', value: '21 Nov' },
  { label: '16 Jan', value: '16 Jan' },
  { label: '24 Jan', value: '24 Jan' },
  { label: '7 Feb', value: '7 Feb' },
  { label: '14 Feb', value: '14 Feb' },
  { label: '25 Nov (Empty)', value: '25 Nov' },
] as const;

export const EventsScreen: React.FC = () => {
  const navigate = useNavigate();
  const {
    events,
    eventFilters,
    setEventFilters,
    demoSettings,
    updateDemoSettings,
    t,
  } = useApp();

  const [openPicker, setOpenPicker] = useState<'date' | 'location' | null>(null);
  const { status, retry } = useSimulatedLoad(
    `events-${eventFilters.tab}-${eventFilters.dateFilter}-${eventFilters.freeOnly}`
  );

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (ev.status !== eventFilters.tab) return false;
      if (eventFilters.freeOnly && ev.priceRs > 0) return false;
      if (eventFilters.thisWeekendOnly && !ev.thisWeekend) return false;
      if (
        eventFilters.location !== 'All locations' &&
        ev.venue !== eventFilters.location
      ) {
        return false;
      }
      if (eventFilters.dateFilter !== 'All dates') {
        if (!ev.dateTimeDisplay.includes(eventFilters.dateFilter)) return false;
      }
      return true;
    });
  }, [events, eventFilters]);

  const clearFilters = () => {
    setEventFilters((prev) => ({
      ...prev,
      dateFilter: 'All dates',
      location: 'All locations',
      freeOnly: false,
      thisWeekendOnly: false,
    }));
    setOpenPicker(null);
  };

  return (
    <>
      <Header variant="root" />
      <div className="screen-scroll">
        <HeroStrip title={t('events')} />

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
            ariaLabel="Event status"
            value={eventFilters.tab}
            onChange={(tab) => setEventFilters((prev) => ({ ...prev, tab }))}
            options={[
              { value: 'upcoming', label: t('upcoming') },
              { value: 'ended', label: t('ended') },
            ]}
          />

          <div className="chip-row" role="group" aria-label="Filter events">
            <Chip
              label={
                eventFilters.dateFilter === 'All dates'
                  ? t('date')
                  : eventFilters.dateFilter
              }
              hasDropdown
              selected={eventFilters.dateFilter !== 'All dates'}
              onClick={() => setOpenPicker((p) => (p === 'date' ? null : 'date'))}
            />
            <Chip
              label={
                eventFilters.location === 'All locations'
                  ? t('location')
                  : eventFilters.location.split(',')[0]
              }
              hasDropdown
              selected={eventFilters.location !== 'All locations'}
              onClick={() =>
                setOpenPicker((p) => (p === 'location' ? null : 'location'))
              }
            />
            <Chip
              label={t('free')}
              selected={eventFilters.freeOnly}
              onClick={() =>
                setEventFilters((prev) => ({ ...prev, freeOnly: !prev.freeOnly }))
              }
            />
            <Chip
              label={t('thisWeekend')}
              selected={eventFilters.thisWeekendOnly}
              onClick={() =>
                setEventFilters((prev) => ({
                  ...prev,
                  thisWeekendOnly: !prev.thisWeekendOnly,
                }))
              }
            />
          </div>

          {openPicker === 'date' && (
            <div
              className="chip-wrap"
              style={{
                background: '#FFFFFF',
                padding: 12,
                borderRadius: 16,
                boxShadow: 'var(--shadow-card)',
              }}
            >
              {DATE_OPTIONS.map((opt) => (
                <Chip
                  key={opt.value}
                  label={opt.label}
                  selected={eventFilters.dateFilter === opt.value}
                  onClick={() => {
                    setEventFilters((prev) => ({ ...prev, dateFilter: opt.value }));
                    setOpenPicker(null);
                  }}
                />
              ))}
            </div>
          )}

          {openPicker === 'location' && (
            <div
              className="chip-wrap"
              style={{
                background: '#FFFFFF',
                padding: 12,
                borderRadius: 16,
                boxShadow: 'var(--shadow-card)',
              }}
            >
              {EVENT_LOCATIONS.map((loc) => (
                <Chip
                  key={loc}
                  label={loc === 'All locations' ? loc : loc.split(',')[0]}
                  selected={eventFilters.location === loc}
                  onClick={() => {
                    setEventFilters((prev) => ({ ...prev, location: loc }));
                    setOpenPicker(null);
                  }}
                />
              ))}
            </div>
          )}

          <p className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
            {t('lastUpdated')}
          </p>

          {status === 'server_error' ? (
            <StateBlock
              kind="server_error"
              title="Connexa is having trouble"
              body="This is on our side, not yours. Please try again in a minute."
              primaryLabel={t('tryAgain')}
              onPrimary={() => {
                updateDemoSettings({ simulateServerError: false });
                retry();
              }}
            />
          ) : status === 'error' ? (
            <StateBlock
              kind="error"
              title="Couldn’t load events"
              body="Check your connection and try again."
              primaryLabel={t('tryAgain')}
              onPrimary={retry}
              secondaryLabel={t('backToHome')}
              onSecondary={() => navigate('/')}
            />
          ) : status === 'loading' ? (
            <LoadingList message={t('loadingEvents')} count={3} />
          ) : filteredEvents.length === 0 ? (
            <StateBlock
              kind="empty"
              title="No events on this date"
              body="Try another date or clear the filters."
              primaryLabel={t('clearFilters')}
              onPrimary={clearFilters}
              secondaryLabel="Show all upcoming events"
              onSecondary={() => {
                setEventFilters({
                  tab: 'upcoming',
                  dateFilter: 'All dates',
                  location: 'All locations',
                  freeOnly: false,
                  thisWeekendOnly: false,
                });
                setOpenPicker(null);
              }}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredEvents.map((ev) => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  onClick={() => navigate(`/events/${ev.id}`)}
                />
              ))}
            </div>
          )}
        </main>
      </div>
      <TabBar />
    </>
  );
};
