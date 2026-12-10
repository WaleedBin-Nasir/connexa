import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, LayoutGrid, LogOut, Settings, ShieldCheck, UserPen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_INTERESTS } from '../data/constants';
import { translateInterest } from '../i18n/translations';
import { Header, HeroStrip } from '../components/Header';
import { Tag } from '../components/Tag';
import { ListRow } from '../components/ListRow';
import { Button } from '../components/Button';
import { InputField } from '../components/InputField';
import { Chip } from '../components/Chip';
import { TabBar } from '../components/TabBar';
import type { Interest } from '../types';

export const ProfileScreen: React.FC = () => {
  const navigate = useNavigate();
  const {
    currentUser,
    logout,
    updateProfile,
    showToast,
    setNotificationsDeniedOpen,
    language,
    t,
  } = useApp();

  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editInterests, setEditInterests] = useState<Interest[]>(currentUser?.interests || []);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const initials = currentUser
    ? currentUser.name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'CX';

  const avatarSrc =
    currentUser?.role === 'organizer'
      ? '/images/avatar-sana.jpg'
      : currentUser
      ? '/images/avatar-hamza.jpg'
      : null;

  const openEdit = () => {
    if (!currentUser) return;
    setEditName(currentUser.name);
    setEditInterests(currentUser.interests);
    setEditingProfile((v) => !v);
    setSettingsOpen(false);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    const ok = await updateProfile({ name: editName.trim(), interests: editInterests });
    if (ok) {
      setEditingProfile(false);
      showToast('success', 'Profile updated');
    }
  };

  const toggleInterest = (interest: Interest) => {
    setEditInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  return (
    <>
      <Header variant="root" />
      <div className="screen-scroll">
        <HeroStrip title={t('profile')} />

        <main className="screen-body with-tabbar">

          {!currentUser ? (
            <section
              style={{
                background: 'var(--color-surface)',
                borderRadius: 20,
                padding: 20,
                boxShadow: 'var(--shadow-card)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                textAlign: 'center',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: '50%',
                  background: 'var(--gradient-brand)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 24,
                  fontWeight: 800,
                }}
                aria-hidden="true"
              >
                {initials}
              </div>
              <h2 className="type-h2">{t('signInToConnexa')}</h2>
              <p className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                {t('signInSub')}
              </p>
              <Button variant="lime" fullWidth onClick={() => navigate('/signup')}>
                {t('signUpOrLogIn')}
              </Button>
            </section>
          ) : (
            <>
              <section
                style={{
                  background: 'var(--color-surface)',
                  borderRadius: 20,
                  padding: 16,
                  boxShadow: 'var(--shadow-card)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={currentUser.name}
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 20,
                      objectFit: 'cover',
                      border: '2.5px solid #A6FF00',
                      boxShadow: '0 6px 16px rgba(11, 66, 230, 0.22)',
                      flexShrink: 0,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      background: 'var(--gradient-brand)',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 22,
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                    aria-hidden="true"
                  >
                    {initials}
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <h2 className="type-h2">{currentUser.name}</h2>
                    {currentUser.role === 'organizer' && (
                      <Tag kind="success" label="Organizer" />
                    )}
                  </div>
                  <p className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                    {currentUser.email}
                  </p>
                </div>
              </section>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <ListRow
                  label={t('editProfileInterests')}
                  subtitle={`${currentUser.interests.length} ${
                    currentUser.interests.length === 1 ? 'interest' : 'interests'
                  } selected`}
                  icon={<UserPen size={20} strokeWidth={2} />}
                  onClick={openEdit}
                />

                {editingProfile && (
                  <form
                    onSubmit={handleSaveProfile}
                    style={{
                      background: 'var(--color-surface)',
                      borderRadius: 20,
                      padding: 16,
                      boxShadow: 'var(--shadow-card)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                    }}
                  >
                    <InputField
                      label={t('fullName')}
                      required
                      value={editName}
                      onChange={setEditName}
                      error={!editName.trim() ? t('errName') : ''}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <span className="type-body-strong">{t('interest')}</span>
                      <div className="chip-wrap">
                        {ALL_INTERESTS.map((item) => (
                          <Chip
                            key={item}
                            label={translateInterest(language, item)}
                            selected={editInterests.includes(item)}
                            onClick={() => toggleInterest(item)}
                          />
                        ))}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Button type="submit" variant="primary" compact fullWidth>
                        {t('saveChanges')}
                      </Button>
                      <Button
                        variant="text"
                        compact
                        onClick={() => setEditingProfile(false)}
                      >
                        {t('cancel')}
                      </Button>
                    </div>
                  </form>
                )}

                <ListRow
                  label={t('settingsLabel')}
                  icon={<Settings size={20} strokeWidth={2} />}
                  onClick={() => {
                    setSettingsOpen((v) => !v);
                    setEditingProfile(false);
                  }}
                />

                {settingsOpen && (
                  <div
                    style={{
                      background: 'var(--color-surface)',
                      borderRadius: 20,
                      padding: 16,
                      boxShadow: 'var(--shadow-card)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Bell size={18} strokeWidth={2} color="var(--color-primary)" />
                        <div>
                          <div className="type-body-strong">{t('eventReminders')}</div>
                          <div className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                            {currentUser.notificationsEnabled
                              ? 'Enabled for tickets and updates'
                              : 'Notifications are off'}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="secondary"
                        compact
                        onClick={() => {
                          const next = !currentUser.notificationsEnabled;
                          updateProfile({ notificationsEnabled: next });
                          if (!next) {
                            setNotificationsDeniedOpen(true);
                          } else {
                            showToast('success', 'Notifications turned on');
                          }
                        }}
                      >
                        {currentUser.notificationsEnabled ? t('turnOff') : t('turnOn')}
                      </Button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <ShieldCheck size={18} strokeWidth={2} color="var(--color-success)" />
                      <span className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
                        Account privacy: Profile visible to communities you join.
                      </span>
                    </div>
                  </div>
                )}

                {currentUser.role === 'organizer' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <ListRow
                      variant="primary"
                      label={t('organizerTools')}
                      subtitle={t('organizerToolsSub')}
                      icon={<LayoutGrid size={20} strokeWidth={2} />}
                      onClick={() => navigate('/organizer')}
                    />
                    <span
                      className="type-caption"
                      style={{ color: 'var(--color-text-secondary)', paddingInlineStart: 4 }}
                    >
                      {t('organizerCaption')}
                    </span>
                  </div>
                )}

                <ListRow
                  variant="danger"
                  label={t('logOut')}
                  icon={<LogOut size={20} strokeWidth={2} />}
                  hideChevron
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                />
              </div>
            </>
          )}
        </main>
      </div>
      <TabBar />
    </>
  );
};
