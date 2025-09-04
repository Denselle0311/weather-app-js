import { uppercaseFirstLetter } from "./char.js";

const weekday = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

const month = [
  "january",
  "febuary",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

export function getWeekDayDDDD(date) {
  return weekday[date.getDay()];
}

export function getMonthMMMM(date) {
  return month[date.getMonth()];
}

export function getYearYY(date) {
  return date.getFullYear().toString().slice(2);
}

export function getTimeLocale(date) {
  return date.toLocaleTimeString();
}

export function getCurrentTime(initialMill) {
  const elapseMill = Date.now() - initialMill;
  const currentMill = initialMill + elapseMill;
  const time = getTimeLocale(new Date(currentMill));
  return {
    time: time.slice(0, 4),
    inMilli: currentMill,
  };
}

export function formattedDate(dateMilli) {
  const date = new Date(dateMilli);
  const day = date.getDay();
  const week = getWeekDayDDDD(date);
  const month = getMonthMMMM(date).slice(0, 3);
  const year = getYearYY(date);

  return `${uppercaseFirstLetter(week)}, ${day} ${uppercaseFirstLetter(
    month
  )} '${year}`;
}
