/**
 * Single source of truth for the site's public origin.
 *
 * Set NEXT_PUBLIC_SITE_URL per environment (production, preview, local) so the
 * canonical URL always matches the host actually being served. Everything that
 * emits an absolute URL (metadataBase, JSON-LD, sitemap, robots) reads from
 * here rather than hardcoding the domain.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.thesouvluckycountry.com.au"
).replace(/\/+$/, "");

/** Absolute URL for a site-relative path, e.g. absoluteUrl("/menu"). */
export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** The restaurant's phone number, as printed and as a `tel:` link target. */
export const PHONE = {
  display: "(02) 9891 4174",
  href: "tel:+61298914174",
} as const;

export type Weekday =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

/** An opening session in 24-hour `HH:MM`, Sydney local time. */
export type Session = { opens: string; closes: string };

/** Regular weekly hours. Each day appears in exactly one group. */
export const OPENING_HOURS: readonly {
  days: readonly Weekday[];
  sessions: readonly Session[];
}[] = [
  {
    days: ["Monday", "Wednesday", "Thursday"],
    sessions: [
      { opens: "11:30", closes: "15:00" },
      { opens: "17:00", closes: "21:30" },
    ],
  },
  { days: ["Tuesday"], sessions: [{ opens: "17:00", closes: "21:30" }] },
  {
    days: ["Friday"],
    sessions: [
      { opens: "11:30", closes: "15:00" },
      { opens: "17:00", closes: "22:30" },
    ],
  },
  { days: ["Saturday"], sessions: [{ opens: "11:30", closes: "22:30" }] },
  { days: ["Sunday"], sessions: [{ opens: "11:30", closes: "21:30" }] },
];

/**
 * Holiday hours that override `OPENING_HOURS` on the listed `YYYY-MM-DD`
 * dates. An empty `sessions` list means closed. The notice shows until
 * `showUntil`.
 */
export const HOLIDAY_HOURS = {
  id: "christmas-2026",
  title: "Christmas & New Year hours",
  showUntil: "2027-01-02T00:00:00+11:00",
  dates: [
    { date: "2026-12-25", sessions: [] },
    { date: "2026-12-26", sessions: [{ opens: "17:00", closes: "22:00" }] },
    { date: "2026-12-31", sessions: [{ opens: "17:00", closes: "23:00" }] },
    { date: "2027-01-01", sessions: [{ opens: "17:00", closes: "23:00" }] },
  ],
} as const satisfies {
  id: string;
  title: string;
  showUntil: string;
  dates: readonly { date: string; sessions: readonly Session[] }[];
};

/** `"17:00"` → `"5pm"`, `"11:30"` → `"11:30am"`. */
export function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours < 12 ? "am" : "pm";
  const hour = hours % 12 || 12;
  return minutes ? `${hour}:${String(minutes).padStart(2, "0")}${suffix}` : `${hour}${suffix}`;
}

/** `"11:30am - 3pm, 5pm - 9:30pm"`, or `"Closed"` for no sessions. */
export function formatSessions(sessions: readonly Session[]): string {
  if (sessions.length === 0) return "Closed";
  return sessions
    .map(({ opens, closes }) => `${formatTime(opens)} - ${formatTime(closes)}`)
    .join(", ");
}

/** `["Monday", "Wednesday", "Thursday"]` → `"Monday, Wednesday & Thursday"`. */
export function formatDays(days: readonly Weekday[]): string {
  return days.length > 1
    ? `${days.slice(0, -1).join(", ")} & ${days[days.length - 1]}`
    : days[0];
}

/** `"2026-12-25"` → `"Friday 25 December"`. */
export function formatDate(date: string): string {
  return new Date(`${date}T12:00:00+11:00`).toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Australia/Sydney",
  });
}

/** The sessions of the group that holds `day`. */
export function sessionsOn(day: Weekday): readonly Session[] {
  return OPENING_HOURS.find(({ days }) => days.includes(day))?.sessions ?? [];
}
