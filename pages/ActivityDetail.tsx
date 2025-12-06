import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Plus, Trash2, Clock, Edit3, Edit2, Check, X, AlertTriangle, Flame, MoreVertical } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { SubActivity } from '../types';

export const ActivityDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    getActivity, editActivity, subActivities, addSubActivity, editSubActivity, deleteSubActivity, 
    startTimer, timer, getActivityStreak 
  } = useApp();
  
  const activity = getActivity(id || '');
  const relatedSubs = subActivities.filter(s => s.parentId === id);
  const streak = id ? getActivityStreak(id) : 0;

  const [isAdding, setIsAdding] = useState(false);
  const [subName, setSubName] = useState('');
  const [subEmoji, setSubEmoji] = useState('🔹');

  // Activity Edit State
  const [isEditingActivity, setIsEditingActivity] = useState(false);
  const [actName, setActName] = useState('');
  const [actEmoji, setActEmoji] = useState('');

  // SubActivity Edit State
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [editSubName, setEditSubName] = useState('');
  const [editSubEmoji, setEditSubEmoji] = useState('');

  // Menu State
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Delete Confirmation State
  const [deletingSubId, setDeletingSubId] = useState<string | null>(null);

  if (!activity) return <div className="p-8 text-center text-gray-500 dark:text-gray-400">Activity not found.</div>;

  // --- Main Activity Handlers ---
  const startEditActivity = () => {
    setActName(activity.name);
    setActEmoji(activity.emoji);
    setIsEditingActivity(true);
  };

  const saveEditActivity = () => {
    if (actName.trim()) {
      editActivity(activity.id, actName.trim(), actEmoji);
      setIsEditingActivity(false);
    }
  };

  // --- Sub Activity Creation Handlers ---
  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (subName.trim()) {
      addSubActivity(activity.id, subName.trim(), subEmoji);
      setSubName('');
      setSubEmoji('🔹');
      setIsAdding(false);
    }
  };

  // --- Sub Activity Edit Handlers ---
  const startEditSub = (sub: SubActivity) => {
    setEditingSubId(sub.id);
    setEditSubName(sub.name);
    setEditSubEmoji(sub.emoji);
  };

  const saveEditSub = () => {
    if (editingSubId && editSubName.trim()) {
      editSubActivity(editingSubId, editSubName.trim(), editSubEmoji);
      setEditingSubId(null);
    }
  };

  // --- Delete Sub Activity Handlers ---
  const confirmDeleteSub = () => {
    if (deletingSubId) {
      deleteSubActivity(deletingSubId);
      setDeletingSubId(null);
    }
  };

  const handleStartTimer = (subId: string) => {
    startTimer(activity.id, subId);
  };

  const handleManualLog = (subId: string) => {
    const query = new URLSearchParams({
      activityId: activity.id,
      subActivityId: subId,
      mode: 'manual'
    }).toString();
    navigate(`/log-entry?${query}`);
  };

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/')} className="flex items-center text-gray-500 dark:text-gray-400 hover:text-primary transition-colors">
        <ArrowLeft size={20} className="mr-1" /> Back
      </button>

      {/* Main Activity Header */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        {isEditingActivity ? (
            <div className="flex items-center gap-3 animate-in fade-in">
                <input
                  value={actEmoji}
                  onChange={e => setActEmoji(e.target.value)}
                  className="text-4xl w-16 text-center border-b-2 border-primary bg-transparent text-gray-900 dark:text-white focus:outline-none"
                  autoFocus
                />
                <div className="flex-1">
                   <input 
                      value={actName}
                      onChange={e => setActName(e.target.value)}
                      className="text-3xl font-bold text-gray-900 dark:text-white w-full border-b-2 border-primary bg-transparent focus:outline-none px-1"
                      placeholder="Activity Name"
                   />
                </div>
                <button onClick={saveEditActivity} className="p-2 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-full hover:bg-green-200 dark:hover:bg-green-800">
                    <Check size={20} />
                </button>
                <button onClick={() => setIsEditingActivity(false)} className="p-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600">
                    <X size={20} />
                </button>
            </div>
        ) : (
            <div className="flex items-center justify-between group">
                <div className="flex items-center space-x-4">
                    <span className="text-6xl">{activity.emoji}</span>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                          {activity.name}
                          {streak > 0 && (
                            <span className="flex items-center text-sm font-bold text-orange-500 bg-orange-50 dark:bg-orange-900/20 px-3 py-1 rounded-full border border-orange-100 dark:border-orange-800/50">
                                <Flame size={14} className="mr-1 fill-current" /> {streak} Day Streak
                            </span>
                          )}
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400">{relatedSubs.length} sub-activities</p>
                    </div>
                </div>
                <button 
                  onClick={startEditActivity}
                  className="p-2 text-gray-300 hover:text-primary hover:bg-indigo-50 dark:hover:bg-gray-700 rounded-lg transition"
                >
                  <Edit2 size={20} />
                </button>
            </div>
        )}
      </div>

      <div className="flex items-center justify-between">
         <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">Sub-Activities</h2>
         <button onClick={() => setIsAdding(!isAdding)} className="text-primary font-medium hover:underline flex items-center">
            <Plus size={18} className="mr-1" /> Add New
         </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAdd} className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-inner border border-indigo-50 dark:border-gray-700 animate-in slide-in-from-top-2">
           <div className="flex gap-3">
             <input
              type="text"
              value={subEmoji}
              onChange={(e) => setSubEmoji(e.target.value)}
              className="w-14 text-center text-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg outline-none focus:border-primary p-2"
              placeholder="Emoji"
            />
            <input
              type="text"
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              className="flex-1 p-2 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg outline-none focus:border-primary"
              placeholder="Name (e.g., Push-ups)"
              autoFocus
            />
            <button type="submit" className="bg-primary text-white px-4 rounded-lg font-medium hover:bg-indigo-700 transition">Add</button>
           </div>
        </form>
      )}

      {/* Delete Confirmation Modal */}
      {deletingSubId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4 border border-gray-100 dark:border-gray-700">
             <div className="flex items-center gap-3 text-amber-500 mb-2">
                <AlertTriangle size={28} />
                <h3 className="font-bold text-lg text-gray-800 dark:text-white">Delete Sub-Activity?</h3>
             </div>
             <p className="text-gray-600 dark:text-gray-300">
               Are you sure you want to delete this sub-activity?
             </p>
             <div className="flex justify-end gap-2 mt-4">
                <button 
                  onClick={() => setDeletingSubId(null)} 
                  className="px-5 py-2.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDeleteSub} 
                  className="px-5 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium shadow-md flex items-center gap-2"
                >
                  <Trash2 size={18} /> Delete
                </button>
             </div>
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {relatedSubs.map(sub => (
          <div key={sub.id} className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center justify-between group hover:border-indigo-200 dark:hover:border-indigo-900 transition">
             
             {editingSubId === sub.id ? (
                // Edit Mode for SubActivity
                <div className="flex-1 flex gap-2 items-center mr-2">
                    <input
                      value={editSubEmoji}
                      onChange={e => setEditSubEmoji(e.target.value)}
                      className="w-12 text-center text-xl border border-primary bg-transparent text-gray-900 dark:text-white rounded-lg p-1 outline-none"
                    />
                    <input
                      value={editSubName}
                      onChange={e => setEditSubName(e.target.value)}
                      className="flex-1 border border-primary bg-transparent rounded-lg p-1 px-2 outline-none font-semibold text-gray-800 dark:text-white"
                      autoFocus
                    />
                    <button onClick={saveEditSub} className="p-1.5 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-md hover:bg-green-200 dark:hover:bg-green-800">
                        <Check size={16} />
                    </button>
                    <button onClick={() => setEditingSubId(null)} className="p-1.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600">
                        <X size={16} />
                    </button>
                </div>
             ) : (
                // View Mode for SubActivity
                <div className="flex items-center space-x-3">
                    <span className="text-2xl bg-gray-50 dark:bg-gray-700 p-2 rounded-lg">{sub.emoji}</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-100">{sub.name}</span>
                </div>
             )}
             
             {/* Actions */}
             {!editingSubId && (
                <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleManualLog(sub.id)}
                      className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                      title="Manual Log"
                    >
                       <Edit3 size={18} />
                    </button>

                    {timer.isRunning && timer.subActivityId === sub.id ? (
                        <div className="px-3 py-2 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-lg text-sm font-bold flex items-center">
                            <Clock size={16} className="mr-2 animate-spin" /> Timing...
                        </div>
                    ) : (
                        <button 
                        onClick={() => handleStartTimer(sub.id)}
                        disabled={timer.isRunning && timer.subActivityId !== sub.id}
                        className={`px-4 py-2 rounded-lg flex items-center text-sm font-medium transition ${timer.isRunning ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed' : 'bg-primary text-white hover:bg-indigo-700 shadow-md hover:shadow-lg'}`}
                        >
                        <Play size={16} className="mr-2 fill-current" /> Start
                        </button>
                    )}
                    
                     {/* 3 Dot Menu */}
                     <div className="relative">
                        <button 
                            onClick={(e) => { e.stopPropagation(); setActiveMenuId(activeMenuId === sub.id ? null : sub.id); }}
                            className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                        >
                            <MoreVertical size={18} />
                        </button>
                        
                        {activeMenuId === sub.id && (
                            <>
                                <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                                <div className="absolute right-0 top-full mt-1 w-36 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-20 overflow-hidden animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); startEditSub(sub); setActiveMenuId(null); }}
                                        className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 flex items-center gap-2"
                                    >
                                        <Edit2 size={14} /> Edit
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setDeletingSubId(sub.id); setActiveMenuId(null); }}
                                        className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                                    >
                                        <Trash2 size={14} /> Delete
                                    </button>
                                </div>
                            </>
                        )}
                     </div>
                 </div>
             )}
          </div>
        ))}

        {relatedSubs.length === 0 && !isAdding && (
            <div className="text-center py-8 text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
                No sub-activities yet. Add one to start logging!
            </div>
        )}
      </div>
    </div>
  );
};