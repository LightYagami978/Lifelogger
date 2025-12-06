export interface Activity {
  id: string;
  name: string;
  emoji: string;
  createdAt: number;
}

export interface SubActivity {
  id: string;
  parentId: string;
  name: string;
  emoji: string;
}

export interface LogEntry {
  id: string;
  activityId: string;
  subActivityId: string;
  startTime: number; // Unix timestamp in ms
  durationSeconds: number;
  count?: number; // Reps, pages, etc.
  notes?: string;
}

export interface TimerState {
  isRunning: boolean;
  startTime: number | null; // When the current segment started
  accumulatedSeconds: number; // Duration before last pause
  activityId: string | null;
  subActivityId: string | null;
}

export type ViewMode = 'list' | 'chart';
