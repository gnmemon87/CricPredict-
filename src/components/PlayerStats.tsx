import React, { useState, useEffect } from 'react';
import { Player } from '../types';
import { HISTORICAL_PLAYERS } from '../data/players';
import { Search, UserCheck, ShieldAlert, Award, FileText, Check, ChevronRight, Activity, Zap, Heart } from 'lucide-react';
import { motion } from 'motion/react';

export default function PlayerStats() {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('p1');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);

  // Sync online status
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Hydrate local cache for offline viewing safety
    localStorage.setItem('cached_players_db', JSON.stringify(HISTORICAL_PLAYERS));

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const selectedPlayer = HISTORICAL_PLAYERS.find(p => p.id === selectedPlayerId) || HISTORICAL_PLAYERS[0];

  const filteredPlayers = HISTORICAL_PLAYERS.filter(p => {
    const matchesRole = roleFilter === 'All' || p.role === roleFilter;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.team.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="player-stats-tab">
      {/* Search and List Column */}
      <div className="lg:col-span-1 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 flex flex-col h-[650px]">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400">Player Database</h4>
          {/* Offline/Online Badge */}
          <span className={`text-[8px] uppercase tracking-widest font-mono font-black px-2.5 py-0.5 rounded-full flex items-center gap-1.5 ${
            isOffline 
              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
              : 'bg-green-500/10 text-green-400 border border-green-500/20'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isOffline ? 'bg-amber-400 animate-pulse' : 'bg-green-400'}`}></span>
            {isOffline ? 'Offline' : 'Online'}
          </span>
        </div>

        {/* Search */}
        <div className="relative mb-3.5">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-neutral-500" />
          <input
            type="text"
            placeholder="Search players, countries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-neutral-950 border border-neutral-800 focus:border-neutral-600 text-neutral-200 rounded-2xl pl-9 pr-4 py-2 text-xs outline-none transition-colors"
          />
        </div>

        {/* Role Quick Filters */}
        <div className="flex gap-1 overflow-x-auto pb-3 mb-2 border-b border-neutral-800 scrollbar-none">
          {['All', 'Batter', 'Bowler', 'All-Rounder', 'Wicketkeeper'].map(role => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider whitespace-nowrap cursor-pointer transition-colors ${
                roleFilter === role
                  ? 'bg-neutral-800 text-white'
                  : 'text-neutral-500 hover:text-neutral-300 hover:bg-neutral-850/40'
              }`}
            >
              {role}
            </button>
          ))}
        </div>

        {/* Players List */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {filteredPlayers.length === 0 ? (
            <div className="text-center py-10 text-neutral-600 text-xs font-bold uppercase tracking-wider">
              No matching records found
            </div>
          ) : (
            filteredPlayers.map(p => {
              const isSelected = p.id === selectedPlayerId;
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedPlayerId(p.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-neutral-850 border-neutral-700 shadow-xl'
                      : 'bg-neutral-950/40 border-neutral-900 hover:border-neutral-800 hover:bg-neutral-950/80'
                  }`}
                >
                  <div className="truncate max-w-[80%]">
                    <p className={`text-xs font-black uppercase tracking-tight ${isSelected ? 'text-white' : 'text-neutral-300'}`}>{p.name}</p>
                    <p className="text-[10px] text-neutral-500 mt-0.5 uppercase tracking-wide font-bold">{p.country} · <span className="font-black text-neutral-400">{p.role}</span></p>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? 'transform translate-x-0.5 text-white' : 'text-neutral-600'}`} />
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Detailed View Column */}
      <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 flex flex-col h-[650px] overflow-y-auto relative">
        <div className="absolute top-0 right-0 w-80 h-80 bg-neutral-800/10 rounded-full filter blur-3xl -z-10"></div>

        {/* Header/Identity Card */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-neutral-800">
          <div>
            <span className="text-[9px] uppercase font-mono tracking-widest bg-neutral-800 text-neutral-400 px-3 py-1 rounded-xl font-black">
              {selectedPlayer.role}
            </span>
            <h3 className="text-xl font-black text-white mt-3 uppercase tracking-tight">{selectedPlayer.name}</h3>
            <p className="text-xs text-neutral-500 mt-1 flex items-center gap-1.5 uppercase font-bold tracking-wide">
              <span className="text-sm">🌍</span> {selectedPlayer.country} · Team ID: <strong className="text-neutral-300">{selectedPlayer.team}</strong>
            </p>
          </div>

          <div className="bg-neutral-950 px-5 py-3 rounded-2xl border border-neutral-850 font-mono text-center min-w-[110px]">
            <span className="text-[9px] text-neutral-500 uppercase block font-bold">Credits Cost</span>
            <span className="text-base font-black text-yellow-500">{selectedPlayer.price} Cr</span>
          </div>
        </div>

        {/* Overview Stats Dashboard Grid */}
        <div className="py-6">
          <h5 className="text-xs font-black uppercase tracking-widest text-neutral-400 mb-4 flex items-center gap-1.5 font-mono">
            <Activity className="w-4 h-4 text-neutral-400" />
            Career Stats Metrics
          </h5>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Matches Played', val: selectedPlayer.stats.matches, suffix: '' },
              { label: 'Runs Scored', val: selectedPlayer.stats.runs, suffix: '' },
              { label: 'Batting Average', val: selectedPlayer.stats.avg, suffix: '' },
              { label: 'Strike Rate', val: selectedPlayer.stats.sr, suffix: '' },
              { label: 'Wickets Taken', val: selectedPlayer.stats.wickets, suffix: '' },
              { label: 'Economy Rate', val: selectedPlayer.stats.econ, suffix: '' },
              { label: 'Fifty/Hundreds', val: selectedPlayer.stats.fifties, suffix: '' },
              { label: 'Catches / Fielding', val: selectedPlayer.stats.catches, suffix: '' },
            ].map((stat, idx) => (
              <div key={idx} className="bg-neutral-950 p-4 rounded-2xl border border-neutral-850/80 text-center">
                <span className="text-[9px] uppercase tracking-wider font-bold text-neutral-500 block mb-1 leading-snug">{stat.label}</span>
                <span className="text-base font-black font-mono text-white">
                  {stat.val}
                  {stat.suffix}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Player Bio */}
        <div className="bg-neutral-950 p-5 rounded-2xl border border-neutral-850/80 mb-6 flex-1">
          <h5 className="text-xs font-black uppercase tracking-widest text-neutral-400 mb-3 flex items-center gap-1.5 font-mono">
            <FileText className="w-4 h-4 text-neutral-400" />
            Biographical Dossier
          </h5>
          <p className="text-xs text-neutral-300 leading-relaxed font-sans">{selectedPlayer.bio}</p>
        </div>

        {/* Strengths & Playstyle Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-neutral-950 p-5 rounded-2xl border border-neutral-850/60">
            <h6 className="text-xs font-black uppercase tracking-widest text-neutral-400 mb-2 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-yellow-500" /> Key Strengths
            </h6>
            <ul className="text-[11px] text-neutral-400 space-y-1 uppercase font-bold tracking-tight">
              <li className="flex items-center gap-1.5">✓ Consistent Point Accumulation</li>
              <li className="flex items-center gap-1.5">✓ High Selection Percentage</li>
              <li className="flex items-center gap-1.5">✓ Dependable Captain Choice</li>
            </ul>
          </div>
          
          <div className="bg-neutral-950 p-5 rounded-2xl border border-neutral-850/60">
            <h6 className="text-xs font-black uppercase tracking-widest text-neutral-400 mb-2 flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-500" /> Supporter Advice
            </h6>
            <p className="text-[11px] text-neutral-400 leading-relaxed font-bold uppercase tracking-tight">
              Highly responsive on pitch changes. Best used as a fantasy captain during night fixtures for extra bonus leverage.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
