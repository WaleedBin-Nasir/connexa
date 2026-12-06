import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ALL_INTERESTS } from '../data/constants';
import { translateInterest } from '../i18n/translations';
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
  const { signup, login, pendingJoinAction, showToast, language, t } = useApp();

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

  const nameError = touched.name && name.trim().length === 0 ? t('errName') : '';
  const emailError = touched.email && !EMAIL_RE.test(email.trim()) ? t('errEmail') : '';
  const passwordError = touched.password && password.length < 8 ? t('errPassword') : '';

  const loginEmailError =
    loginTouched.email && !EMAIL_RE.test(loginEmail.trim()) ? t('errEmail') : '';
  const loginPasswordError =
    loginTouched.password && loginPassword.length < 8 ? t('errPassword') : '';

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

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true });
    setFormBannerError('');

    const validName = name.trim().length > 0;
    const validEmail = EMAIL_RE.test(email.trim());
    const validPassword = password.length >= 8;
    if (!validName || !validEmail || !validPassword) return;

    setSubmitting(true);
    const res = await signup(name, email, password, interests);
    setSubmitting(false);
    if (!res.ok) {
      setFormBannerError(res.error);
      return;
    }
    if (res.needsConfirmation) {
      showToast('info', 'Account created! Please check your email to confirm, then log in.');
      setMode('login');
      return;
    }
    showToast('success', `Welcome to Connexa, ${res.user.name.split(' ')[0]}!`);
    finishAuthSuccess();
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginTouched({ email: true, password: true });
    setFormBannerError('');

    if (!EMAIL_RE.test(loginEmail.trim()) || loginPassword.length < 8) return;

    setSubmitting(true);
    const res = await login(loginEmail, loginPassword);
    setSubmitting(false);
    if (!res.ok) {
      setFormBannerError(res.error);
      return;
    }
    if (res.user) {
      showToast('success', `Welcome back, ${res.user.name.split(' ')[0]}`);
    }
    finishAuthSuccess();
  };

  return (
    <>
      <Header variant="back" />
      <div className="screen-scroll">
        <HeroStrip
          title={mode === 'signup' ? t('signUp') : t('logIn')}
          subtitle={mode === 'signup' ? t('signUpSubtitle') : t('logInSubtitle')}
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
              { value: 'signup', label: t('signUp') },
              { value: 'login', label: t('logIn') },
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
                label={t('fullName')}
                required
                placeholder="e.g. Ayesha Khan"
                value={name}
                onChange={setName}
                onBlur={() => setTouched((x) => ({ ...x, name: true }))}
                error={nameError}
                autoComplete="name"
              />

              <InputField
                label={t('email')}
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={setEmail}
                onBlur={() => setTouched((x) => ({ ...x, email: true }))}
                error={emailError}
                autoComplete="email"
              />

              <InputField
                label={t('password')}
                type="password"
                required
                placeholder="••••••••"
                helperText={t('passwordHelper')}
                value={password}
                onChange={setPassword}
                onBlur={() => setTouched((x) => ({ ...x, password: true }))}
                error={passwordError}
                autoComplete="new-password"
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span className="type-body-strong">{t('chooseInterests')}</span>
                <div className="chip-wrap">
                  {ALL_INTERESTS.map((interest) => (
                    <Chip
                      key={interest}
                      label={translateInterest(language, interest)}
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
                loadingLabel={t('creatingAccount')}
              >
                {t('createAccount')}
              </Button>

              <Button
                variant="text"
                fullWidth
                onClick={() => {
                  setMode('login');
                  setFormBannerError('');
                }}
              >
                {t('alreadyAccountLogin')}
              </Button>
            </form>
          ) : (
            <form
              onSubmit={handleLoginSubmit}
              noValidate
              style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
            >
              <InputField
                label={t('email')}
                type="email"
                required
                placeholder="name@example.com"
                value={loginEmail}
                onChange={setLoginEmail}
                onBlur={() => setLoginTouched((x) => ({ ...x, email: true }))}
                error={loginEmailError}
                autoComplete="email"
              />

              <InputField
                label={t('password')}
                type="password"
                required
                placeholder="••••••••"
                value={loginPassword}
                onChange={setLoginPassword}
                onBlur={() => setLoginTouched((x) => ({ ...x, password: true }))}
                error={loginPasswordError}
                autoComplete="current-password"
              />

              <Button
                type="submit"
                variant="primary"
                fullWidth
                loading={submitting}
                loadingLabel={t('pleaseWait')}
              >
                {t('logIn')}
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
                <strong style={{ color: 'var(--color-text)' }}>{t('demoAccountsLabel')}</strong>{' '}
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
                {t('newToConnexaSignup')}
              </Button>
            </form>
          )}
        </main>
      </div>
    </>
  );
};
