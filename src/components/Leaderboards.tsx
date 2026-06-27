import React, { useState, useEffect } from 'react';
import { LeaderboardEntry } from '../types';
import { Trophy, Medal, Search, PlusCircle, ArrowUpRight, Sparkles, User, Users, CheckCircle } from 'lucide-react';
import { HISTORICAL_PLAYERS } from '../data/players';

interface LeaderboardsProps {
  userTeamSize: number;
}

export default function Leaderboards({ userTeamSize }: LeaderboardsProps) {
  const [activeLeague, setActiveLeague] = useState<'global' | 'elite' | 'friends'>('global');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedManagerId, setExpandedManagerId] = useState<string | null>(null);
  
  const [joinCode, setJoinCode] = useState<string>('');
  const [joinSuccess, setJoinSuccess] = useState<string | null>(null);

  // Simulated leaderboard data (rehydrated in server but styled/searched here)
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 8000); // Sync as scores update live
    return () => clearInterval(interval);
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('/api/leaderboard');
      const data = await response.json();
      setEntries(data);
    } catch (err) {
      console.error('Failed to load leaderboards', err);
    }
  };

  const handleJoinLeague = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    setJoinSuccess(`🎉 Success! You have joined private league "${joinCode.toUpperCase()}" with your saved fantasy squad!`);
    setJoinCode('');
    setTimeout(() => setJoinSuccess(null), 5000);
  };

  const filteredEntries = entries.filter(entry => {
    const query = searchQuery.toLowerCase();
    return entry.managerName.toLowerCase().includes(query) || entry.teamName.toLowerCase().includes(query);
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="leaderboards-tab">
      {/* Leagues Navigation & Join Code */}
      <div className="lg:col-span-1 space-y-5">
        {/* League Selector */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
          <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400 mb-4 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-500" />
            Active Leagues
          </h4>

          <div className="space-y-2">
            {[
              { id: 'global', name: 'Global Pavilion League', desc: 'Compete against all managers globally', size: '1,420 entries' },
              { id: 'elite', name: 'Elite Experts League', desc: 'Compete with cricket legends and coaches', size: '20 entries' },
              { id: 'friends', name: 'Private Friends Lounge', desc: 'Join or create custom leagues for your mates', size: '3 entries' },
            ].map(league => (
              <div
                key={league.id}
                onClick={() => setActiveLeague(league.id as any)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  activeLeague === league.id
                    ? 'bg-neutral-850 border-neutral-700 shadow-xl'
                    : 'bg-neutral-950 border-neutral-850 hover:border-neutral-800 hover:bg-neutral-950/80'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-xs text-white uppercase tracking-tight">{league.name}</span>
                  <span className="text-[9px] font-mono bg-neutral-900 px-2 py-0.5 rounded text-neutral-500 font-bold uppercase">
                    {league.size}
                  </span>
                </div>
                <p className="text-[10px] text-neutral-400 mt-1">{league.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Join League Code */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
          <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400 mb-3 flex items-center gap-1.5">
            <PlusCircle className="w-4 h-4 text-neutral-300" />
            Join Private League
          </h4>
          <p className="text-xs text-neutral-500 mb-4">
            Enter an invitation league code (e.g. `LEGENDS99`, `BEST11`) to challenge your buddies!
          </p>

          <form onSubmit={handleJoinLeague} className="space-y-3">
            <input
              type="text"
              placeholder="League Invitation Code..."
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 focus:border-neutral-600 text-neutral-200 rounded-2xl px-3.5 py-2.5 text-xs outline-none transition-colors"
              maxLength={12}
              required
            />
            <button
              type="submit"
              className="w-full py-2.5 bg-white hover:bg-neutral-200 text-black font-black uppercase tracking-widest text-xs rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              Verify & Join
            </button>
          </form>

          {joinSuccess && (
            <div className="mt-3.5 p-3 bg-green-950/25 border border-green-500/20 text-green-400 text-[10px] rounded-2xl font-bold uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{joinSuccess}</span>
            </div>
          )}
        </div>
      </div>

      {/* Leaderboard Table Feed */}
      <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 flex flex-col h-[520px]">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5 pb-3 border-b border-neutral-800">
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400">Leaderboard standings</h4>
            <p className="text-xs text-neutral-500 mt-0.5">Rankings update automatically in real-time as match scores progress</p>
          </div>

          {/* Search standings */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-neutral-500" />
            <input
              type="text"
              placeholder="Search manager or team..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 focus:border-neutral-600 text-neutral-200 rounded-2xl pl-9 pr-4 py-2 text-xs outline-none transition-colors"
            />
          </div>
        </div>

        {/* User Team Warning */}
        {userTeamSize < 11 && (
          <div className="mb-4 p-3.5 bg-red-950/20 border border-red-500/10 text-red-400 text-xs rounded-2xl font-bold uppercase tracking-wider">
            ⚠️ Note: Your team currently has **{userTeamSize} / 11** players. Draft exactly 11 players in the **Fantasy Team** tab to start scoring live points on the leaderboard!
          </div>
        )}

        {/* Standings list */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {filteredEntries.map((entry, idx) => {
            const isUser = entry.isUser;
            const isExpanded = expandedManagerId === entry.id;

            // Mock manager's top players summary
            const managerPlayers = HISTORICAL_PLAYERS.filter(p => entry.playerIds.includes(p.id));

            return (
              <div
                key={entry.id}
                className={`rounded-2xl border transition-all overflow-hidden ${
                  isUser
                    ? 'bg-neutral-850 border-neutral-700 shadow-xl'
                    : 'bg-neutral-950 border-neutral-850/80'
                }`}
              >
                <div
                  onClick={() => setExpandedManagerId(isExpanded ? null : entry.id)}
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-neutral-850/40 transition-all"
                >
                  <div className="flex items-center gap-4">
                    {/* Rank Badge */}
                    <div className="w-8 h-8 rounded-full flex items-center justify-center font-mono font-black text-xs shrink-0">
                      {entry.rank === 1 && <Medal className="w-5 h-5 text-yellow-500" />}
                      {entry.rank === 2 && <Medal className="w-5 h-5 text-neutral-300" />}
                      {entry.rank === 3 && <Medal className="w-5 h-5 text-amber-600" />}
                      {entry.rank > 3 && <span className="text-neutral-500 font-bold font-mono">{entry.rank}</span>}
                    </div>

                    <div>
                      <p className="font-black text-xs text-white flex items-center gap-1.5 uppercase tracking-tight">
                        {entry.managerName}
                        {isUser && (
                          <span className="text-[8px] bg-green-500/10 text-green-400 font-mono px-1.5 py-0.5 rounded-full uppercase font-black tracking-widest">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-wide">{entry.teamName}</p>
                    </div>
                  </div>

                  <div className="text-right flex items-center gap-3">
                    <span className="font-mono font-black text-xs uppercase tracking-wider text-green-400">
                      {isUser && userTeamSize < 11 ? 'Drafting...' : `${entry.points} pts`}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-neutral-600" />
                  </div>
                </div>

                {/* Expanded Squad Inspection details */}
                {isExpanded && (
                  <div className="bg-neutral-950 border-t border-neutral-800 p-4 text-xs">
                    <h5 className="font-black text-neutral-500 text-[9px] uppercase tracking-widest mb-3 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-neutral-400" />
                      Squad Inspection
                    </h5>
                    {isUser && userTeamSize < 11 ? (
                      <p className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider">Draft your active squad of 11 players first to inspect team compositions.</p>
                    ) : managerPlayers.length === 0 ? (
                      <p className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider">Drafting active squad... Check back once complete!</p>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5">
                        {managerPlayers.map(p => (
                          <div key={p.id} className="bg-neutral-900 p-2 rounded-xl border border-neutral-800 text-[10px] text-neutral-300 truncate uppercase tracking-tight">
                            🏏 <strong className="text-white font-black">{p.name}</strong> ({p.role.substring(0,2)})
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
