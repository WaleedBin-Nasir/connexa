import React, { useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { CreditCard, Smartphone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header, HeroStrip } from '../components/Header';
import { StepIndicator } from '../components/StepIndicator';
import { Button } from '../components/Button';
import { Banner, StateBlock } from '../components/Feedback';
import type { RegistrationFormState } from './RegisterDetailsScreen';

export const RegisterReviewScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    events,
    currentUser,
    registerForEvent,
    demoSettings,
    updateDemoSettings,
  } = useApp();

  const event = useMemo(() => events.find((e) => e.id === id), [events, id]);
  const formState = (location.state as RegistrationFormState | null) ?? {
    attendeeName: currentUser?.name ?? 'Hamza Raza',
    attendeeEmail: currentUser?.email ?? 'hamza@example.com',
    quantity: 1,
  };

  const [paymentMethod, setPaymentMethod] = useState<'Mobile wallet' | 'Debit / credit card'>(
    'Mobile wallet'
  );
  const [confirming, setConfirming] = useState(false);
  const [paymentError, setPaymentError] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  if (!event) {
    return (
      <>
        <Header variant="back" />
        <div className="screen-scroll">
          <main className="screen-body">
            <StateBlock
              kind="error"
              title="Couldn’t load this event"
              body="Please go back to Events and try again."
              primaryLabel="Back to Events"
              onPrimary={() => navigate('/events')}
            />
          </main>
        </div>
      </>
    );
  }

  const totalRs = event.priceRs * formState.quantity;
  const isPaid = totalRs > 0;

  const handleConfirm = () => {
    setPaymentError(false);
    setConfirming(true);

    window.setTimeout(() => {
      if (isPaid && demoSettings.failNextPayment) {
        setConfirming(false);
        setPaymentError(true);
        updateDemoSettings({ failNextPayment: false });
        topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const reg = registerForEvent({
        eventId: event.id,
        attendeeName: formState.attendeeName,
        attendeeEmail: formState.attendeeEmail,
        quantity: formState.quantity,
        paymentMethod: isPaid ? paymentMethod : undefined,
      });
      setConfirming(false);
      navigate(`/ticket/${reg.code}`, { replace: true });
    }, 700);
  };

  return (
    <>
      <Header
        variant="back"
        onBack={() => navigate(`/events/${event.id}/register`, { state: formState })}
      />
      <div className="screen-scroll">
        <HeroStrip title="Register" />

        <main className="screen-body" style={{ paddingBottom: 32 }}>
          <div ref={topRef} />
          <StepIndicator currentStep={confirming ? 3 : 2} />

          {paymentError && (
            <Banner
              kind="error"
              message="Payment failed. Your details are kept."
              actionLabel="Try again"
              onAction={handleConfirm}
            />
          )}

          <section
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
            <h2 className="type-h2">Review your booking</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                Event
              </span>
              <span className="type-caption-strong" style={{ textAlign: 'right' }}>
                {event.title}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                Date
              </span>
              <span className="type-caption-strong">{event.dateTimeDisplay}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                Venue
              </span>
              <span className="type-caption-strong" style={{ textAlign: 'right' }}>
                {event.venue}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                Attendee
              </span>
              <span className="type-caption-strong">{formState.attendeeName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                Quantity
              </span>
              <span className="type-caption-strong">{formState.quantity}</span>
            </div>
            <hr className="divider" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="type-body-strong">Total</span>
              <span className="type-h2" style={{ color: 'var(--color-primary)' }}>
                {isPaid ? `Rs ${totalRs}` : 'Free'}
              </span>
            </div>
          </section>

          {isPaid && (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2 className="type-h2">Payment method (Rs {totalRs})</h2>
              <div role="radiogroup" aria-label="Payment method" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(
                  [
                    {
                      id: 'Mobile wallet' as const,
                      label: 'Mobile wallet',
                      sub: 'JazzCash / Easypaisa',
                      Icon: Smartphone,
                    },
                    {
                      id: 'Debit / credit card' as const,
                      label: 'Debit / credit card',
                      sub: 'Visa / Mastercard',
                      Icon: CreditCard,
                    },
                  ] as const
                ).map(({ id: methodId, label, sub, Icon }) => {
                  const selected = paymentMethod === methodId;
                  return (
                    <button
                      key={methodId}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setPaymentMethod(methodId)}
                      style={{
                        minHeight: 56,
                        padding: '12px 16px',
                        borderRadius: 14,
                        background: selected ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                        border: selected
                          ? '2px solid var(--color-primary)'
                          : '1px solid var(--color-border-strong)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        textAlign: 'left',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Icon size={20} strokeWidth={2} color="var(--color-primary)" />
                        <div>
                          <div className="type-body-strong">{label}</div>
                          <div className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                            {sub}
                          </div>
                        </div>
                      </div>
                      <span
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          border: selected
                            ? '6px solid var(--color-primary)'
                            : '2px solid var(--color-border-strong)',
                          background: '#FFFFFF',
                          flexShrink: 0,
                        }}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
              <p className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                Payment is simulated in this prototype.
              </p>
            </section>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
            <Button
              variant="primary"
              fullWidth
              loading={confirming}
              loadingLabel="Confirming…"
              onClick={handleConfirm}
            >
              Confirm
            </Button>
            <Button
              variant="text"
              fullWidth
              disabled={confirming}
              onClick={() => navigate(`/events/${event.id}/register`, { state: formState })}
            >
              Edit details
            </Button>
          </div>
        </main>
      </div>
    </>
  );
};
