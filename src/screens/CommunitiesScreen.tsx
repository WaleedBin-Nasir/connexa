import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMMUNITY_FILTER_CHIPS } from '../data/constants';
import { translateInterest } from '../i18n/translations';
import { Header, HeroStrip } from '../components/Header';
import { Chip } from '../components/Chip';
import { CommunityCard } from '../components/CommunityCard';
import { Banner, LoadingList, StateBlock } from '../components/Feedback';
import { TabBar } from '../components/TabBar';
import { useSimulatedLoad } from '../hooks/useSimulatedLoad';

const CHIP_DISPLAY: Record<string, string> = {
  'Sports and fitness': 'Sports',
};

export const CommunitiesScreen: React.FC = () => {
  const navigate = useNavigate();
  const {
    communities,
    communityFilters,
    setCommunityFilters,
    demoSettings,
    updateDemoSettings,
    language,
    t,
  } = useApp();

  const [simulateError, setSimulateError] = useState(false);
  const { status, retry } = useSimulatedLoad(
    `comm-${communityFilters.interest}-${communityFilters.sort}`
  );

  const filtered = useMemo(() => {
    const q = communityFilters.search.trim().toLowerCase();
    const list = communities.filter((c) => {
      const matchesInterest =
        communityFilters.interest === 'All' || c.interest === communityFilters.interest;
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.interest.toLowerCase().includes(q) ||
        c.about.toLowerCase().includes(q);
      return matchesInterest && matchesQuery;
    });

    return [...list].sort((a, b) =>
      communityFilters.sort === 'Most active'
        ? b.isActiveSortScore - a.isActiveSortScore
        : b.memberCount - a.memberCount
    );
  }, [communities, communityFilters]);

  const popularCommunities = useMemo(
    () => [...communities].sort((a, b) => b.memberCount - a.memberCount).slice(0, 3),
    [communities]
  );

  const clearFilters = () => {
    setCommunityFilters({ interest: 'All', search: '', sort: 'Most active' });
  };

  const countLabel =
    communityFilters.interest === 'All' && !communityFilters.search.trim()
      ? '24 communities'
      : `${filtered.length} ${filtered.length === 1 ? 'community' : 'communities'}`;

  return (
    <>
      <Header variant="root" />
      <div className="screen-scroll">
        <HeroStrip
          title={t('communities')}
          searchPlaceholder={t('searchCommunities')}
          searchValue={communityFilters.search}
          onSearchChange={(val) =>
            setCommunityFilters((prev) => ({ ...prev, search: val }))
          }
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
          <div className="chip-row" role="group" aria-label="Filter communities by interest">
            {COMMUNITY_FILTER_CHIPS.map((item) => {
              const display = CHIP_DISPLAY[item] || item;
              return (
                <Chip
                  key={item}
                  label={translateInterest(language, display)}
                  selected={communityFilters.interest === item}
                  onClick={() =>
                    setCommunityFilters((prev) => ({
                      ...prev,
                      interest: prev.interest === item && item !== 'All' ? 'All' : item,
                    }))
                  }
                />
              );
            })}
          </div>

          <div className="section-header">
            <span className="type-caption-strong" style={{ color: 'var(--color-text-secondary)' }}>
              {countLabel}
            </span>
            <button
              type="button"
              onClick={() =>
                setCommunityFilters((prev) => ({
                  ...prev,
                  sort: prev.sort === 'Most active' ? 'Most members' : 'Most active',
                }))
              }
              style={{
                background: 'none',
                border: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                minHeight: 48,
                padding: '0 4px',
                fontSize: 13,
                fontWeight: 700,
                color: 'var(--color-primary)',
              }}
            >
              <ArrowUpDown size={15} strokeWidth={2.2} aria-hidden="true" />
              <span>
                {communityFilters.sort === 'Most active'
                  ? t('sortMostActive')
                  : t('sortMostMembers')}
              </span>
            </button>
          </div>

          {simulateError || status === 'error' ? (
            <StateBlock
              kind="error"
              title="Couldn’t load communities"
              body="Check your connection and try again."
              primaryLabel={t('tryAgain')}
              onPrimary={() => {
                setSimulateError(false);
                retry();
              }}
              secondaryLabel={t('backToHome')}
              onSecondary={() => navigate('/')}
            />
          ) : status === 'server_error' ? (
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
          ) : status === 'loading' ? (
            <LoadingList message={t('loadingCommunities')} count={3} />
          ) : filtered.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <StateBlock
                kind="empty"
                title={`No communities for “${
                  communityFilters.search.trim() ||
                  CHIP_DISPLAY[communityFilters.interest] ||
                  communityFilters.interest
                }” yet`}
                body="Try another interest or clear the filter."
                primaryLabel={t('clearFilters')}
                onPrimary={clearFilters}
              />

              <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 className="type-h2">{t('popularCommunities')}</h2>
                {popularCommunities.map((comm) => (
                  <CommunityCard
                    key={comm.id}
                    community={comm}
                    onClick={() => navigate(`/communities/${comm.id}`)}
                  />
                ))}
              </section>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filtered.map((comm) => (
                <CommunityCard
                  key={comm.id}
                  community={comm}
                  onClick={() => navigate(`/communities/${comm.id}`)}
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
