import { atom } from "nanostores";
import { todayOutOf365 } from "../utils/dates";

export interface DateRangeFilter {
  from: Date;
  to: Date;
  range: [number, number];
}

export interface MapFilters {
  query: string;
  dateRange: DateRangeFilter;
  showIndoor: boolean;
  showOpenAir: boolean;
  showPast: boolean;
}

function getDaysInYear(year: number): number {
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  return isLeap ? 366 : 365;
}

export function createDefaultFilters(targetYear: number): MapFilters {
  const maxDay = getDaysInYear(targetYear);

  return {
    query: "",
    dateRange: {
      from: new Date(Date.UTC(targetYear, 0, 1, 0, 0, 0, 0)),
      to: new Date(Date.UTC(targetYear, 11, 31, 23, 59, 59, 999)),
      range: [1, maxDay],
    },
    showIndoor: true,
    showOpenAir: true,
    showPast: true,
  };
}

export function getNowToEndOfYearRange(targetYear: number): DateRangeFilter {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const maxDay = getDaysInYear(targetYear);

  if (targetYear < currentYear) {
    return {
      from: new Date(Date.UTC(targetYear, 11, 31, 23, 59, 59, 999)),
      to: new Date(Date.UTC(targetYear, 11, 31, 23, 59, 59, 999)),
      range: [maxDay, maxDay],
    };
  }

  if (targetYear > currentYear) {
    return {
      from: new Date(Date.UTC(targetYear, 0, 1, 0, 0, 0, 0)),
      to: new Date(Date.UTC(targetYear, 11, 31, 23, 59, 59, 999)),
      range: [1, maxDay],
    };
  }

  return {
    from: now,
    to: new Date(Date.UTC(targetYear, 11, 31, 23, 59, 59, 999)),
    range: [todayOutOf365(now), maxDay],
  };
}

const initialYear = new Date().getUTCFullYear();

export const defaultFilters: MapFilters = createDefaultFilters(initialYear);

export const nowToEndOfYearRange: DateRangeFilter = getNowToEndOfYearRange(initialYear);

export const mapFiltersAtom = atom<MapFilters>(defaultFilters);
