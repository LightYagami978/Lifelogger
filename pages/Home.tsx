import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, ChevronRight, Activity as ActivityIcon, Edit2, X, AlertTriangle, Flame, MoreVertical } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { Activity } from '../types';

export const Home = () => {
  const { activities, addActivity, editActivity, deleteActivity, logs, getActivityStreak } = useApp();
  const navigate = useNavigate();
  const [isAdding, setIsAdding] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  
  // Form State
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('⚡');

  const handleAddStart = () => {
    setName('');
    setEmoji('⚡');
    setIsAdding(true);
  };

  const handleEditStart = (e: React.MouseEvent, activity: Activity) => {
    e.stopPropagation(); // Stop menu from closing immediately if caught by bubble
    setEditingActivity(activity);
    setName(activity.name);
    setEmoji(activity.emoji);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingActivity) {
      editActivity(editingActivity.id, name.trim(), emoji);
      setEditingActivity(null);
    } else {
      addActivity(name.trim(), emoji);
      setIsAdding(false);
    }
    setName('');
    setEmoji('⚡');
  };

  const handleClose = () => {
    setIsAdding(false);
    setEditingActivity(null);
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setDeletingId(id);
  };

  const confirmDelete = () => {
    if (deletingId) {
      deleteActivity(deletingId);
      setDeletingId(null);
    }
  };

  const getTodayDuration = (activityId: string) => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    
    return logs
      .filter(l => l.activityId === activityId && l.startTime >= startOfDay.getTime())
      .reduce((acc, curr) => acc + curr.durationSeconds, 0);
  };

  const formatDuration = (seconds: number) => {
    if (seconds === 0) return '0m';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
           <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Activities</h1>
           <p className="text-gray-500 dark:text-gray-400">Track your habits and progress.</p>
        </div>
        <button 
          onClick={handleAddStart}
          className="bg-primary text-white p-3 rounded-full shadow-lg hover:bg-indigo-700 transition active:scale-95"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* Add/Edit Modal */}
      {(isAdding || editingActivity) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4 border border-gray-100 dark:border-gray-700">
             <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg text-gray-800 dark:text-white">
                  {editingActivity ? 'Edit Activity' : 'New Activity'}
                </h3>
                <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                  <X size={20} />
                </button>
             </div>
             <form onSubmit={handleSubmit}>
                <div className="flex gap-3 mb-6">
                  <input
                    type="text"
                    value={emoji}
                    onChange={(e) => setEmoji(e.target.value)}
                    className="w-16 text-center text-3xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none py-3"
                    placeholder="⚡"
                    maxLength={2}
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="flex-1 p-3 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-lg"
                    placeholder="Activity Name"
                    autoFocus
                  />
                </div>
                <div className="flex justify-end gap-2">
                   <button type="button" onClick={handleClose} className="px-5 py-2.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg font-medium">Cancel</button>
                   <button type="submit" className="px-5 py-2.5 bg-primary text-white rounded-lg hover:bg-indigo-700 font-medium shadow-md">
                     {editingActivity ? 'Save Changes' : 'Create Activity'}
                   </button>
                </div>
             </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4 border border-gray-100 dark:border-gray-700">
             <div className="flex items-center gap-3 text-amber-500 mb-2">
                <AlertTriangle size={28} />
                <h3 className="font-bold text-lg text-gray-800 dark:text-white">Delete Activity?</h3>
             </div>
             <p className="text-gray-600 dark:text-gray-300">
               Are you sure you want to delete this activity? All associated sub-activities will also be removed.
             </p>
             <div className="flex justify-end gap-2 mt-4">
                <button 
                  onClick={() => setDeletingId(null)} 
                  className="px-5 py-2.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDelete} 
                  className="px-5 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium shadow-md flex items-center gap-2"
                >
                  <Trash2 size={18} /> Delete
                </button>
             </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {activities.map(activity => {
          const streak = getActivityStreak(activity.id);
          return (
            <div 
              key={activity.id}
              onClick={() => navigate(`/activity/${activity.id}`)}
              className="group bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md hover:border-indigo-100 dark:hover:border-indigo-900 transition-all cursor-pointer relative"
            >
               <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4">
                     <span className="text-4xl group-hover:scale-110 transition-transform duration-300">{activity.emoji}</span>
                     <div>
                       <div className="flex items-center gap-2">
                         <h3 className="font-bold text-lg text-gray-800 dark:text-white">{activity.name}</h3>
                         {streak > 0 && (
                           <span className="flex items-center text-xs font-bold text-orange-500 bg-orange-100 dark:bg-orange-900/30 px-2 py-0.5 rounded-full border border-orange-200 dark:border-orange-800">
                              <Flame size={10} className="mr-0.5 fill-current" /> {streak}
                           </span>
                         )}
                       </div>
                       <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center mt-1">
                          <ActivityIcon size={14} className="mr-1" />
                          Today: {formatDuration(getTodayDuration(activity.id))}
                       </p>
                     </div>
                  </div>
                  {/* Menu Button - Replaces previous hover actions and Chevron */}
                  <div className="relative">
                    <button 
                        onClick={(e) => { e.stopPropagation(); setActiveMenuId(activeMenuId === activity.id ? null : activity.id); }}
                        className="p-2 -mr-2 -mt-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                    >
                        <MoreVertical size={20} />
                    </button>
                    
                    {activeMenuId === activity.id && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={(e) => { e.stopPropagation(); setActiveMenuId(null); }} />
                            <div className="absolute right-0 top-full mt-1 w-36 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-20 overflow-hidden animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                                <button
                                    onClick={(e) => { handleEditStart(e, activity); setActiveMenuId(null); }}
                                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 flex items-center gap-2"
                                >
                                    <Edit2 size={14} /> Edit
                                </button>
                                <button
                                    onClick={(e) => { handleDeleteClick(e, activity.id); setActiveMenuId(null); }}
                                    className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                                >
                                    <Trash2 size={14} /> Delete
                                </button>
                            </div>
                        </>
                    )}
                 </div>
               </div>
            </div>
          );
        })}

        {activities.length === 0 && !isAdding && (
            <div className="col-span-full py-12 flex flex-col items-center justify-center text-center text-gray-400 dark:text-gray-500">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                    <Plus size={32} className="text-gray-300 dark:text-gray-600" />
                </div>
                <p>No activities yet. Tap + to start tracking!</p>
            </div>
        )}
      </div>
    </div>
  );
};
