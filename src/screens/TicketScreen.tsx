import React, { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Share2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header, HeroStrip } from '../components/Header';
import { StepIndicator } from '../components/StepIndicator';
import { Banner, StateBlock } from '../components/Feedback';
import { Button } from '../components/Button';

export const TicketScreen: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { allRegistrations, events, demoSettings, shareContent, t } = useApp();

  const registration = useMemo(
    () => allRegistrations.find((r) => r.code === code),
    [allRegistrations, code]
  );
  const event = useMemo(
    () => (registration ? events.find((e) => e.id === registration.eventId) : undefined),
    [events, registration]
  );

  if (!registration || !event) {
    return (
      <>
        <Header variant="back" />
        <div className="screen-scroll">
          <main className="screen-body">
            <StateBlock
              kind="error"
              title="Ticket not found"
              body="We couldn’t find that confirmation code."
              primaryLabel={t('goToMyActivity')}
              onPrimary={() => navigate('/activity')}
            />
          </main>
        </div>
      </>
    );
  }

  return (
    <>
      <Header variant="back" onBack={() => navigate('/activity')} />
      <div className="screen-scroll">
        <HeroStrip title={t('yourTicket')} />

        <main className="screen-body" style={{ paddingBottom: 32 }}>
          <StepIndicator currentStep={4} />

          {demoSettings.simulateOffline && (
            <Banner kind="offline" message={t('ticketOfflineBanner')} />
          )}

          <Banner kind="success" message={t('youAreRegistered')} />

          <section
            style={{
              background: 'var(--color-surface)',
              borderRadius: 20,
              padding: 20,
              boxShadow: 'var(--shadow-card)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 12,
              border: '2px solid rgba(11, 66, 230, 0.12)',
            }}
          >
            <h2 className="type-h2">{event.title}</h2>
            <p className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
              {event.dateTimeDisplay} · {event.venue}
            </p>

            <div
              style={{
                padding: 14,
                borderRadius: 16,
                background: '#FFFFFF',
                border: '2px solid var(--color-primary-soft)',
              }}
            >
              <QRCodeSVG
                value={`CONNEXA:${registration.code}:${event.id}`}
                size={168}
                fgColor="#0A1438"
                bgColor="#FFFFFF"
                level="M"
              />
            </div>

            <div
              style={{
                width: '100%',
                background: 'var(--color-primary-soft)',
                borderRadius: 14,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <span className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                {t('confirmationCode')}
              </span>
              <span
                style={{
                  fontSize: 20,
                  lineHeight: '28px',
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  color: 'var(--color-primary)',
                }}
              >
                {registration.code}
              </span>
            </div>

            <p className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
              {registration.attendeeName} · {registration.quantity}{' '}
              {registration.quantity === 1 ? 'seat' : 'seats'} ·{' '}
              {registration.totalRs > 0 ? `Rs ${registration.totalRs}` : t('free')}
            </p>
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Button variant="primary" fullWidth onClick={() => navigate('/activity')}>
              {t('goToMyActivity')}
            </Button>
            <Button
              variant="secondary"
              fullWidth
              icon={<Share2 size={18} strokeWidth={2} />}
              onClick={() => shareContent(event.title, `/events/${event.id}`)}
            >
              {t('share')}
            </Button>
          </div>
        </main>
      </div>
    </>
  );
};
