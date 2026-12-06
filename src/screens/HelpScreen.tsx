import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flag, Minus, Plus } from 'lucide-react';
import faqData from '../data/help.json';
import { useApp } from '../context/AppContext';
import { Header, HeroStrip } from '../components/Header';
import { ListRow } from '../components/ListRow';
import { InputField } from '../components/InputField';
import { Button } from '../components/Button';
import { StateBlock } from '../components/Feedback';
import { useSimulatedLoad } from '../hooks/useSimulatedLoad';
import type { HelpFaqItem } from '../types';

const FAQS = faqData as HelpFaqItem[];

export const HelpScreen: React.FC = () => {
  const navigate = useNavigate();
  const { showToast, submitReportOrSupport, updateDemoSettings, t } = useApp();
  const { status, retry } = useSimulatedLoad('help');

  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-join');
  const [reportOpen, setReportOpen] = useState(false);
  const [fakeEventName, setFakeEventName] = useState('');
  const [fakeReason, setFakeReason] = useState('');
  const [reportError, setReportError] = useState('');

  const [supportOpen, setSupportOpen] = useState(false);
  const [supportMsg, setSupportMsg] = useState('');
  const [supportError, setSupportError] = useState('');

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fakeEventName.trim() || !fakeReason.trim()) {
      setReportError('Please enter both the event name and a reason.');
      return;
    }
    void submitReportOrSupport('report_fake', fakeEventName.trim(), fakeReason.trim());
    setReportOpen(false);
    setFakeEventName('');
    setFakeReason('');
    setReportError('');
    showToast('success', 'Report submitted. Thank you.');
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMsg.trim()) {
      setSupportError('Enter a message for our support team.');
      return;
    }
    void submitReportOrSupport('support', null, supportMsg.trim());
    setSupportOpen(false);
    setSupportMsg('');
    setSupportError('');
    showToast('success', 'Message sent. We reply within 24 hours.');
  };

  return (
    <>
      <Header variant="back" />
      <div className="screen-scroll">
        <HeroStrip title={t('help')} />

        <main className="screen-body" style={{ paddingBottom: 24 }}>
          {status === 'server_error' ? (
            <StateBlock
              kind="error"
              title="Couldn’t load Help"
              body="Check your connection and try again."
              primaryLabel={t('tryAgain')}
              onPrimary={() => {
                updateDemoSettings({ simulateServerError: false });
                retry();
              }}
              secondaryLabel={t('backToHome')}
              onSecondary={() => navigate('/')}
            />
          ) : (
            <>
              <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h2 className="type-h2">{t('commonQuestions')}</h2>

                {FAQS.map((item) => {
                  const isOpen = openFaqId === item.id;
                  return (
                    <div
                      key={item.id}
                      style={{
                        background: 'var(--color-surface)',
                        borderRadius: 16,
                        boxShadow: 'var(--shadow-card)',
                        overflow: 'hidden',
                        border: isOpen
                          ? '1.5px solid rgba(11, 66, 230, 0.25)'
                          : '1.5px solid transparent',
                      }}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                        style={{
                          width: '100%',
                          minHeight: 56,
                          padding: '12px 16px',
                          background: 'transparent',
                          border: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          textAlign: 'start',
                        }}
                      >
                        <span className="type-body-strong">{item.question}</span>
                        {isOpen ? (
                          <Minus size={20} strokeWidth={2.2} color="var(--color-primary)" />
                        ) : (
                          <Plus size={20} strokeWidth={2.2} color="var(--color-primary)" />
                        )}
                      </button>

                      {isOpen && (
                        <div
                          style={{
                            padding: '0 16px 14px',
                            fontSize: 15,
                            lineHeight: '22px',
                            color: 'var(--color-text-secondary)',
                          }}
                        >
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>

              <ListRow
                label={t('reportFakeEvent')}
                subtitle="Flag misleading or suspicious listings"
                icon={<Flag size={20} strokeWidth={2} />}
                onClick={() => {
                  setReportOpen((v) => !v);
                  setSupportOpen(false);
                }}
              />

              {reportOpen && (
                <form
                  onSubmit={handleReportSubmit}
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
                  <InputField
                    label="Event name"
                    required
                    placeholder="Which event looks suspicious?"
                    value={fakeEventName}
                    onChange={setFakeEventName}
                  />
                  <InputField
                    label="Reason"
                    required
                    multiline
                    placeholder="Explain what looks wrong"
                    value={fakeReason}
                    onChange={setFakeReason}
                    error={reportError}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button type="submit" variant="primary" compact fullWidth>
                      {t('submitReport')}
                    </Button>
                    <Button variant="text" compact onClick={() => setReportOpen(false)}>
                      {t('cancel')}
                    </Button>
                  </div>
                </form>
              )}

              {supportOpen && (
                <form
                  onSubmit={handleSupportSubmit}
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
                  <InputField
                    label="Message support"
                    required
                    multiline
                    placeholder="How can we help?"
                    value={supportMsg}
                    onChange={(v) => {
                      setSupportMsg(v);
                      if (supportError) setSupportError('');
                    }}
                    error={supportError}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button type="submit" variant="primary" compact fullWidth>
                      {t('sendMessage')}
                    </Button>
                    <Button variant="text" compact onClick={() => setSupportOpen(false)}>
                      {t('cancel')}
                    </Button>
                  </div>
                </form>
              )}
            </>
          )}
        </main>
      </div>

      {/* Sticky Contact Support bar */}
      <div
        style={{
          padding: '12px 16px',
          background: 'var(--color-surface)',
          borderTop: '1px solid var(--color-border)',
          flexShrink: 0,
        }}
      >
        <Button
          variant="primary"
          fullWidth
          onClick={() => {
            setSupportOpen(true);
            setReportOpen(false);
          }}
        >
          {t('contactSupport')}
        </Button>
      </div>
    </>
  );
};
