import React from 'react';
import { useApp } from '../contexts/AppContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export const Analytics = () => {
  const { logs, activities, subActivities, theme } = useApp();

  // Data for Pie Chart (Total time per activity)
  const activityData = activities.map(act => {
    const totalSeconds = logs
      .filter(l => l.activityId === act.id)
      .reduce((acc, curr) => acc + curr.durationSeconds, 0);
    return {
      name: act.name,
      value: Math.round(totalSeconds / 60), // minutes
      emoji: act.emoji
    };
  }).filter(d => d.value > 0);

  // Data for Bar Chart (Logs count per day - last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    d.setHours(0,0,0,0);
    return d;
  });

  const dailyData = last7Days.map(date => {
    const nextDay = new Date(date);
    nextDay.setDate(date.getDate() + 1);
    
    const dayLogs = logs.filter(l => l.startTime >= date.getTime() && l.startTime < nextDay.getTime());
    const totalMinutes = Math.round(dayLogs.reduce((acc, l) => acc + l.durationSeconds, 0) / 60);
    
    return {
      name: date.toLocaleDateString('en-US', { weekday: 'short' }),
      minutes: totalMinutes
    };
  });

  const chartTextColor = theme === 'dark' ? '#9CA3AF' : '#6B7280';
  const tooltipStyle = theme === 'dark' 
    ? { backgroundColor: '#1F2937', border: '1px solid #374151', color: '#F3F4F6' } 
    : { backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', color: '#1F2937' };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
         <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 min-h-[300px] flex flex-col">
           <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-4">Total Time Distribution</h3>
           {activityData.length > 0 ? (
             <div className="flex-1 w-full h-64">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={activityData}
                     cx="50%"
                     cy="50%"
                     innerRadius={60}
                     outerRadius={80}
                     paddingAngle={5}
                     dataKey="value"
                     stroke="none"
                   >
                     {activityData.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                     ))}
                   </Pie>
                   <Tooltip contentStyle={tooltipStyle} />
                 </PieChart>
               </ResponsiveContainer>
               <div className="flex flex-wrap gap-2 justify-center mt-4">
                  {activityData.map((d, i) => (
                    <div key={i} className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                       <span className="w-3 h-3 rounded-full mr-1" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                       {d.name} ({d.value}m)
                    </div>
                  ))}
               </div>
             </div>
           ) : (
             <div className="flex-1 flex items-center justify-center text-gray-400">No data available</div>
           )}
        </div>

        {/* Bar Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 min-h-[300px] flex flex-col">
           <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-4">Daily Activity (Minutes)</h3>
           <div className="flex-1 w-full h-64">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={dailyData}>
                 <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} tick={{fill: chartTextColor}} />
                 <YAxis fontSize={12} tickLine={false} axisLine={false} tick={{fill: chartTextColor}} />
                 <Tooltip cursor={{fill: theme === 'dark' ? '#374151' : '#f3f4f6'}} contentStyle={tooltipStyle} />
                 <Bar dataKey="minutes" fill="#4F46E5" radius={[4, 4, 0, 0]} barSize={30} />
               </BarChart>
             </ResponsiveContainer>
           </div>
        </div>
      </div>
      
      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
         <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-900/50">
            <p className="text-xs text-indigo-600 dark:text-indigo-300 font-bold uppercase">Total Logs</p>
            <p className="text-2xl font-bold text-indigo-900 dark:text-indigo-100">{logs.length}</p>
         </div>
         <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-xl border border-green-100 dark:border-green-900/50">
            <p className="text-xs text-green-600 dark:text-green-300 font-bold uppercase">Total Hours</p>
            <p className="text-2xl font-bold text-green-900 dark:text-green-100">{(logs.reduce((acc, l) => acc + l.durationSeconds, 0) / 3600).toFixed(1)}</p>
         </div>
         <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl border border-amber-100 dark:border-amber-900/50">
            <p className="text-xs text-amber-600 dark:text-amber-300 font-bold uppercase">Activities</p>
            <p className="text-2xl font-bold text-amber-900 dark:text-amber-100">{activities.length}</p>
         </div>
         <div className="bg-pink-50 dark:bg-pink-900/20 p-4 rounded-xl border border-pink-100 dark:border-pink-900/50">
             <p className="text-xs text-pink-600 dark:text-pink-300 font-bold uppercase">Sub-Activities</p>
             <p className="text-2xl font-bold text-pink-900 dark:text-pink-100">{subActivities.length}</p>
         </div>
      </div>
    </div>
  );
};