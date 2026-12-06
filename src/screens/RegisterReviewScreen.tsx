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
    t,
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

  const handleConfirm = async () => {
    setPaymentError(false);
    setConfirming(true);

    if (isPaid && demoSettings.failNextPayment) {
      window.setTimeout(() => {
        setConfirming(false);
        setPaymentError(true);
        updateDemoSettings({ failNextPayment: false });
        topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 450);
      return;
    }

    try {
      const reg = await registerForEvent({
        eventId: event.id,
        attendeeName: formState.attendeeName,
        attendeeEmail: formState.attendeeEmail,
        quantity: formState.quantity,
        paymentMethod: isPaid ? paymentMethod : undefined,
      });
      setConfirming(false);
      navigate(`/ticket/${reg.code}`, { replace: true });
    } catch {
      setConfirming(false);
      setPaymentError(true);
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <Header
        variant="back"
        onBack={() => navigate(`/events/${event.id}/register`, { state: formState })}
      />
      <div className="screen-scroll">
        <HeroStrip title={t('register')} />

        <main className="screen-body" style={{ paddingBottom: 32 }}>
          <div ref={topRef} />
          <StepIndicator currentStep={confirming ? 3 : 2} />

          {paymentError && (
            <Banner
              kind="error"
              message={t('paymentFailedBanner')}
              actionLabel={t('tryAgain')}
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
            <h2 className="type-h2">{t('reviewYourBooking')}</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                {t('eventLabel')}
              </span>
              <span className="type-caption-strong" style={{ textAlign: 'end' }}>
                {event.title}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                {t('dateLabel')}
              </span>
              <span className="type-caption-strong">{event.dateTimeDisplay}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                {t('venueLabel')}
              </span>
              <span className="type-caption-strong" style={{ textAlign: 'end' }}>
                {event.venue}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                {t('attendeeLabel')}
              </span>
              <span className="type-caption-strong">{formState.attendeeName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                {t('quantity')}
              </span>
              <span className="type-caption-strong">{formState.quantity}</span>
            </div>
            <hr className="divider" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="type-body-strong">{t('totalLabel')}</span>
              <span className="type-h2" style={{ color: 'var(--color-primary)' }}>
                {isPaid ? `Rs ${totalRs}` : t('free')}
              </span>
            </div>
          </section>

          {isPaid && (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2 className="type-h2">{t('paymentMethod', { amount: totalRs })}</h2>
              <div
                role="radiogroup"
                aria-label="Payment method"
                style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                {(
                  [
                    {
                      id: 'Mobile wallet' as const,
                      label: t('mobileWallet'),
                      sub: t('mobileWalletSub'),
                      Icon: Smartphone,
                    },
                    {
                      id: 'Debit / credit card' as const,
                      label: t('debitCreditCard'),
                      sub: t('debitCreditCardSub'),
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
                          : '1.5px solid var(--color-border-strong)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        textAlign: 'start',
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
                {t('paymentSimulatedNote')}
              </p>
            </section>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
            <Button
              variant="lime"
              fullWidth
              loading={confirming}
              loadingLabel={t('confirming')}
              onClick={handleConfirm}
            >
              {t('confirm')}
            </Button>
            <Button
              variant="text"
              fullWidth
              disabled={confirming}
              onClick={() => navigate(`/events/${event.id}/register`, { state: formState })}
            >
              {t('editDetails')}
            </Button>
          </div>
        </main>
      </div>
    </>
  );
};
