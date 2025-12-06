import { Activity, SubActivity, LogEntry } from '../types';

const KEYS = {
  ACTIVITIES: 'lifelogger_activities',
  SUB_ACTIVITIES: 'lifelogger_sub_activities',
  LOGS: 'lifelogger_logs',
};

export const StorageService = {
  getActivities: (): Activity[] => {
    const data = localStorage.getItem(KEYS.ACTIVITIES);
    return data ? JSON.parse(data) : [];
  },
  saveActivities: (activities: Activity[]) => {
    localStorage.setItem(KEYS.ACTIVITIES, JSON.stringify(activities));
  },

  getSubActivities: (): SubActivity[] => {
    const data = localStorage.getItem(KEYS.SUB_ACTIVITIES);
    return data ? JSON.parse(data) : [];
  },
  saveSubActivities: (subActivities: SubActivity[]) => {
    localStorage.setItem(KEYS.SUB_ACTIVITIES, JSON.stringify(subActivities));
  },

  getLogs: (): LogEntry[] => {
    const data = localStorage.getItem(KEYS.LOGS);
    return data ? JSON.parse(data) : [];
  },
  saveLogs: (logs: LogEntry[]) => {
    localStorage.setItem(KEYS.LOGS, JSON.stringify(logs));
  },
};
