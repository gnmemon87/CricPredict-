import React from 'react';
import { NotificationSettings, AppNotification } from '../types';
import { Bell, BellOff, Trash2, Check, ShieldAlert, Sparkles, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NotificationCenterProps {
  settings: NotificationSettings;
  setSettings: React.Dispatch<React.SetStateAction<NotificationSettings>>;
  notifications: AppNotification[];
  setNotifications: React.Dispatch<React.SetStateAction<AppNotification[]>>;
}

export default function NotificationCenter({
  settings,
  setSettings,
  notifications,
  setNotifications,
}: NotificationCenterProps) {
  const toggleSetting = (key: keyof NotificationSettings) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="notifications-tab">
      {/* Settings Customizer */}
      <div className="lg:col-span-1 space-y-5">
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
          <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400 mb-4 flex items-center gap-2">
            <Bell className="w-4 h-4 text-neutral-300" />
            Alert Customizer
          </h4>
          <p className="text-xs text-neutral-500 mb-4">
            Toggle real-time smart alerts for matching stadium events. Alerts appear as sliding interactive toasts on your viewport!
          </p>

          <div className="space-y-4 text-xs text-neutral-300">
            {[
              {
                key: 'allMatches' as const,
                title: 'Track All Matches',
                desc: 'Receive alerts from all active matches (including non-selected fixtures)',
              },
              {
                key: 'wickets' as const,
                title: 'Wicket Fall alerts',
                desc: 'Alert instantly when clean bowled, caught out, or run-out events trigger',
              },
              {
                key: 'boundaries' as const,
                title: 'Boundary & Sixer alerts',
                desc: 'Alert when dramatic boundaries or massive sixes are scored',
              },
              {
                key: 'milestones' as const,
                title: 'Centuries & Milestone alerts',
                desc: 'Alert when players cross 50/100 run marks or take 3+ wickets',
              },
            ].map((pref) => {
              const active = settings[pref.key];
              return (
                <div
                  key={pref.key}
                  onClick={() => toggleSetting(pref.key)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex justify-between items-center ${
                    active
                      ? 'bg-neutral-850 border-neutral-700 text-white'
                      : 'bg-neutral-950 border-neutral-850 text-neutral-400 hover:border-neutral-800'
                  }`}
                >
                  <div className="space-y-1 pr-4">
                    <span className="font-bold text-xs block uppercase tracking-tight">{pref.title}</span>
                    <span className="text-[10px] text-neutral-500 block leading-snug">{pref.desc}</span>
                  </div>

                  <div className={`w-8 h-5 rounded-full p-0.5 transition-colors shrink-0 ${active ? 'bg-white' : 'bg-neutral-800'}`}>
                    <div className={`w-4 h-4 bg-neutral-950 rounded-full transition-transform ${active ? 'transform translate-x-3' : ''}`}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* History Log */}
      <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 flex flex-col h-[520px]">
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-neutral-800">
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400">Real-time alert history</h4>
            <p className="text-xs text-neutral-500 mt-0.5">Review push notifications captured during your active session</p>
          </div>

          {notifications.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-xs font-black text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer uppercase tracking-wider"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Log
            </button>
          )}
        </div>

        {/* Alerts Log Feed */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {notifications.length === 0 ? (
            <div className="text-center py-20 text-neutral-600 text-xs border border-dashed border-neutral-800 rounded-3xl flex flex-col items-center justify-center gap-3">
              <BellOff className="w-10 h-10 text-neutral-800" />
              <div>
                <p className="font-black text-neutral-500 uppercase tracking-widest text-[10px]">No recent stadium alerts</p>
                <p className="text-[10px] text-neutral-600 mt-1 uppercase font-bold tracking-wider">Alerts trigger and populate here as match overs progress</p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {notifications.map((notif) => {
                let iconText = '🔔';
                let borderClass = 'border-neutral-800 bg-neutral-950/60';
                if (notif.type === 'wicket') {
                  iconText = '💥';
                  borderClass = 'border-red-500/10 bg-red-950/5';
                } else if (notif.type === 'boundary') {
                  iconText = '🚀';
                  borderClass = 'border-green-500/10 bg-green-950/5';
                } else if (notif.type === 'milestone') {
                  iconText = '⭐';
                  borderClass = 'border-yellow-500/10 bg-yellow-950/5';
                }

                return (
                  <div
                    key={notif.id}
                    onClick={() => handleMarkAsRead(notif.id)}
                    className={`p-4 rounded-2xl border flex items-start gap-3.5 transition-all cursor-pointer hover:border-neutral-700 ${borderClass} ${
                      notif.read ? 'opacity-65' : ''
                    }`}
                  >
                    <span className="text-xl bg-neutral-900 p-1.5 rounded-xl shrink-0">
                      {iconText}
                    </span>

                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h5 className="font-black text-xs text-white uppercase tracking-tight">{notif.title}</h5>
                        <span className="text-[9px] text-neutral-500 font-mono font-bold uppercase">
                          {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-300 mt-1">{notif.message}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
