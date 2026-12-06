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
  const { allRegistrations, events, demoSettings, shareContent } = useApp();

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
              primaryLabel="Go to My Activity"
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
        <HeroStrip title="Your ticket" />

        <main className="screen-body" style={{ paddingBottom: 32 }}>
          <StepIndicator currentStep={4} />

          {demoSettings.simulateOffline && (
            <Banner
              kind="offline"
              message="No internet. Your ticket is saved on this phone."
            />
          )}

          <Banner kind="success" message="You are registered" />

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
                border: '1px solid var(--color-border)',
              }}
            >
              <QRCodeSVG
                value={`CONNEXA:${registration.code}:${event.id}`}
                size={168}
                fgColor="#14183A"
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
                Confirmation code
              </span>
              <span
                style={{
                  fontSize: 20,
                  lineHeight: '28px',
                  fontWeight: 700,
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
              {registration.totalRs > 0 ? `Rs ${registration.totalRs}` : 'Free'}
            </p>
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Button variant="primary" fullWidth onClick={() => navigate('/activity')}>
              Go to My Activity
            </Button>
            <Button
              variant="secondary"
              fullWidth
              icon={<Share2 size={18} strokeWidth={2} />}
              onClick={() => shareContent(event.title, `/events/${event.id}`)}
            >
              Share
            </Button>
          </div>
        </main>
      </div>
    </>
  );
};
