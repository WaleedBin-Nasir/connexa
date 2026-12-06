import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Infinity as InfinityIcon, Sparkles, Ticket, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';

export const WelcomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { completeOnboarding, t } = useApp();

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
      className="cobalt-grid"
      style={{
        flex: 1,
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflowY: 'auto',
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 16px 6px',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 34,
              height: 34,
              borderRadius: 11,
              background: '#A6FF00',
              color: '#071338',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(166, 255, 0, 0.35)',
            }}
            aria-hidden="true"
          >
            <InfinityIcon size={20} strokeWidth={2.5} />
          </span>
          <span className="type-h2">{t('brand')}</span>
        </div>
      </div>

      {/* Cobalt Grid Graphic Showcase */}
      <div
        style={{
          position: 'relative',
          padding: '12px 16px 20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          minHeight: 290,
          justifyContent: 'center',
        }}
      >
        {/* Acid-lime # doodle */}
        <svg
          width="54"
          height="54"
          viewBox="0 0 60 60"
          style={{ position: 'absolute', top: 6, insetInlineStart: 22, transform: 'rotate(-10deg)' }}
          aria-hidden="true"
        >
          <path
            d="M22 10L16 50M42 10L36 50M10 24H50M8 38H48"
            stroke="#A6FF00"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
        </svg>

        {/* Acid-lime curved arrow doodle */}
        <svg
          width="66"
          height="54"
          viewBox="0 0 70 60"
          style={{ position: 'absolute', bottom: 18, insetInlineStart: 18 }}
          aria-hidden="true"
        >
          <path
            d="M12 46 C 14 20, 32 16, 42 30 C 48 38, 56 32, 60 22 M50 22 L61 20 L62 32"
            fill="none"
            stroke="#A6FF00"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Rotating circular acid-lime badge */}
        <div
          style={{
            position: 'absolute',
            bottom: 12,
            insetInlineEnd: 16,
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: '#A6FF00',
            color: '#071338',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 22px rgba(166, 255, 0, 0.35)',
          }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 100 100" style={{ width: 68, height: 68, animation: 'spinSlow 14s linear infinite' }}>
            <defs>
              <path
                id="welcomeBadgePath"
                d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
              />
            </defs>
            <text fill="#071338" fontSize="10.2" fontWeight="800" letterSpacing="1.3">
              <textPath href="#welcomeBadgePath">{t('welcomeBadge')}</textPath>
            </text>
            <path
              d="M38 56 L50 40 L62 56 M50 42 V64"
              fill="none"
              stroke="#071338"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Bold Display Type */}
        <div
          style={{
            fontSize: 44,
            lineHeight: '42px',
            fontWeight: 800,
            letterSpacing: '-0.04em',
            textTransform: 'uppercase',
            textShadow: '0 8px 24px rgba(4, 20, 80, 0.35)',
          }}
        >
          <div>{t('heroBadgeTop')}</div>
          <div>{t('heroBadgeMid')}</div>
          <div>{t('heroBadgeBot')}</div>
        </div>

        {/* Floating Tilted Glass Avatar Cards */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 14,
            marginTop: 14,
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.22)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              border: '1.5px solid rgba(255, 255, 255, 0.5)',
              borderRadius: 18,
              padding: 8,
              width: 112,
              boxShadow: '0 12px 26px rgba(4, 20, 80, 0.32)',
              animation: 'floatA 4.5s ease-in-out infinite',
            }}
          >
            <img
              src="/images/avatar-hamza.jpg"
              alt="Member avatar"
              style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                objectFit: 'cover',
                border: '2px solid #A6FF00',
              }}
            />
            <div style={{ fontSize: 11, fontWeight: 700, marginTop: 4 }}>Tech Society</div>
            <div style={{ fontSize: 10, color: '#A6FF00', fontWeight: 700 }}>96 members</div>
          </div>

          <div
            style={{
              background: 'rgba(255, 255, 255, 0.22)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              border: '1.5px solid rgba(255, 255, 255, 0.5)',
              borderRadius: 18,
              padding: 8,
              width: 112,
              boxShadow: '0 12px 26px rgba(4, 20, 80, 0.32)',
              animation: 'floatB 5s ease-in-out infinite',
            }}
          >
            <img
              src="/images/avatar-sana.jpg"
              alt="Organizer avatar"
              style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                objectFit: 'cover',
                border: '2px solid #A6FF00',
              }}
            />
            <div style={{ fontSize: 11, fontWeight: 700, marginTop: 4 }}>Photo Walk</div>
            <div style={{ fontSize: 10, color: '#A6FF00', fontWeight: 700 }}>128 members</div>
          </div>
        </div>
      </div>

      {/* Rising Crisp White Sheet */}
      <section
        style={{
          background: '#FFFFFF',
          color: 'var(--color-text)',
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          padding: '22px 20px 26px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          boxShadow: '0 -12px 32px rgba(4, 20, 80, 0.25)',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <h1 className="type-h1" style={{ color: '#0B42E6' }}>
            {t('tagline')}
          </h1>
          <p className="type-caption" style={{ color: 'var(--color-text-secondary)', marginTop: 4 }}>
            {t('welcomeDesc')}
          </p>
        </div>

        {/* 3 Step Feature Pills matching screenshot bottom */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {[
            { Icon: Users, label: 'Join Clubs', bg: '#E8EEFF' },
            { Icon: Ticket, label: 'QR Tickets', bg: '#E3F7EC' },
            { Icon: Sparkles, label: 'Host Live', bg: '#F1FFCC' },
          ].map(({ Icon, label, bg }) => (
            <div
              key={label}
              style={{
                background: 'var(--color-surface-muted)',
                borderRadius: 16,
                padding: '10px 6px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                textAlign: 'center',
                border: '1px solid var(--color-border)',
              }}
            >
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  background: bg,
                  color: '#0B42E6',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                aria-hidden="true"
              >
                <Icon size={17} strokeWidth={2.2} />
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, lineHeight: '15px' }}>{label}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
          <Button variant="lime" fullWidth onClick={handleGetStarted}>
            {t('getStarted')}
          </Button>
          <Button variant="secondary" fullWidth onClick={handleExistingAccount}>
            {t('alreadyHaveAccount')}
          </Button>
        </div>
      </section>
    </main>
  );
};
