import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Save, Calendar, Clock, Hash, AlignLeft, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const LogEntryPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { getActivity, getSubActivity, addLog } = useApp();

  const activityId = searchParams.get('activityId') || '';
  const subActivityId = searchParams.get('subActivityId') || '';
  const initialDuration = searchParams.get('duration') ? parseInt(searchParams.get('duration')!) : 0;
  const initialTimestamp = searchParams.get('timestamp') ? parseInt(searchParams.get('timestamp')!) : Date.now();
  const mode = searchParams.get('mode') || 'timer'; // timer or manual

  const activity = getActivity(activityId);
  const subActivity = getSubActivity(subActivityId);

  const [duration, setDuration] = useState(Math.round(initialDuration / 60)); // in minutes for input
  const [count, setCount] = useState<number | ''>('');
  const [date, setDate] = useState(new Date(initialTimestamp).toISOString().slice(0, 16));
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!activity || !subActivity) {
      navigate('/');
    }
  }, [activity, subActivity, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityId || !subActivityId) return;

    addLog({
      id: crypto.randomUUID(),
      activityId,
      subActivityId,
      startTime: new Date(date).getTime(),
      durationSeconds: duration * 60,
      count: count === '' ? undefined : Number(count),
      notes
    });

    navigate('/history');
  };

  if (!activity || !subActivity) return null;

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-gray-800 md:rounded-2xl md:shadow-lg md:border md:border-gray-100 dark:border-gray-700 overflow-hidden min-h-[80vh] md:min-h-0">
      <div className="bg-primary p-6 text-white">
         <div className="flex justify-between items-start">
             <h2 className="text-2xl font-bold flex items-center gap-2">
                 {mode === 'timer' ? 'Session Complete' : 'Log Activity'}
             </h2>
             <button onClick={() => navigate(-1)} className="text-white/80 hover:text-white"><X size={24}/></button>
         </div>
         <div className="mt-4 flex items-center space-x-3">
             <span className="text-4xl bg-white/20 p-2 rounded-lg backdrop-blur-sm">{subActivity.emoji}</span>
             <div>
                 <p className="text-indigo-200 text-sm font-medium uppercase">{activity.name}</p>
                 <p className="text-xl font-bold">{subActivity.name}</p>
             </div>
         </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        
        {/* Duration Input */}
        <div>
           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
              <Clock size={16} className="mr-2 text-primary dark:text-indigo-400" /> Duration (minutes)
           </label>
           <input
             type="number"
             min="0"
             value={duration}
             onChange={(e) => setDuration(Number(e.target.value))}
             className="w-full p-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-lg font-mono"
             required
           />
        </div>

        {/* Count/Reps Input */}
        <div>
           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
              <Hash size={16} className="mr-2 text-primary dark:text-indigo-400" /> Count / Reps (Optional)
           </label>
           <input
             type="number"
             min="0"
             value={count}
             onChange={(e) => setCount(e.target.value === '' ? '' : Number(e.target.value))}
             placeholder="e.g. 50 pages, 10 reps"
             className="w-full p-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
           />
        </div>

        {/* Date Time */}
        <div>
           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
              <Calendar size={16} className="mr-2 text-primary dark:text-indigo-400" /> Date & Time
           </label>
           <input
             type="datetime-local"
             value={date}
             onChange={(e) => setDate(e.target.value)}
             className="w-full p-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
             required
           />
        </div>

        {/* Notes */}
        <div>
           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
              <AlignLeft size={16} className="mr-2 text-primary dark:text-indigo-400" /> Notes
           </label>
           <textarea
             value={notes}
             onChange={(e) => setNotes(e.target.value)}
             className="w-full p-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent h-24 resize-none"
             placeholder="How did it go?"
           />
        </div>

        <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition shadow-lg hover:shadow-xl flex items-center justify-center gap-2">
            <Save size={20} /> Save Log
        </button>
      </form>
    </div>
  );
};