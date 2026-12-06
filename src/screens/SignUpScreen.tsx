import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ALL_INTERESTS } from '../data/constants';
import { Header, HeroStrip } from '../components/Header';
import { SegmentedControl } from '../components/SegmentedControl';
import { InputField } from '../components/InputField';
import { Chip } from '../components/Chip';
import { Button } from '../components/Button';
import { Banner } from '../components/Feedback';
import type { Interest } from '../types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SignUpScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const {
    signup,
    login,
    pendingJoinAction,
    showToast,
  } = useApp();

  const initialMode = searchParams.get('mode') === 'login' ? 'login' : 'signup';
  const [mode, setMode] = useState<'signup' | 'login'>(initialMode);

  useEffect(() => {
    if (searchParams.get('mode') === 'login') setMode('login');
  }, [searchParams]);

  // Sign up fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [interests, setInterests] = useState<Interest[]>(['Tech and workshops']);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [formBannerError, setFormBannerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginTouched, setLoginTouched] = useState<Record<string, boolean>>({});

  const nameError =
    touched.name && name.trim().length === 0 ? 'Enter your full name.' : '';
  const emailError =
    touched.email && !EMAIL_RE.test(email.trim())
      ? 'Enter a valid email, e.g. name@example.com'
      : '';
  const passwordError =
    touched.password && password.length < 8 ? 'Use at least 8 characters.' : '';

  const loginEmailError =
    loginTouched.email && !EMAIL_RE.test(loginEmail.trim())
      ? 'Enter a valid email, e.g. name@example.com'
      : '';
  const loginPasswordError =
    loginTouched.password && loginPassword.length < 8 ? 'Use at least 8 characters.' : '';

  const toggleInterest = (item: Interest) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const finishAuthSuccess = () => {
    if (pendingJoinAction) {
      navigate(pendingJoinAction.returnTo, { replace: true });
      return;
    }
    const returnTo = (location.state as { from?: string } | null)?.from || '/';
    navigate(returnTo, { replace: true });
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true });
    setFormBannerError('');

    const validName = name.trim().length > 0;
    const validEmail = EMAIL_RE.test(email.trim());
    const validPassword = password.length >= 8;
    if (!validName || !validEmail || !validPassword) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const res = signup(name, email, password, interests);
      setSubmitting(false);
      if (!res.ok) {
        setFormBannerError(res.error);
        return;
      }
      showToast('success', `Welcome to Connexa, ${res.user.name.split(' ')[0]}!`);
      finishAuthSuccess();
    }, 600);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginTouched({ email: true, password: true });
    setFormBannerError('');

    if (!EMAIL_RE.test(loginEmail.trim()) || loginPassword.length < 8) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const res = login(loginEmail, loginPassword);
      setSubmitting(false);
      if (!res.ok) {
        setFormBannerError(res.error);
        return;
      }
      showToast('success', `Welcome back, ${res.user.name.split(' ')[0]}`);
      finishAuthSuccess();
    }, 550);
  };

  return (
    <>
      <Header variant="back" />
      <div className="screen-scroll">
        <HeroStrip
          title={mode === 'signup' ? 'Sign up' : 'Log in'}
          subtitle={
            mode === 'signup'
              ? 'An account is needed to join. It takes under a minute.'
              : 'Log in to access your tickets, communities, and profile.'
          }
        />

        <main className="screen-body" style={{ paddingBottom: 32 }}>
          <SegmentedControl
            ariaLabel="Account mode"
            value={mode}
            onChange={(val) => {
              setMode(val);
              setFormBannerError('');
            }}
            options={[
              { value: 'signup', label: 'Sign up' },
              { value: 'login', label: 'Log in' },
            ]}
          />

          {formBannerError && <Banner kind="error" message={formBannerError} />}

          {mode === 'signup' ? (
            <form
              onSubmit={handleSignUpSubmit}
              noValidate
              style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
            >
              <InputField
                label="Full name"
                required
                placeholder="e.g. Ayesha Khan"
                value={name}
                onChange={setName}
                onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                error={nameError}
                autoComplete="name"
              />

              <InputField
                label="Email"
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={setEmail}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                error={emailError}
                autoComplete="email"
              />

              <InputField
                label="Password"
                type="password"
                required
                placeholder="Enter password"
                helperText="At least 8 characters"
                value={password}
                onChange={setPassword}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                error={passwordError}
                autoComplete="new-password"
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span className="type-body-strong">Choose your interests (optional)</span>
                <div className="chip-wrap">
                  {ALL_INTERESTS.map((interest) => (
                    <Chip
                      key={interest}
                      label={interest}
                      selected={interests.includes(interest)}
                      onClick={() => toggleInterest(interest)}
                    />
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                fullWidth
                loading={submitting}
                loadingLabel="Creating account"
              >
                Create account
              </Button>

              <Button
                variant="text"
                fullWidth
                onClick={() => {
                  setMode('login');
                  setFormBannerError('');
                }}
              >
                Already have an account? Log in
              </Button>
            </form>
          ) : (
            <form
              onSubmit={handleLoginSubmit}
              noValidate
              style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
            >
              <InputField
                label="Email"
                type="email"
                required
                placeholder="name@example.com"
                value={loginEmail}
                onChange={setLoginEmail}
                onBlur={() => setLoginTouched((t) => ({ ...t, email: true }))}
                error={loginEmailError}
                autoComplete="email"
              />

              <InputField
                label="Password"
                type="password"
                required
                placeholder="Enter password"
                value={loginPassword}
                onChange={setLoginPassword}
                onBlur={() => setLoginTouched((t) => ({ ...t, password: true }))}
                error={loginPasswordError}
                autoComplete="current-password"
              />

              <Button
                type="submit"
                variant="primary"
                fullWidth
                loading={submitting}
                loadingLabel="Please wait"
              >
                Log in
              </Button>

              <div
                style={{
                  background: 'var(--color-primary-soft)',
                  borderRadius: 14,
                  padding: 12,
                  fontSize: 13,
                  lineHeight: '18px',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <strong style={{ color: 'var(--color-text)' }}>Demo accounts:</strong>{' '}
                Member <code>hamza@example.com</code> · Organizer <code>sana@example.com</code>{' '}
                (password: <code>Connexa123</code>)
              </div>

              <Button
                variant="text"
                fullWidth
                onClick={() => {
                  setMode('signup');
                  setFormBannerError('');
                }}
              >
                New to Connexa? Sign up
              </Button>
            </form>
          )}
        </main>
      </div>
    </>
  );
};
