import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Infinity as InfinityIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';

export const WelcomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { completeOnboarding } = useApp();

  const handleGetStarted = () => {
    completeOnboarding();
    navigate('/', { replace: true });
  };

  const handleExistingAccount = () => {
    completeOnboarding();
    navigate('/signup?mode=login', { replace: true });
  };

  return (
    <main
      style={{
        flex: 1,
        background: 'var(--gradient-brand)',
        color: 'var(--color-on-primary)',
        padding: '48px 24px 32px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
        }}
      >
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: 28,
            background: '#FFFFFF',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 16px 40px rgba(20, 24, 58, 0.25)',
            marginBottom: 8,
          }}
          aria-hidden="true"
        >
          <InfinityIcon size={48} strokeWidth={2.2} />
        </div>

        <h1 style={{ fontSize: 32, lineHeight: '40px', fontWeight: 700, margin: 0 }}>
          Connexa
        </h1>
        <p style={{ fontSize: 18, lineHeight: '26px', fontWeight: 600, margin: 0, opacity: 0.96 }}>
          Connect. Belong. Grow.
        </p>
        <p
          style={{
            fontSize: 15,
            lineHeight: '22px',
            margin: 0,
            maxWidth: 280,
            opacity: 0.9,
          }}
        >
          Discover local communities, workshops, and events across Faisalabad — all in one place.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Button variant="onGradient" fullWidth onClick={handleGetStarted}>
          Get started
        </Button>
        <Button variant="textOnGradient" fullWidth onClick={handleExistingAccount}>
          I already have an account
        </Button>
      </div>
    </main>
  );
};
