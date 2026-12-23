"use client";

import { useEffect, useState } from "react";
import { FocusTrap, Modal } from "@mantine/core";
import { X } from "lucide-react";
import PillButton from "@/components/ui/PillButton";
import {
  formatDate,
  formatSessions,
  HOLIDAY_HOURS,
  PHONE,
  upcomingHolidayDates,
} from "@/lib/site";

const DISMISSED_KEY = `holiday-hours-dismissed:${HOLIDAY_HOURS.id}`;

/** `sessionStorage`, or `null` where the browser blocks access to it. */
function sessionStore(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/**
 * Shows the `HOLIDAY_HOURS` dates from today on, once per tab session.
 * Stays closed when no date is left, and on the server.
 */
export default function HolidayHoursModal() {
  const [dates, setDates] = useState<ReturnType<typeof upcomingHolidayDates>>([]);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    const upcoming = upcomingHolidayDates();
    if (upcoming.length > 0 && sessionStore()?.getItem(DISMISSED_KEY) == null) {
      setDates(upcoming);
      setOpened(true);
    }
  }, []);

  const close = () => {
    sessionStore()?.setItem(DISMISSED_KEY, "1");
    setOpened(false);
  };

  return (
    <Modal
      opened={opened}
      onClose={close}
      centered
      radius="lg"
      padding={0}
      size={480}
      withCloseButton={false}
      overlayProps={{ color: "var(--color-midnight)", backgroundOpacity: 0.6, blur: 2 }}
      transitionProps={{ transition: "fade", duration: 200 }}
    >
      <div className="relative p-8 text-center">
        <FocusTrap.InitialFocus />
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-4 top-7 rounded-full p-3 text-story transition-colors hover:bg-sky-wash hover:text-aegean"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>

        <Modal.Title fz="1.875rem" lh={1.2} className="text-aegean px-10 text-balance">
          {HOLIDAY_HOURS.title}
        </Modal.Title>

        <dl className="mt-6 divide-y divide-sky-wash text-left">
          {dates.map(({ date, sessions }) => (
            <div key={date} className="flex items-baseline justify-between gap-4 py-3">
              <dt className="font-medium text-ink">{formatDate(date)}</dt>
              <dd className="text-story whitespace-nowrap">{formatSessions(sessions)}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 text-sm text-story">All other days keep our regular hours.</p>

        <div className="mt-6">
          <PillButton href={PHONE.href} onNavigate={close}>
            Call to Book
          </PillButton>
        </div>
      </div>
    </Modal>
  );
}
