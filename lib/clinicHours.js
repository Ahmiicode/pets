export const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function defaultHours(open = "09:00", close = "20:00", closedDays = ["sun"]) {
  return Object.fromEntries(DAYS.map((d) => [d, closedDays.includes(d) ? null : [open, close]]));
}
