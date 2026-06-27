import React, { useState, useEffect } from 'react';
import { Match, FantasyTeam, AppNotification, NotificationSettings } from './types';
import LiveScores from './components/LiveScores';
import FantasyTeamBuilder from './components/FantasyTeamBuilder';
import PlayerStats from './components/PlayerStats';
import Leaderboards from './components/Leaderboards';
import FanChat from './components/FanChat';
import NotificationCenter from './components/NotificationCenter';
import { 
  Trophy, Play, Users, MessageSquare, Bell, Award, Sparkles, 
  Moon, Sun, Flame, Menu, X, ArrowUpRight, Volume2 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'live' | 'fantasy' | 'stats' | 'leaderboards' | 'chat' | 'notifications'>('live');
  const [matches, setMatches] = useState<Match[]>([]);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  
  // Local storage persistence
  const [fanPoints, setFanPoints] = useState<number>(() => {
    return Number(localStorage.getItem('user_fan_points') || '280');
  });
  const [savedTeam, setSavedTeam] = useState<FantasyTeam | null>(() => {
    const raw = localStorage.getItem('user_fantasy_team');
    return raw ? JSON.parse(raw) : null;
  });

  // Real-time custom notifications
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    allMatches: true,
    wickets: true,
    boundaries: true,
    milestones: true,
  });

  // Active floating toasts
  const [activeToasts, setActiveToasts] = useState<AppNotification[]>([]);

  // Synchronize Fan Points to storage
  useEffect(() => {
    localStorage.setItem('user_fan_points', fanPoints.toString());
  }, [fanPoints]);

  // Load and poll matches
  useEffect(() => {
    fetchMatches();
    const interval = setInterval(fetchMatches, 4000); // Poll every 4 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchMatches = async () => {
    try {
      const response = await fetch('/api/matches');
      const data = await response.json();
      setMatches(data);
    } catch (err) {
      console.error('Failed to load matches', err);
    }
  };

  // Add notification event and trigger toast
  const addNotification = (
    title: string,
    message: string,
    type: 'wicket' | 'boundary' | 'milestone' | 'info'
  ) => {
    // Filter out based on settings
    if (type === 'wicket' && !notificationSettings.wickets) return;
    if (type === 'boundary' && !notificationSettings.boundaries) return;
    if (type === 'milestone' && !notificationSettings.milestones) return;

    const newNotif: AppNotification = {
      id: `notif_${Date.now()}_${Math.random()}`,
      matchId: '',
      title,
      message,
      type,
      timestamp: new Date().toISOString(),
      read: false,
    };

    setNotifications((prev) => [newNotif, ...prev]);

    // Push to floating toasts
    setActiveToasts((prev) => [...prev, newNotif]);

    // Clear toast after 4.5 seconds
    setTimeout(() => {
      setActiveToasts((prev) => prev.filter((t) => t.id !== newNotif.id));
    }, 4500);
  };

  const handlePredict = async (matchId: string, prediction: string) => {
    try {
      await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchId, prediction }),
      });
    } catch (err) {
      console.error('Failed to submit prediction', err);
    }
  };

  const handleSaveFantasyTeam = (team: FantasyTeam) => {
    setSavedTeam(team);
    localStorage.setItem('user_fantasy_team', JSON.stringify(team));
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-[#050505] text-white selection:bg-emerald-500 selection:text-zinc-950' 
        : 'bg-zinc-50 text-zinc-900 selection:bg-emerald-400'
    }`}>
      
      {/* Dynamic Floating Toast Alerts overlay */}
      <div className="fixed top-5 right-5 z-50 space-y-2 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {activeToasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className={`p-4 rounded-2xl shadow-2xl border pointer-events-auto flex items-start gap-3.5 ${
                toast.type === 'wicket'
                  ? 'bg-rose-950/90 border-rose-500/40 text-rose-100'
                  : toast.type === 'boundary'
                    ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-100'
                    : 'bg-neutral-900/90 border-neutral-800 text-white'
              }`}
            >
              <span className="text-2xl">
                {toast.type === 'wicket' ? '💥' : toast.type === 'boundary' ? '🚀' : '⭐'}
              </span>
              <div>
                <h5 className="font-bold text-xs uppercase tracking-wider">{toast.title}</h5>
                <p className="text-[11px] opacity-85 mt-0.5">{toast.message}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Main Stadium Header navigation */}
      <header className={`border-b ${theme === 'dark' ? 'bg-[#050505]/80 border-neutral-800' : 'bg-white border-zinc-200'} sticky top-0 z-40 backdrop-blur-md`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            
            {/* Branding Title */}
            <div className="flex items-center gap-3">
              <div className="bg-red-600 w-3 h-3 rounded-full animate-pulse shrink-0"></div>
              <div>
                <h1 className="text-2xl font-black tracking-tighter uppercase text-white flex items-center">
                  CRICLIVE
                  <span className="text-neutral-500 font-normal ml-1">FANTASY</span>
                </h1>
                <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest mt-0.5">Ball-by-Ball Live Arena</p>
              </div>
            </div>

            {/* Desktop Control Panel */}
            <div className="hidden md:flex items-center gap-4">
              
              {/* Connected Status Badge */}
              <div className="bg-neutral-900 border border-neutral-800 px-4 py-2 rounded-full text-[10px] font-black tracking-widest uppercase flex items-center text-white">
                <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span> Connected
              </div>

              {/* Fan Points Badge */}
              <div className={`px-4 py-2 rounded-full border flex items-center gap-2 text-xs font-bold tracking-wider uppercase ${
                theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-zinc-100 border-zinc-200'
              }`}>
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse"></span>
                Score: <strong className="text-yellow-400 font-black">{fanPoints} pts</strong>
              </div>

              {/* Settings Toggle */}
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-full border cursor-pointer transition-all ${
                  theme === 'dark' 
                    ? 'bg-neutral-900 border-neutral-800 hover:bg-neutral-850 text-yellow-400' 
                    : 'bg-zinc-100 border-zinc-200 hover:bg-zinc-200 text-indigo-950'
                }`}
                title="Toggle visual style preset"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>

            {/* Mobile Hamburger menu */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className={`p-2 rounded-lg ${theme === 'dark' ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-900'}`}
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile controls tray */}
        {isMenuOpen && (
          <div className={`md:hidden px-4 pt-2 pb-4 border-t ${
            theme === 'dark' ? 'bg-[#050505] border-neutral-800 text-zinc-300' : 'bg-white border-zinc-200 text-zinc-950'
          } space-y-3`}>
            <div className="flex justify-between items-center py-2 border-b border-neutral-800/40">
              <span className="text-xs uppercase tracking-wider font-bold">Fan Score Wallet</span>
              <span className="font-mono text-sm font-bold text-yellow-400">{fanPoints} pts</span>
            </div>
            
            <div className="flex justify-between items-center py-2">
              <span className="text-xs uppercase tracking-wider font-bold">Visual Preset</span>
              <button
                onClick={toggleTheme}
                className="px-3 py-1 bg-neutral-900 border border-neutral-800 rounded-lg text-xs font-semibold flex items-center gap-1 text-white"
              >
                {theme === 'dark' ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
                {theme === 'dark' ? 'Pavilion Light' : 'Stadium Dark'}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Primary Tab Navigation view selectors */}
      <nav className={`border-b ${theme === 'dark' ? 'bg-[#050505]/40 border-neutral-800' : 'bg-zinc-100/60 border-zinc-200'} py-4`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex overflow-x-auto gap-2 scrollbar-none pb-1">
            {[
              { id: 'live' as const, label: '📺 Live Scores', count: null },
              { id: 'fantasy' as const, label: '🏆 Fantasy Squad', count: savedTeam ? 'Active' : null },
              { id: 'stats' as const, label: '📊 Career Stats', count: null },
              { id: 'leaderboards' as const, label: '👑 Standings', count: null },
              { id: 'chat' as const, label: '💬 Social Lounge', count: 'Live' },
              { id: 'notifications' as const, label: '🔔 Smart Alerts', count: unreadNotifCount > 0 ? unreadNotifCount : null },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id === 'notifications') {
                      // Mark notifications as read
                      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                    }
                  }}
                  className={`px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                    active
                      ? 'bg-white text-black font-black shadow-lg shadow-white/5'
                      : theme === 'dark'
                        ? 'text-neutral-500 hover:text-white bg-neutral-900/40 hover:bg-neutral-900 border border-neutral-800/60'
                        : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/50'
                  }`}
                >
                  {tab.label}
                  {tab.count !== null && (
                    <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded-full ${
                      active 
                        ? 'bg-neutral-900 text-white' 
                        : 'bg-emerald-500/15 text-emerald-400'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Workspace Stage */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'live' && (
              <LiveScores
                matches={matches}
                onPredict={handlePredict}
                fanPoints={fanPoints}
                setFanPoints={setFanPoints}
                onAddNotification={addNotification}
              />
            )}

            {activeTab === 'fantasy' && (
              <FantasyTeamBuilder
                onSaveTeam={handleSaveFantasyTeam}
                savedTeam={savedTeam}
                liveScores={matches}
              />
            )}

            {activeTab === 'stats' && <PlayerStats />}

            {activeTab === 'leaderboards' && (
              <Leaderboards userTeamSize={savedTeam?.playerIds.length || 0} />
            )}

            {activeTab === 'chat' && <FanChat />}

            {activeTab === 'notifications' && (
              <NotificationCenter
                settings={notificationSettings}
                setSettings={setNotificationSettings}
                notifications={notifications}
                setNotifications={setNotifications}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Humblest Stadium Footer credits */}
      <footer className={`border-t py-6 text-center text-xs ${
        theme === 'dark' ? 'border-neutral-900 text-neutral-500 bg-[#050505]' : 'border-zinc-200 text-zinc-400 bg-zinc-100'
      }`}>
        <p className="font-mono uppercase tracking-widest font-black">CRICKET LIVE & FANTASY HUB © 2026. All statistics are historical records.</p>
        <p className="mt-1.5 text-[10px] text-neutral-600">Fully optimized with smart offline caches and server-side Gemini AI box commentators.</p>
      </footer>
    </div>
  );
}
