import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header, HeroStrip } from '../components/Header';
import { StepIndicator } from '../components/StepIndicator';
import { InputField } from '../components/InputField';
import { Button } from '../components/Button';
import { StateBlock } from '../components/Feedback';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface RegistrationFormState {
  attendeeName: string;
  attendeeEmail: string;
  quantity: number;
}

export const RegisterDetailsScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { events, currentUser } = useApp();

  const event = useMemo(() => events.find((e) => e.id === id), [events, id]);
  const incomingState = location.state as RegistrationFormState | null;

  const [attendeeName, setAttendeeName] = useState(
    incomingState?.attendeeName ?? currentUser?.name ?? 'Hamza Raza'
  );
  const [attendeeEmail, setAttendeeEmail] = useState(
    incomingState?.attendeeEmail ?? currentUser?.email ?? 'hamza@example.com'
  );
  const [quantity, setQuantity] = useState(incomingState?.quantity ?? 1);
  const [touched, setTouched] = useState<{ name?: boolean; email?: boolean }>({});

  if (!event) {
    return (
      <>
        <Header variant="back" />
        <div className="screen-scroll">
          <main className="screen-body">
            <StateBlock
              kind="error"
              title="Couldn’t load this event"
              body="Please return to Events and pick an event again."
              primaryLabel="Back to Events"
              onPrimary={() => navigate('/events')}
            />
          </main>
        </div>
      </>
    );
  }

  const maxQty = Math.max(1, Math.min(4, event.seatsLeft));
  const nameValid = attendeeName.trim().length > 0;
  const emailValid = EMAIL_RE.test(attendeeEmail.trim());
  const isFormValid = nameValid && emailValid && event.seatsLeft > 0;

  const nameError = touched.name && !nameValid ? 'Enter your full name.' : '';
  const emailError =
    touched.email && !emailValid ? 'Enter a valid email, e.g. name@example.com' : '';

  const priceText = event.priceRs === 0 ? 'Free' : `Rs ${event.priceRs}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true });
    if (!isFormValid) return;

    navigate(`/events/${event.id}/review`, {
      state: {
        attendeeName: attendeeName.trim(),
        attendeeEmail: attendeeEmail.trim(),
        quantity,
      } satisfies RegistrationFormState,
    });
  };

  return (
    <>
      <Header variant="back" onBack={() => navigate(`/events/${event.id}`)} />
      <div className="screen-scroll">
        <HeroStrip title="Register" />

        <main className="screen-body" style={{ paddingBottom: 32 }}>
          <StepIndicator currentStep={1} />

          <div
            style={{
              background: 'var(--color-primary-soft)',
              borderRadius: 16,
              padding: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <span className="type-body-strong" style={{ color: 'var(--color-primary)' }}>
              {event.title}
            </span>
            <span className="type-caption" style={{ color: 'var(--color-text)' }}>
              {event.dateTimeDisplay} · {priceText}
            </span>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
          >
            <InputField
              label="Full name"
              required
              value={attendeeName}
              onChange={setAttendeeName}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
              error={nameError}
              placeholder="Enter your full name"
            />

            <InputField
              label="Email"
              type="email"
              required
              value={attendeeEmail}
              onChange={setAttendeeEmail}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              error={emailError}
              placeholder="name@example.com"
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span className="type-body-strong">Quantity</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 14,
                    border: '1px solid var(--color-border-strong)',
                    background: quantity <= 1 ? 'var(--color-disabled-bg)' : 'var(--color-surface)',
                    color: quantity <= 1 ? 'var(--color-disabled-text)' : 'var(--color-text)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Minus size={20} strokeWidth={2} />
                </button>

                <span
                  className="type-h2"
                  style={{ minWidth: 28, textAlign: 'center' }}
                  aria-live="polite"
                >
                  {quantity}
                </span>

                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity >= maxQty}
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 14,
                    border: '1px solid var(--color-border-strong)',
                    background:
                      quantity >= maxQty ? 'var(--color-disabled-bg)' : 'var(--color-surface)',
                    color:
                      quantity >= maxQty ? 'var(--color-disabled-text)' : 'var(--color-text)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Plus size={20} strokeWidth={2} />
                </button>
              </div>
              <span className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                Up to 4 · {event.seatsLeft} seats left
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              <Button type="submit" variant="primary" fullWidth disabled={!isFormValid}>
                Review booking
              </Button>
              <Button
                variant="text"
                fullWidth
                onClick={() => navigate(`/events/${event.id}`)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </main>
      </div>
    </>
  );
};
