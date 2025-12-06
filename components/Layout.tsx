import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, History, BarChart2, PlusCircle, Timer as TimerIcon, StopCircle, PlayCircle, PauseCircle, XCircle, Sun, Moon } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

const NavItem = ({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) => (
  <Link to={to} className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${active ? 'text-primary dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'}`}>
    <Icon size={24} />
    <span className="text-xs font-medium">{label}</span>
  </Link>
);

const DesktopNavItem = ({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) => (
  <Link to={to} className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${active ? 'bg-primary/10 dark:bg-primary/20 text-primary dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </Link>
);

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { timer, pauseTimer, resumeTimer, stopTimer, cancelTimer, getActivity, getSubActivity, theme, toggleTheme } = useApp();
  const [elapsed, setElapsed] = useState(0);

  // Timer Tick Effect
  useEffect(() => {
    let interval: any;
    if (timer.isRunning && timer.startTime) {
      interval = setInterval(() => {
        const currentSession = (Date.now() - timer.startTime!) / 1000;
        setElapsed(timer.accumulatedSeconds + currentSession);
      }, 1000);
    } else {
      setElapsed(timer.accumulatedSeconds);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStop = () => {
    const draft = stopTimer();
    if (draft) {
      // Navigate to log entry page with draft data
      const query = new URLSearchParams({
        activityId: draft.activityId,
        subActivityId: draft.subActivityId,
        duration: draft.durationSeconds.toString(),
        timestamp: draft.startTime.toString()
      }).toString();
      
      navigate(`/log-entry?${query}`);
    }
  };

  const activeActivity = timer.activityId ? getActivity(timer.activityId) : null;
  const activeSub = timer.subActivityId ? getSubActivity(timer.subActivityId) : null;

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 w-full overflow-hidden transition-colors duration-200">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-full">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">L</div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-white">LifeLogger</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <DesktopNavItem to="/" icon={LayoutDashboard} label="Activities" active={location.pathname === '/'} />
          <DesktopNavItem to="/history" icon={History} label="History" active={location.pathname === '/history'} />
          <DesktopNavItem to="/analytics" icon={BarChart2} label="Analytics" active={location.pathname === '/analytics'} />
        </nav>
        <div className="p-4 border-t border-gray-100 dark:border-gray-700">
           <button 
             onClick={toggleTheme}
             className="flex items-center space-x-3 w-full px-4 py-3 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
           >
             {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
             <span className="font-medium">{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header with Theme Toggle */}
        <div className="md:hidden h-14 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 shrink-0">
             <div className="flex items-center space-x-2">
                <div className="w-7 h-7 bg-primary rounded-md flex items-center justify-center text-white font-bold text-sm">L</div>
                <h1 className="text-lg font-bold text-gray-800 dark:text-white">LifeLogger</h1>
             </div>
             <button 
               onClick={toggleTheme}
               className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
             >
               {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
             </button>
        </div>

        <div className="flex-1 overflow-y-auto pb-24 md:pb-0">
          <div className="max-w-4xl mx-auto p-4 md:p-8">
            {children}
          </div>
        </div>

        {/* Global Timer Overlay (Sticky) */}
        {(timer.activityId) && (
          <div className="absolute bottom-16 md:bottom-6 left-4 right-4 md:left-auto md:right-8 md:w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-indigo-100 dark:border-gray-700 p-4 z-50 animate-in slide-in-from-bottom-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <span className="text-2xl animate-pulse">{activeActivity?.emoji || '⏱️'}</span>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">Current Session</p>
                  <p className="font-bold text-gray-800 dark:text-gray-200 line-clamp-1">{activeSub?.name || 'Unknown Activity'}</p>
                </div>
              </div>
              <div className="text-2xl font-mono font-bold text-primary dark:text-indigo-400">
                {formatTime(elapsed)}
              </div>
            </div>
            <div className="flex items-center gap-2">
                {timer.isRunning ? (
                    <button onClick={pauseTimer} className="flex-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 py-2 rounded-lg font-medium hover:bg-amber-200 dark:hover:bg-amber-900/50 transition flex items-center justify-center gap-2">
                        <PauseCircle size={18} /> Pause
                    </button>
                ) : (
                    <button onClick={resumeTimer} className="flex-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 py-2 rounded-lg font-medium hover:bg-green-200 dark:hover:bg-green-900/50 transition flex items-center justify-center gap-2">
                        <PlayCircle size={18} /> Resume
                    </button>
                )}
                <button onClick={handleStop} className="flex-1 bg-primary text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition flex items-center justify-center gap-2">
                   <StopCircle size={18} /> Finish
                </button>
                 <button onClick={cancelTimer} className="p-2 text-gray-400 hover:text-red-500 transition" title="Cancel">
                   <XCircle size={20} />
                </button>
            </div>
          </div>
        )}

        {/* Mobile Bottom Nav */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex items-center justify-around z-40 pb-safe transition-colors duration-200">
          <NavItem to="/" icon={LayoutDashboard} label="Activities" active={location.pathname === '/'} />
          <NavItem to="/history" icon={History} label="History" active={location.pathname === '/history'} />
          <NavItem to="/analytics" icon={BarChart2} label="Stats" active={location.pathname === '/analytics'} />
        </div>
      </main>
    </div>
  );
};