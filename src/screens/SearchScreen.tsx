import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_INTERESTS } from '../data/constants';
import { translateInterest } from '../i18n/translations';
import { Header, HeroStrip } from '../components/Header';
import { InputField } from '../components/InputField';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { CommunityCard } from '../components/CommunityCard';
import { EventCard } from '../components/EventCard';
import { LoadingList, StateBlock } from '../components/Feedback';
import { TabBar } from '../components/TabBar';
import { useSimulatedLoad } from '../hooks/useSimulatedLoad';

export const SearchScreen: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { communities, events, updateDemoSettings, language, t } = useApp();

  const initialQuery = searchParams.get('q') ?? 'photography';
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);
  const [interestFilter, setInterestFilter] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<'All' | 'This weekend'>('All');
  const [locationFilter, setLocationFilter] = useState<string>('All');
  const [openFilterMenu, setOpenFilterMenu] = useState<'interest' | 'date' | 'location' | null>(null);
  const [simulateSearchError, setSimulateSearchError] = useState(false);

  const { status, retry } = useSimulatedLoad(`search-${submittedQuery}`);

  const q = submittedQuery.trim().toLowerCase();

  const matchedCommunities = useMemo(() => {
    return communities
      .map((c) => {
        let matchedField = '';
        if (q) {
          if (c.name.toLowerCase().includes(q)) matchedField = 'Matched: title';
          else if (c.interest.toLowerCase().includes(q)) matchedField = 'Matched: interest';
          else if (c.about.toLowerCase().includes(q)) matchedField = 'Matched: description';
        }
        const matchesInterest = interestFilter === 'All' || c.interest === interestFilter;
        return { item: c, matchedField, matches: (!q || Boolean(matchedField)) && matchesInterest };
      })
      .filter((x) => x.matches);
  }, [communities, q, interestFilter]);

  const matchedEvents = useMemo(() => {
    return events
      .map((e) => {
        let matchedField = '';
        if (q) {
          if (e.title.toLowerCase().includes(q)) matchedField = 'Matched: title';
          else if (e.interest.toLowerCase().includes(q)) matchedField = 'Matched: interest';
          else if (e.communityName.toLowerCase().includes(q)) matchedField = 'Matched: community';
          else if (e.venue.toLowerCase().includes(q)) matchedField = 'Matched: venue';
        }
        const matchesInterest = interestFilter === 'All' || e.interest === interestFilter;
        const matchesDate = dateFilter === 'All' || Boolean(e.thisWeekend);
        const matchesLocation =
          locationFilter === 'All' || e.venue.toLowerCase().includes(locationFilter.toLowerCase());
        return {
          item: e,
          matchedField,
          matches: (!q || Boolean(matchedField)) && matchesInterest && matchesDate && matchesLocation,
        };
      })
      .filter((x) => x.matches);
  }, [events, q, interestFilter, dateFilter, locationFilter]);

  const totalCount = matchedCommunities.length + matchedEvents.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(queryInput);
    setSearchParams(queryInput.trim() ? { q: queryInput.trim() } : {});
  };

  const clearFilters = () => {
    setQueryInput('');
    setSubmittedQuery('');
    setInterestFilter('All');
    setDateFilter('All');
    setLocationFilter('All');
    setOpenFilterMenu(null);
    setSearchParams({});
  };

  return (
    <>
      <Header variant="back" />
      <div className="screen-scroll">
        <HeroStrip title={t('searchTitle')} />

        <main className="screen-body with-tabbar">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <InputField
              label={t('searchConnexa')}
              value={queryInput}
              onChange={setQueryInput}
              placeholder={t('searchPlaceholder')}
              leftIcon={<Search size={18} strokeWidth={2} />}
              clearable
              onClear={() => {
                setSubmittedQuery('');
                setSearchParams({});
              }}
            />
            <Button type="submit" variant="primary" fullWidth>
              {t('searchTitle')}
            </Button>
          </form>

          <div className="chip-row" role="group" aria-label="Search filters">
            <Chip
              label={
                interestFilter === 'All'
                  ? t('interest')
                  : translateInterest(language, interestFilter)
              }
              hasDropdown
              selected={interestFilter !== 'All'}
              onClick={() => setOpenFilterMenu((m) => (m === 'interest' ? null : 'interest'))}
            />
            <Chip
              label={dateFilter === 'All' ? t('date') : t('thisWeekend')}
              hasDropdown
              selected={dateFilter !== 'All'}
              onClick={() => setOpenFilterMenu((m) => (m === 'date' ? null : 'date'))}
            />
            <Chip
              label={locationFilter === 'All' ? t('location') : locationFilter}
              hasDropdown
              selected={locationFilter !== 'All'}
              onClick={() => setOpenFilterMenu((m) => (m === 'location' ? null : 'location'))}
            />
          </div>

          {openFilterMenu === 'interest' && (
            <div className="chip-wrap" style={{ background: '#FFFFFF', padding: 12, borderRadius: 16, boxShadow: 'var(--shadow-card)' }}>
              {(['All', ...ALL_INTERESTS] as const).map((item) => (
                <Chip
                  key={item}
                  label={translateInterest(language, item)}
                  selected={interestFilter === item}
                  onClick={() => {
                    setInterestFilter(item);
                    setOpenFilterMenu(null);
                  }}
                />
              ))}
            </div>
          )}

          {openFilterMenu === 'date' && (
            <div className="chip-wrap" style={{ background: '#FFFFFF', padding: 12, borderRadius: 16, boxShadow: 'var(--shadow-card)' }}>
              {(['All', 'This weekend'] as const).map((item) => (
                <Chip
                  key={item}
                  label={item === 'All' ? t('all') : t('thisWeekend')}
                  selected={dateFilter === item}
                  onClick={() => {
                    setDateFilter(item);
                    setOpenFilterMenu(null);
                  }}
                />
              ))}
            </div>
          )}

          {openFilterMenu === 'location' && (
            <div className="chip-wrap" style={{ background: '#FFFFFF', padding: 12, borderRadius: 16, boxShadow: 'var(--shadow-card)' }}>
              {(['All', 'Clock Tower', 'Sports Complex', 'CS Lab', 'Gatwala'] as const).map((loc) => (
                <Chip
                  key={loc}
                  label={loc === 'All' ? t('all') : loc}
                  selected={locationFilter === loc}
                  onClick={() => {
                    setLocationFilter(loc);
                    setOpenFilterMenu(null);
                  }}
                />
              ))}
            </div>
          )}

          {status === 'offline' ? (
            <StateBlock
              kind="offline"
              title="You’re offline"
              body="Check your Wi-Fi or mobile data. Your typed details are kept."
              primaryLabel={t('tryAgain')}
              onPrimary={() => {
                updateDemoSettings({ simulateOffline: false });
                retry();
              }}
              secondaryLabel="View saved tickets"
              onSecondary={() => navigate('/activity')}
            />
          ) : simulateSearchError || status === 'error' || status === 'server_error' ? (
            <StateBlock
              kind="error"
              title="Search isn’t working"
              body="Check your connection and try again."
              primaryLabel={t('tryAgain')}
              onPrimary={() => {
                setSimulateSearchError(false);
                retry();
              }}
              secondaryLabel="Clear search"
              onSecondary={clearFilters}
            />
          ) : status === 'loading' ? (
            <LoadingList message={t('searching')} count={3} />
          ) : totalCount === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <StateBlock
                kind="no_results"
                title={`No results for “${submittedQuery || 'your filters'}”`}
                body="Check the spelling or try fewer words."
                primaryLabel={t('clearFilters')}
                onPrimary={clearFilters}
              />

              <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h2 className="type-h2">{t('popularCommunities')}</h2>
                {communities.slice(0, 2).map((c) => (
                  <CommunityCard
                    key={c.id}
                    community={c}
                    onClick={() => navigate(`/communities/${c.id}`)}
                  />
                ))}
              </section>

              <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h2 className="type-h2">{t('upcomingEvents')}</h2>
                {events
                  .filter((e) => e.status === 'upcoming')
                  .slice(0, 2)
                  .map((ev) => (
                    <EventCard
                      key={ev.id}
                      event={ev}
                      onClick={() => navigate(`/events/${ev.id}`)}
                    />
                  ))}
              </section>
            </div>
          ) : (
            <>
              <p className="type-caption-strong" style={{ color: 'var(--color-text-secondary)' }}>
                {totalCount} {totalCount === 1 ? 'result' : 'results'}
                {submittedQuery.trim() ? ` for “${submittedQuery.trim()}”` : ''}
              </p>

              {matchedCommunities.length > 0 && (
                <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="section-header">
                    <h2 className="type-h2">
                      {t('communities')} ({matchedCommunities.length})
                    </h2>
                    <button
                      type="button"
                      className="link-action"
                      onClick={() => navigate('/communities')}
                    >
                      {t('seeAll')}
                    </button>
                  </div>
                  {matchedCommunities.map(({ item, matchedField }) => (
                    <CommunityCard
                      key={item.id}
                      community={item}
                      matchedNote={matchedField || undefined}
                      onClick={() => navigate(`/communities/${item.id}`)}
                    />
                  ))}
                </section>
              )}

              {matchedEvents.length > 0 && (
                <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="section-header">
                    <h2 className="type-h2">
                      {t('events')} ({matchedEvents.length})
                    </h2>
                    <button
                      type="button"
                      className="link-action"
                      onClick={() => navigate('/events')}
                    >
                      {t('seeAll')}
                    </button>
                  </div>
                  {matchedEvents.map(({ item, matchedField }) => (
                    <EventCard
                      key={item.id}
                      event={item}
                      matchedNote={matchedField || undefined}
                      onClick={() => navigate(`/events/${item.id}`)}
                    />
                  ))}
                </section>
              )}
            </>
          )}
        </main>
      </div>
      <TabBar />
    </>
  );
};
