import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Header, HeroStrip } from '../components/Header';
import { InputField } from '../components/InputField';
import { SegmentedControl } from '../components/SegmentedControl';
import { Button } from '../components/Button';
import { Banner, Dialog } from '../components/Feedback';
import type { EventDraft } from '../types';

function getTodayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const CreateEventScreen: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editEventId = searchParams.get('edit');

  const {
    communities,
    events,
    currentUser,
    eventDraft,
    setEventDraft,
    publishEvent,
    updateEventAsOrganizer,
    demoSettings,
    updateDemoSettings,
    showToast,
    t,
  } = useApp();

  const organizerCommunities = useMemo(() => {
    const owned = currentUser
      ? communities.filter((c) => c.organizerId === currentUser.id)
      : [];
    return owned.length > 0 ? owned : communities;
  }, [communities, currentUser]);

  const editingEvent = useMemo(
    () => (editEventId ? events.find((e) => e.id === editEventId) : undefined),
    [events, editEventId]
  );

  const initialForm: EventDraft = useMemo(() => {
    if (editingEvent) {
      return {
        name: editingEvent.title,
        communityId: editingEvent.communityId,
        dateISO: editingEvent.dateISO,
        timeStr: editingEvent.timeStr,
        venue: editingEvent.venue,
        entryType: editingEvent.priceRs === 0 ? 'free' : 'paid',
        seats: String(editingEvent.totalSeats),
        priceRs: editingEvent.priceRs > 0 ? String(editingEvent.priceRs) : '',
        description: editingEvent.about,
      };
    }
    if (eventDraft) return eventDraft;
    return {
      name: '',
      communityId: organizerCommunities[0]?.id || 'comm-photography-faisalabad',
      dateISO: '',
      timeStr: '',
      venue: '',
      entryType: 'paid',
      seats: '',
      priceRs: '',
      description: '',
    };
  }, [editingEvent, eventDraft, organizerCommunities]);

  const [form, setForm] = useState<EventDraft>(initialForm);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState(false);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editingEvent) return;
    const hasAnyInput =
      form.name.trim() ||
      form.dateISO ||
      form.timeStr ||
      form.venue.trim() ||
      form.seats ||
      form.priceRs ||
      form.description.trim();
    if (hasAnyInput) {
      setEventDraft(form);
    }
  }, [form, editingEvent, setEventDraft]);

  const todayISO = getTodayISO();
  const seatsNum = Number(form.seats);
  const priceNum = Number(form.priceRs);

  const errors = {
    name: !form.name.trim() ? 'Enter an event name.' : '',
    communityId: !form.communityId ? 'Choose a community.' : '',
    dateISO: !form.dateISO
      ? 'Pick a date.'
      : form.dateISO < todayISO
      ? 'Pick today or a later date.'
      : '',
    timeStr: !form.timeStr ? 'Pick a time.' : '',
    venue: !form.venue.trim() ? 'Add a venue so people can find you.' : '',
    seats:
      !form.seats.trim() || !Number.isInteger(seatsNum) || seatsNum < 1
        ? 'Enter at least 1 seat.'
        : '',
    priceRs:
      form.entryType === 'paid' &&
      (!form.priceRs.trim() || Number.isNaN(priceNum) || priceNum < 1)
        ? 'Enter a valid price in Rs.'
        : '',
  };

  const isValid =
    !errors.name &&
    !errors.communityId &&
    !errors.dateISO &&
    !errors.timeStr &&
    !errors.venue &&
    !errors.seats &&
    !errors.priceRs;

  const hasTypedData = Boolean(
    form.name.trim() ||
      form.dateISO ||
      form.timeStr ||
      form.venue.trim() ||
      form.seats ||
      form.priceRs ||
      form.description.trim()
  );

  const handleBackPress = () => {
    if (hasTypedData && !editingEvent) {
      setLeaveDialogOpen(true);
    } else {
      navigate('/organizer');
    }
  };

  const handlePublish = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setTouched({
      name: true,
      communityId: true,
      dateISO: true,
      timeStr: true,
      venue: true,
      seats: true,
      priceRs: true,
    });
    if (!isValid) return;

    setPublishError(false);
    setPublishing(true);

    if (demoSettings.failNextPublish) {
      window.setTimeout(() => {
        setPublishing(false);
        setPublishError(true);
        updateDemoSettings({ failNextPublish: false });
        topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 450);
      return;
    }

    try {
      if (editingEvent) {
        await updateEventAsOrganizer(editingEvent.id, {
          title: form.name.trim(),
          venue: form.venue.trim(),
          totalSeats: seatsNum,
          priceRs: form.entryType === 'free' ? 0 : priceNum,
          about: form.description.trim() || editingEvent.about,
        });
        setPublishing(false);
        showToast('success', 'Event updated');
        navigate('/organizer');
        return;
      }

      const created = await publishEvent(form);
      setPublishing(false);
      navigate(`/organizer/published?eventId=${created.id}`, { replace: true });
    } catch {
      setPublishing(false);
      setPublishError(true);
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <Header variant="back" onBack={handleBackPress} />
      <div className="screen-scroll">
        <HeroStrip
          title={editingEvent ? t('editEvent') : t('createEvent')}
          subtitle="* Required"
        />

        <main className="screen-body" style={{ paddingBottom: 24 }}>
          <div ref={topRef} />
          {publishError && (
            <Banner
              kind="error"
              message="Couldn’t publish. Your details are kept."
              actionLabel={t('tryAgain')}
              onAction={() => handlePublish()}
            />
          )}

          <form
            id="create-event-form"
            onSubmit={handlePublish}
            noValidate
            style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
          >
            <InputField
              label="Event name"
              required
              placeholder="e.g. Evening Street Walk"
              value={form.name}
              onChange={(v) => setForm((f) => ({ ...f, name: v }))}
              onBlur={() => setTouched((x) => ({ ...x, name: true }))}
              error={touched.name ? errors.name : ''}
            />

            <InputField
              label="Community"
              required
              value={form.communityId}
              onChange={(v) => setForm((f) => ({ ...f, communityId: v }))}
              onBlur={() => setTouched((x) => ({ ...x, communityId: true }))}
              error={touched.communityId ? errors.communityId : ''}
              options={organizerCommunities.map((c) => ({
                value: c.id,
                label: c.name,
              }))}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <InputField
                label={t('dateLabel')}
                type="date"
                required
                min={todayISO}
                value={form.dateISO}
                onChange={(v) => setForm((f) => ({ ...f, dateISO: v }))}
                onBlur={() => setTouched((x) => ({ ...x, dateISO: true }))}
                error={touched.dateISO ? errors.dateISO : ''}
              />
              <InputField
                label="Time"
                type="time"
                required
                value={form.timeStr}
                onChange={(v) => setForm((f) => ({ ...f, timeStr: v }))}
                onBlur={() => setTouched((x) => ({ ...x, timeStr: true }))}
                error={touched.timeStr ? errors.timeStr : ''}
              />
            </div>

            <InputField
              label={t('venueLabel')}
              required
              placeholder="e.g. Clock Tower, Faisalabad"
              value={form.venue}
              onChange={(v) => setForm((f) => ({ ...f, venue: v }))}
              onBlur={() => setTouched((x) => ({ ...x, venue: true }))}
              error={touched.venue ? errors.venue : ''}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="type-body-strong">Entry *</span>
              <SegmentedControl
                ariaLabel="Event entry fee type"
                value={form.entryType}
                onChange={(entryType) =>
                  setForm((f) => ({
                    ...f,
                    entryType,
                    priceRs: entryType === 'free' ? '' : f.priceRs,
                  }))
                }
                options={[
                  { value: 'free', label: t('free') },
                  { value: 'paid', label: 'Paid' },
                ]}
              />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: form.entryType === 'paid' ? '1fr 1fr' : '1fr',
                gap: 12,
              }}
            >
              <InputField
                label="Seats"
                type="number"
                required
                min={1}
                placeholder="50"
                value={form.seats}
                onChange={(v) => setForm((f) => ({ ...f, seats: v }))}
                onBlur={() => setTouched((x) => ({ ...x, seats: true }))}
                error={touched.seats ? errors.seats : ''}
              />

              {form.entryType === 'paid' && (
                <InputField
                  label="Price (Rs)"
                  type="number"
                  required
                  min={1}
                  placeholder="500"
                  value={form.priceRs}
                  onChange={(v) => setForm((f) => ({ ...f, priceRs: v }))}
                  onBlur={() => setTouched((x) => ({ ...x, priceRs: true }))}
                  error={touched.priceRs ? errors.priceRs : ''}
                />
              )}
            </div>

            <InputField
              label="Description"
              multiline
              placeholder="Tell people what to expect and what to bring (optional)"
              value={form.description}
              onChange={(v) => setForm((f) => ({ ...f, description: v }))}
            />
          </form>
        </main>
      </div>

      {/* Sticky bottom bar */}
      <div
        style={{
          padding: '12px 16px',
          background: 'var(--color-surface)',
          borderTop: '1px solid var(--color-border)',
          flexShrink: 0,
        }}
      >
        <Button
          type="submit"
          form="create-event-form"
          variant="lime"
          fullWidth
          disabled={!isValid}
          loading={publishing}
          loadingLabel={t('publishing')}
        >
          {editingEvent ? t('saveChanges') : t('publishEvent')}
        </Button>
      </div>

      <Dialog
        open={leaveDialogOpen}
        title="Leave this page?"
        body="Your typed details will be kept as a draft."
        primaryLabel="Keep editing"
        secondaryLabel="Leave"
        onPrimary={() => setLeaveDialogOpen(false)}
        onSecondary={() => {
          setLeaveDialogOpen(false);
          navigate('/organizer');
        }}
        onClose={() => setLeaveDialogOpen(false)}
      />
    </>
  );
};
