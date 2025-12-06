import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { Activity, SubActivity, LogEntry, TimerState } from '../types';
import { StorageService } from '../services/storage';

interface AppContextType {
  activities: Activity[];
  subActivities: SubActivity[];
  logs: LogEntry[];
  timer: TimerState;
  
  addActivity: (name: string, emoji: string) => void;
  editActivity: (id: string, name: string, emoji: string) => void;
  deleteActivity: (id: string) => void;
  
  addSubActivity: (parentId: string, name: string, emoji: string) => void;
  editSubActivity: (id: string, name: string, emoji: string) => void;
  deleteSubActivity: (id: string) => void;
  
  addLog: (log: LogEntry) => void;
  deleteLog: (id: string) => void;
  
  startTimer: (activityId: string, subActivityId: string) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: () => LogEntry | null; // Returns draft log
  cancelTimer: () => void;
  
  getActivity: (id: string) => Activity | undefined;
  getSubActivity: (id: string) => SubActivity | undefined;
  
  getActivityStreak: (activityId: string) => number;

  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [subActivities, setSubActivities] = useState<SubActivity[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  
  const [timer, setTimer] = useState<TimerState>({
    isRunning: false,
    startTime: null,
    accumulatedSeconds: 0,
    activityId: null,
    subActivityId: null,
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Apply theme class to html element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Load initial data
  useEffect(() => {
    setActivities(StorageService.getActivities());
    setSubActivities(StorageService.getSubActivities());
    setLogs(StorageService.getLogs());
    
    // Check for saved timer state could go here, omitting for simplicity
  }, []);

  // Persist data on change
  useEffect(() => { StorageService.saveActivities(activities); }, [activities]);
  useEffect(() => { StorageService.saveSubActivities(subActivities); }, [subActivities]);
  useEffect(() => { StorageService.saveLogs(logs); }, [logs]);

  const addActivity = (name: string, emoji: string) => {
    const newActivity: Activity = {
      id: crypto.randomUUID(),
      name,
      emoji,
      createdAt: Date.now(),
    };
    setActivities(prev => [...prev, newActivity]);
  };

  const editActivity = (id: string, name: string, emoji: string) => {
    setActivities(prev => prev.map(a => a.id === id ? { ...a, name, emoji } : a));
  };

  const deleteActivity = (id: string) => {
    setActivities(prev => prev.filter(a => a.id !== id));
    setSubActivities(prev => prev.filter(s => s.parentId !== id));
    // Optional: Delete logs associated? Keeping them for history usually better.
  };

  const addSubActivity = (parentId: string, name: string, emoji: string) => {
    const newSub: SubActivity = {
      id: crypto.randomUUID(),
      parentId,
      name,
      emoji,
    };
    setSubActivities(prev => [...prev, newSub]);
  };

  const editSubActivity = (id: string, name: string, emoji: string) => {
    setSubActivities(prev => prev.map(s => s.id === id ? { ...s, name, emoji } : s));
  };

  const deleteSubActivity = (id: string) => {
    setSubActivities(prev => prev.filter(s => s.id !== id));
  };

  const addLog = (log: LogEntry) => {
    setLogs(prev => [...prev, log]);
  };

  const deleteLog = (id: string) => {
    setLogs(prev => prev.filter(l => l.id !== id));
  };

  const getActivity = (id: string) => activities.find(a => a.id === id);
  const getSubActivity = (id: string) => subActivities.find(s => s.id === id);

  // Timer Logic
  const startTimer = (activityId: string, subActivityId: string) => {
    setTimer({
      isRunning: true,
      startTime: Date.now(),
      accumulatedSeconds: 0,
      activityId,
      subActivityId
    });
  };

  const pauseTimer = useCallback(() => {
    if (!timer.isRunning || !timer.startTime) return;
    const elapsed = (Date.now() - timer.startTime) / 1000;
    setTimer(prev => ({
      ...prev,
      isRunning: false,
      startTime: null,
      accumulatedSeconds: prev.accumulatedSeconds + elapsed
    }));
  }, [timer]);

  const resumeTimer = useCallback(() => {
    if (timer.isRunning) return;
    setTimer(prev => ({
      ...prev,
      isRunning: true,
      startTime: Date.now()
    }));
  }, [timer]);

  const stopTimer = useCallback((): LogEntry | null => {
    if (!timer.activityId || !timer.subActivityId) return null;
    
    let totalSeconds = timer.accumulatedSeconds;
    if (timer.isRunning && timer.startTime) {
      totalSeconds += (Date.now() - timer.startTime) / 1000;
    }

    const draftLog: LogEntry = {
      id: crypto.randomUUID(),
      activityId: timer.activityId,
      subActivityId: timer.subActivityId,
      startTime: Date.now(),
      durationSeconds: Math.floor(totalSeconds),
      count: 0,
      notes: ''
    };

    setTimer({
      isRunning: false,
      startTime: null,
      accumulatedSeconds: 0,
      activityId: null,
      subActivityId: null
    });
    
    return draftLog;
  }, [timer]);

  const cancelTimer = () => {
    setTimer({
      isRunning: false,
      startTime: null,
      accumulatedSeconds: 0,
      activityId: null,
      subActivityId: null
    });
  };

  const getActivityStreak = useCallback((activityId: string) => {
    const activityLogs = logs.filter(l => l.activityId === activityId);
    if (activityLogs.length === 0) return 0;

    const uniqueDays = new Set<number>();
    activityLogs.forEach(log => {
      const d = new Date(log.startTime);
      d.setHours(0, 0, 0, 0);
      uniqueDays.add(d.getTime());
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTime = today.getTime();

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayTime = yesterday.getTime();

    let currentCheckTime = todayTime;

    // Check if the streak is active (logged today or yesterday)
    if (!uniqueDays.has(todayTime)) {
      if (uniqueDays.has(yesterdayTime)) {
        currentCheckTime = yesterdayTime;
      } else {
        return 0; // Streak broken
      }
    }

    let streak = 0;
    while (uniqueDays.has(currentCheckTime)) {
      streak++;
      currentCheckTime -= 86400000; // Minus one day in ms
    }
    return streak;
  }, [logs]);

  return (
    <AppContext.Provider value={{
      activities, subActivities, logs, timer,
      addActivity, editActivity, deleteActivity, 
      addSubActivity, editSubActivity, deleteSubActivity,
      addLog, deleteLog, getActivity, getSubActivity,
      startTimer, pauseTimer, resumeTimer, stopTimer, cancelTimer,
      getActivityStreak,
      theme, toggleTheme
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};
