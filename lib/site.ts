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

const AREA_CODE = "2";
const LOCAL_NUMBER = "98914174";
const E164 = `+61${AREA_CODE}${LOCAL_NUMBER}`;

/** The restaurant's phone number, as printed, in E.164, and as a `tel:` link target. */
export const PHONE = {
  display: `(0${AREA_CODE}) ${LOCAL_NUMBER.slice(0, 4)} ${LOCAL_NUMBER.slice(4)}`,
  e164: E164,
  href: `tel:${E164}`,
} as const;

export const EMAIL = "souvlucky62@gmail.com";

const SUBURB = "Parramatta";
const STATE = "NSW";
const POSTCODE = "2150";

/** The restaurant's street address. `locality` is the second line of a printed address. */
export const ADDRESS = {
  street: "316 Church St",
  suburb: SUBURB,
  state: STATE,
  postcode: POSTCODE,
  locality: `${SUBURB} ${STATE} ${POSTCODE}`,
} as const;

/** `ADDRESS` as a schema.org `PostalAddress`. */
export const POSTAL_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: ADDRESS.street,
  addressLocality: ADDRESS.suburb,
  addressRegion: ADDRESS.state,
  postalCode: ADDRESS.postcode,
  addressCountry: "AU",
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

const LUNCH = { opens: "11:30", closes: "15:00" } as const;

/** Regular weekly hours, one entry per day, Monday first. */
export const OPENING_HOURS: readonly { day: Weekday; sessions: readonly Session[] }[] = [
  { day: "Monday", sessions: [LUNCH, { opens: "17:00", closes: "21:30" }] },
  { day: "Tuesday", sessions: [{ opens: "17:00", closes: "21:30" }] },
  { day: "Wednesday", sessions: [LUNCH, { opens: "17:00", closes: "21:30" }] },
  { day: "Thursday", sessions: [LUNCH, { opens: "17:00", closes: "21:30" }] },
  { day: "Friday", sessions: [LUNCH, { opens: "17:00", closes: "22:30" }] },
  { day: "Saturday", sessions: [{ opens: "11:30", closes: "22:30" }] },
  { day: "Sunday", sessions: [{ opens: "11:30", closes: "21:30" }] },
];

/**
 * Hours that override `OPENING_HOURS` on the listed `YYYY-MM-DD` dates.
 * An empty `sessions` list means closed.
 */
export const HOLIDAY_HOURS = {
  id: "christmas-2026",
  title: "Christmas & New Year hours",
  dates: [
    { date: "2026-12-25", sessions: [] },
    { date: "2026-12-26", sessions: [{ opens: "17:00", closes: "22:00" }] },
    { date: "2026-12-31", sessions: [{ opens: "17:00", closes: "23:00" }] },
    { date: "2027-01-01", sessions: [{ opens: "17:00", closes: "23:00" }] },
  ],
} as const satisfies {
  id: string;
  title: string;
  dates: readonly { date: string; sessions: readonly Session[] }[];
};

/** Today's date in Sydney as `YYYY-MM-DD`. */
function sydneyToday(now: Date): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-AU", {
      timeZone: "Australia/Sydney",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
      .formatToParts(now)
      .map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/** The `HOLIDAY_HOURS` dates that fall on or after today in Sydney. */
export function upcomingHolidayDates(now = new Date()) {
  const today = sydneyToday(now);
  return HOLIDAY_HOURS.dates.filter(({ date }) => date >= today);
}

/** `"17:00"` → `"5pm"`, `"11:30"` → `"11:30am"`. */
export function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours < 12 ? "am" : "pm";
  const hour = hours % 12 || 12;
  return minutes ? `${hour}:${String(minutes).padStart(2, "0")}${suffix}` : `${hour}${suffix}`;
}

/**
 * `"11:30am - 3pm, 5pm - 9:30pm"`, or `"Closed"` for no sessions. Each
 * range joins its times with U+00A0 and U+2060, so text wraps only after
 * a comma.
 */
export function formatSessions(sessions: readonly Session[]): string {
  if (sessions.length === 0) return "Closed";
  return sessions
    .map(({ opens, closes }) => `${formatTime(opens)}\u00a0-\u2060\u00a0${formatTime(closes)}`)
    .join(", ");
}

/** `"2026-12-25"` → `"Friday 25 December"`. */
export function formatDate(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

/** The weekday of a `YYYY-MM-DD` date. */
export function weekdayOf(date: string): Weekday {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-AU", {
    weekday: "long",
    timeZone: "UTC",
  }) as Weekday;
}

/** The regular sessions on `day`. */
export function sessionsOn(day: Weekday): readonly Session[] {
  return OPENING_HOURS.find((entry) => entry.day === day)?.sessions ?? [];
}
