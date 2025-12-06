import React, { useState, useMemo } from 'react';
import { Filter, Trash2, Calendar, Clock } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const History = () => {
  const { logs, activities, subActivities, deleteLog } = useApp();
  const [filterActivity, setFilterActivity] = useState<string>('all');
  
  // Sort logs by newest first
  const sortedLogs = useMemo(() => {
    let filtered = logs;
    if (filterActivity !== 'all') {
      filtered = filtered.filter(l => l.activityId === filterActivity);
    }
    return filtered.sort((a, b) => b.startTime - a.startTime);
  }, [logs, filterActivity]);

  const getActivityName = (id: string) => activities.find(a => a.id === id)?.name || 'Unknown';
  const getSubName = (id: string) => subActivities.find(s => s.id === id);

  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString(undefined, {
      weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Calendar className="text-primary dark:text-indigo-400" /> History
        </h1>
        
        <div className="flex items-center space-x-2 bg-white dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700">
           <Filter size={16} className="ml-2 text-gray-400" />
           <select 
             value={filterActivity} 
             onChange={(e) => setFilterActivity(e.target.value)}
             className="bg-transparent text-sm p-2 outline-none text-gray-700 dark:text-gray-200 min-w-[150px]"
           >
             <option value="all">All Activities</option>
             {activities.map(a => (
               <option key={a.id} value={a.id}>{a.emoji} {a.name}</option>
             ))}
           </select>
        </div>
      </div>

      <div className="space-y-3">
        {sortedLogs.map(log => {
          const sub = getSubName(log.subActivityId);
          const activityName = getActivityName(log.activityId);
          
          return (
            <div key={log.id} className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between hover:shadow-md transition">
               <div className="flex items-start gap-4 mb-2 sm:mb-0">
                  <div className="text-3xl bg-gray-50 dark:bg-gray-700 p-2 rounded-lg">{sub?.emoji || '📝'}</div>
                  <div>
                     <div className="flex items-center gap-2">
                        <h3 className="font-bold text-gray-800 dark:text-gray-100">{sub?.name || 'Unknown'}</h3>
                        <span className="text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-100 dark:border-indigo-800">{activityName}</span>
                     </div>
                     <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                        {formatDate(log.startTime)}
                     </p>
                     {log.notes && <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 italic">"{log.notes}"</p>}
                  </div>
               </div>

               <div className="flex items-center justify-between sm:justify-end gap-6 pl-4 sm:pl-0 border-l-2 sm:border-l-0 border-gray-100 dark:border-gray-700">
                  <div className="text-right">
                     <div className="flex items-center gap-1 text-gray-800 dark:text-gray-200 font-mono font-medium">
                        <Clock size={14} className="text-gray-400"/> {formatDuration(log.durationSeconds)}
                     </div>
                     {log.count !== undefined && (
                        <div className="text-sm text-primary dark:text-indigo-400 font-semibold">
                           {log.count} count
                        </div>
                     )}
                  </div>
                  <button 
                    onClick={() => deleteLog(log.id)}
                    className="p-2 text-gray-300 hover:text-red-500 transition"
                  >
                    <Trash2 size={16} />
                  </button>
               </div>
            </div>
          );
        })}

        {sortedLogs.length === 0 && (
          <div className="text-center py-12 text-gray-400">
             No logs found for this filter.
          </div>
        )}
      </div>
    </div>
  );
};