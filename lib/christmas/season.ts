/** Inclusive December days (visitor's local time) the garden is decorated. */
const FIRST_DAY = 18;
const LAST_DAY = 31;

export function isChristmasSeason(now = new Date()): boolean {
  return now.getMonth() === 11 && now.getDate() >= FIRST_DAY && now.getDate() <= LAST_DAY;
}
