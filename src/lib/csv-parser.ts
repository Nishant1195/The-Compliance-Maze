import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
import { ClientProfile, CalendarEntry, MissedDeadline } from '@/types';

const DATA_DIR = path.join(process.cwd(), 'data');

export function parseClientProfiles(): ClientProfile[] {
  const filePath = path.join(DATA_DIR, 'client_profiles.csv');
  const fileContent = fs.readFileSync(filePath, 'utf8');
  const { data } = Papa.parse(fileContent, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });
  return data as ClientProfile[];
}

export function parseComplianceCalendar(): CalendarEntry[] {
  const filePath = path.join(DATA_DIR, 'compliance_calendar_master.csv');
  const fileContent = fs.readFileSync(filePath, 'utf8');
  const { data } = Papa.parse(fileContent, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });
  return data as CalendarEntry[];
}

export function parseMissedDeadlines(): MissedDeadline[] {
  const filePath = path.join(DATA_DIR, 'missed_deadlines_log.csv');
  const fileContent = fs.readFileSync(filePath, 'utf8');
  const { data } = Papa.parse(fileContent, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });
  return data as MissedDeadline[];
}
