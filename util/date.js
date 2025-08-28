const weekday = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function getWeekDay(date) {
  return weekday[new Date(date).getDay()];
}
