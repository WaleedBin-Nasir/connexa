import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translateInterest } from '../i18n/translations';
import { Header, HeroStrip } from '../components/Header';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { CommunityMiniTile } from '../components/CommunityCard';
import { EventCard } from '../components/EventCard';
import { ListRow } from '../components/ListRow';
import { Banner, LoadingList, StateBlock } from '../components/Feedback';
import { TabBar } from '../components/TabBar';
import { useSimulatedLoad } from '../hooks/useSimulatedLoad';
import type { Interest } from '../types';

const HOME_INTERESTS: Interest[] = [
  'Tech and workshops',
  'Gaming',
  'Photography',
  'Sports and fitness',
];

export const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const {
    currentUser,
    communities,
    events,
    demoSettings,
    updateDemoSettings,
    setCommunityFilters,
    language,
    t,
  } = useApp();

  const [selectedInterest, setSelectedInterest] = useState<Interest>('Tech and workshops');
  const { status, retry } = useSimulatedLoad('home');

  const firstName = currentUser ? currentUser.name.split(' ')[0] : '';
  const greeting = currentUser ? t('hiName', { name: firstName }) : t('hiThere');

  const featuredCommunities = useMemo(() => {
    const matching = communities.filter((c) => c.interest === selectedInterest);
    const others = communities.filter((c) => c.interest !== selectedInterest);
    return [...matching, ...others].slice(0, 2);
  }, [communities, selectedInterest]);

  const upcomingEvents = useMemo(() => {
    return events.filter((e) => e.status === 'upcoming').slice(0, 2);
  }, [events]);

  return (
    <>
      <Header variant="root" />
      <div className="screen-scroll">
        <HeroStrip
          showcase
          title={greeting}
          subtitle={t('homeSubtitle')}
          searchPlaceholder={t('searchCommunitiesAndEvents')}
          onSearchClick={() => navigate('/search')}
          onShowcaseCardClick={(commId) => navigate(`/communities/${commId}`)}
        />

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
          ) : (
            <>
              <Button
                variant="lime"
                fullWidth
                icon={<Sparkles size={18} strokeWidth={2.4} />}
                onClick={() => navigate('/communities')}
              >
                {t('findCommunities')}
              </Button>

              {currentUser?.role === 'organizer' && (
                <ListRow
                  variant="primary"
                  label={t('organizerTools')}
                  subtitle={t('organizerToolsSub')}
                  icon={<LayoutGrid size={22} strokeWidth={2} aria-hidden="true" />}
                  onClick={() => navigate('/organizer')}
                />
              )}

              <section
                aria-labelledby="home-interest-heading"
                style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                <h2 id="home-interest-heading" className="type-h2">
                  {t('browseByInterest')}
                </h2>
                <div className="chip-row" role="group" aria-label={t('browseByInterest')}>
                  {HOME_INTERESTS.map((interest) => (
                    <Chip
                      key={interest}
                      label={translateInterest(language, interest)}
                      selected={selectedInterest === interest}
                      onClick={() => setSelectedInterest(interest)}
                    />
                  ))}
                </div>
              </section>

              {status === 'loading' ? (
                <LoadingList message={t('loadingCommunities')} count={2} />
              ) : (
                <>
                  <section
                    aria-labelledby="home-comm-heading"
                    style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
                  >
                    <div className="section-header">
                      <h2 id="home-comm-heading" className="type-h2">
                        {t('communitiesForYou')}
                      </h2>
                      <button
                        type="button"
                        className="link-action"
                        onClick={() => {
                          setCommunityFilters((prev) => ({ ...prev, interest: 'All' }));
                          navigate('/communities');
                        }}
                      >
                        {t('seeAll')}
                      </button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                      {featuredCommunities.map((comm) => (
                        <CommunityMiniTile
                          key={comm.id}
                          community={comm}
                          onClick={() => navigate(`/communities/${comm.id}`)}
                        />
                      ))}
                    </div>
                  </section>

                  <section
                    aria-labelledby="home-events-heading"
                    style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
                  >
                    <div className="section-header">
                      <h2 id="home-events-heading" className="type-h2">
                        {t('upcomingEvents')}
                      </h2>
                      <button
                        type="button"
                        className="link-action"
                        onClick={() => navigate('/events')}
                      >
                        {t('seeAll')}
                      </button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {upcomingEvents.map((ev) => (
                        <EventCard
                          key={ev.id}
                          event={ev}
                          onClick={() => navigate(`/events/${ev.id}`)}
                        />
                      ))}
                    </div>
                  </section>
                </>
              )}
            </>
          )}
        </main>
      </div>
      <TabBar />
    </>
  );
};
