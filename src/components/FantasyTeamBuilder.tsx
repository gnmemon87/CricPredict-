import React, { useState, useEffect } from 'react';
import { Player, FantasyTeam } from '../types';
import { HISTORICAL_PLAYERS } from '../data/players';
import { Sparkles, Trash2, CheckCircle2, AlertTriangle, HelpCircle, Trophy, User, ArrowUpRight, Award, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FantasyTeamBuilderProps {
  onSaveTeam: (team: FantasyTeam) => void;
  savedTeam: FantasyTeam | null;
  liveScores: any[];
}

export default function FantasyTeamBuilder({
  onSaveTeam,
  savedTeam,
  liveScores,
}: FantasyTeamBuilderProps) {
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>(savedTeam?.playerIds || []);
  const [captainId, setCaptainId] = useState<string>(savedTeam?.captainId || '');
  const [viceCaptainId, setViceCaptainId] = useState<string>(savedTeam?.viceCaptainId || '');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Batter' | 'Bowler' | 'All-Rounder' | 'Wicketkeeper'>('All');
  
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);

  // Keep state synchronized with savedTeam
  useEffect(() => {
    if (savedTeam) {
      setSelectedPlayerIds(savedTeam.playerIds);
      setCaptainId(savedTeam.captainId);
      setViceCaptainId(savedTeam.viceCaptainId);
    }
  }, [savedTeam]);

  // Calculate stats
  const totalCredits = HISTORICAL_PLAYERS.reduce((sum, p) => {
    if (selectedPlayerIds.includes(p.id)) return sum + p.price;
    return sum;
  }, 0);

  const budgetLeft = 100.0 - totalCredits;

  const countRole = (role: string) => {
    return HISTORICAL_PLAYERS.filter(p => selectedPlayerIds.includes(p.id) && p.role === role).length;
  };

  const battersCount = countRole('Batter');
  const bowlersCount = countRole('Bowler');
  const allRoundersCount = countRole('All-Rounder');
  const keepersCount = countRole('Wicketkeeper');

  // Fantasy criteria checks
  const hasKeeper = keepersCount >= 1;
  const correctBatters = battersCount >= 3 && battersCount <= 5;
  const correctAllRounders = allRoundersCount >= 1 && allRoundersCount <= 3;
  const correctBowlers = bowlersCount >= 3 && bowlersCount <= 5;
  const isSizeCorrect = selectedPlayerIds.length === 11;
  const isBudgetOk = budgetLeft >= 0;
  const hasCaptain = captainId !== '';
  const hasViceCaptain = viceCaptainId !== '';
  const isCaptainInTeam = selectedPlayerIds.includes(captainId);
  const isViceCaptainInTeam = selectedPlayerIds.includes(viceCaptainId);

  const isTeamValid =
    hasKeeper &&
    correctBatters &&
    correctAllRounders &&
    correctBowlers &&
    isSizeCorrect &&
    isBudgetOk &&
    hasCaptain &&
    hasViceCaptain &&
    isCaptainInTeam &&
    isViceCaptainInTeam;

  const handleTogglePlayer = (player: Player) => {
    setMessage(null);
    if (selectedPlayerIds.includes(player.id)) {
      // Remove
      setSelectedPlayerIds(prev => prev.filter(id => id !== player.id));
      if (captainId === player.id) setCaptainId('');
      if (viceCaptainId === player.id) setViceCaptainId('');
    } else {
      // Add
      if (selectedPlayerIds.length >= 11) {
        setMessage('❌ You cannot select more than 11 players!');
        return;
      }
      if (player.price > budgetLeft) {
        setMessage('❌ Not enough credits left to buy this player!');
        return;
      }
      setSelectedPlayerIds(prev => [...prev, player.id]);
    }
  };

  const handleSaveTeam = () => {
    if (!isTeamValid) {
      setMessage('⚠️ Please fulfill all team criteria before saving!');
      return;
    }
    const team: FantasyTeam = {
      playerIds: selectedPlayerIds,
      captainId,
      viceCaptainId,
      savedAt: new Date().toISOString(),
    };
    onSaveTeam(team);
    setMessage('✅ Fantasy team saved successfully! Your squad is active.');
  };

  const analyzeSquadWithAI = async () => {
    if (selectedPlayerIds.length === 0) {
      setMessage('❌ Please select some players to analyze!');
      return;
    }
    setIsAnalyzing(true);
    setAiAnalysis('');
    try {
      const response = await fetch('/api/fantasy/tips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerIds: selectedPlayerIds }),
      });
      const data = await response.json();
      setAiAnalysis(data.tips);
    } catch (err) {
      console.error(err);
      setAiAnalysis('Our Fantasy AI Expert is busy calculating margins. Please try again soon!');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const filteredPlayers = HISTORICAL_PLAYERS.filter(p => {
    const matchesRole = activeFilter === 'All' || p.role === activeFilter;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.country.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="fantasy-tab">
      {/* Selection Rules Panel */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
          <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400 mb-4 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-500" />
            Squad Criteria ({selectedPlayerIds.length}/11)
          </h4>

          <div className="space-y-3.5 text-xs text-neutral-200">
            {/* Budget Progress */}
            <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800">
              <div className="flex justify-between items-center mb-1.5">
                <span className="font-mono text-neutral-500 uppercase tracking-widest text-[9px] font-black">Credits Budget</span>
                <span className={`font-mono font-bold ${budgetLeft < 0 ? 'text-red-500' : 'text-green-400'}`}>
                  {budgetLeft.toFixed(1)} / 100.0 Cr
                </span>
              </div>
              <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-300 ${budgetLeft < 0 ? 'bg-red-500' : 'bg-green-400'}`}
                  style={{ width: `${Math.min(100, (totalCredits / 100) * 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Criteria Rules List */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between py-1.5 border-b border-neutral-800/80">
                <span className="font-medium">Wicketkeeper (min 1)</span>
                <span className={`font-mono font-bold ${hasKeeper ? 'text-green-400' : 'text-neutral-500'}`}>
                  {keepersCount} / 1
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-neutral-800/80">
                <span className="font-medium">Batters (3 - 5)</span>
                <span className={`font-mono font-bold ${correctBatters ? 'text-green-400' : 'text-neutral-500'}`}>
                  {battersCount} / 3-5
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-neutral-800/80">
                <span className="font-medium">All-Rounders (1 - 3)</span>
                <span className={`font-mono font-bold ${correctAllRounders ? 'text-green-400' : 'text-neutral-500'}`}>
                  {allRoundersCount} / 1-3
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-neutral-800/80">
                <span className="font-medium">Bowlers (3 - 5)</span>
                <span className={`font-mono font-bold ${correctBowlers ? 'text-green-400' : 'text-neutral-500'}`}>
                  {bowlersCount} / 3-5
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-neutral-800/80">
                <span className="font-medium">Total Size (Exactly 11)</span>
                <span className={`font-mono font-bold ${isSizeCorrect ? 'text-green-400' : 'text-neutral-500'}`}>
                  {selectedPlayerIds.length} / 11
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-neutral-800/80">
                <span className="font-medium">Captain & Vice-Captain selected</span>
                <span className={`font-mono font-bold ${hasCaptain && hasViceCaptain ? 'text-green-400' : 'text-neutral-500'}`}>
                  {hasCaptain ? 'C' : '-'}{' '}
                  {hasViceCaptain ? 'VC' : '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="mt-5 space-y-2">
            <button
              onClick={handleSaveTeam}
              id="save-fantasy-team-btn"
              className={`w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer ${
                isTeamValid
                  ? 'bg-white hover:bg-neutral-200 text-black shadow-lg shadow-white/5'
                  : 'bg-neutral-950 text-neutral-600 border border-neutral-800 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              Activate Fantasy Squad
            </button>
            
            <button
              onClick={analyzeSquadWithAI}
              className="w-full py-3 bg-neutral-950 hover:bg-neutral-850 text-white border border-neutral-800 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-yellow-500" />
              AI Coach Auditor
            </button>
          </div>

          {message && (
            <div className={`mt-4 p-3.5 rounded-2xl text-xs font-bold text-center border uppercase tracking-wider ${
              message.startsWith('✅') 
                ? 'bg-green-950/20 text-green-400 border-green-500/20' 
                : 'bg-red-950/20 text-red-400 border-red-500/20'
            }`}>
              {message}
            </div>
          )}
        </div>

        {/* Selected Squad List with Captaincy selectors */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
          <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400 mb-4 flex items-center gap-2">
            <Award className="w-4.5 h-4.5 text-neutral-300" />
            Squad Composition & Roles
          </h4>

          {selectedPlayerIds.length === 0 ? (
            <div className="text-center py-8 text-neutral-500 border border-dashed border-neutral-800 rounded-2xl">
              <User className="w-8 h-8 mx-auto text-neutral-700 mb-2" />
              <p className="text-xs uppercase font-bold tracking-wider">Empty Squad</p>
              <p className="text-[10px] text-neutral-600 mt-1">Select players from pool to draft into the team</p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
              {HISTORICAL_PLAYERS.filter(p => selectedPlayerIds.includes(p.id)).map(p => {
                const isC = captainId === p.id;
                const isVC = viceCaptainId === p.id;

                return (
                  <div key={p.id} className="flex justify-between items-center bg-neutral-950 p-3.5 rounded-2xl border border-neutral-800 hover:border-neutral-700 transition-all">
                    <div className="truncate max-w-[50%]">
                      <p className="text-xs font-black text-white truncate uppercase tracking-tight">{p.name}</p>
                      <span className="text-[9px] font-mono text-neutral-500 uppercase font-bold">{p.role} · {p.team}</span>
                    </div>

                    <div className="flex items-center gap-1.5 animate-fade-in">
                      {/* Captain selectors */}
                      <button
                        onClick={() => {
                          if (viceCaptainId === p.id) setViceCaptainId('');
                          setCaptainId(p.id);
                        }}
                        className={`w-7 h-7 rounded-full text-xs font-black flex items-center justify-center transition-all cursor-pointer ${
                          isC ? 'bg-yellow-500 text-neutral-950 scale-110 shadow-md' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                        }`}
                        title="Set Captain (2x points)"
                      >
                        C
                      </button>
                      <button
                        onClick={() => {
                          if (captainId === p.id) setCaptainId('');
                          setViceCaptainId(p.id);
                        }}
                        className={`w-7 h-7 rounded-full text-[10px] font-black flex items-center justify-center transition-all cursor-pointer ${
                          isVC ? 'bg-blue-500 text-white scale-110 shadow-md' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                        }`}
                        title="Set Vice-Captain (1.5x points)"
                      >
                        VC
                      </button>

                      {/* Remove button */}
                      <button
                        onClick={() => handleTogglePlayer(p)}
                        className="w-7 h-7 bg-neutral-900 hover:bg-red-950/40 text-neutral-500 hover:text-red-400 rounded-full flex items-center justify-center transition-colors cursor-pointer border border-neutral-800"
                        title="Remove Player"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Center & Right Column: Players Pool and AI Analysis */}
      <div className="lg:col-span-2 space-y-6">
        {/* Gemini AI Squad Analysis Result */}
        <AnimatePresence>
          {isAnalyzing || aiAnalysis ? (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/[0.01] rounded-full filter blur-2xl -z-10"></div>
              
              <div className="flex justify-between items-center border-b border-neutral-800 pb-3 mb-4">
                <h5 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-yellow-500 animate-pulse" />
                  Gemini AI Expert Auditor
                </h5>
                <button
                  onClick={() => setAiAnalysis('')}
                  className="text-xs text-neutral-500 hover:text-white cursor-pointer"
                  disabled={isAnalyzing}
                >
                  Dismiss
                </button>
              </div>

              {isAnalyzing ? (
                <div className="flex items-center justify-center gap-3 py-6">
                  <Flame className="w-5 h-5 text-red-500 animate-bounce" />
                  <span className="text-xs text-neutral-400 font-mono font-bold uppercase tracking-wider animate-pulse">AI Coach is auditing squad structures...</span>
                </div>
              ) : (
                <div className="text-xs text-neutral-300 leading-relaxed max-h-[300px] overflow-y-auto pr-1 whitespace-pre-line font-serif italic bg-neutral-950 p-4 rounded-2xl border border-neutral-800">
                  {aiAnalysis}
                </div>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Players Marketplace */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400">Player Pool Marketplace</h4>
              <p className="text-xs text-neutral-500 mt-0.5">Draft master legends to assemble your 11-player lineup</p>
            </div>

            <div className="flex flex-wrap gap-1.5 bg-neutral-950 p-1.5 rounded-2xl border border-neutral-800">
              {(['All', 'Batter', 'Bowler', 'All-Rounder', 'Wicketkeeper'] as const).map(role => (
                <button
                  key={role}
                  onClick={() => setActiveFilter(role)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer ${
                    activeFilter === role
                      ? 'bg-white text-black font-black'
                      : 'text-neutral-500 hover:text-white'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Search bar */}
          <div className="mb-4">
            <input
              type="text"
              placeholder="Search by player name or country..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 focus:border-neutral-600 text-neutral-200 rounded-2xl px-4 py-3 text-xs outline-none transition-colors font-sans"
            />
          </div>

          {/* Grid Layout of Players */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
            {filteredPlayers.map(p => {
              const isSelected = selectedPlayerIds.includes(p.id);
              
              return (
                <div
                  key={p.id}
                  id={`player-card-${p.id}`}
                  onClick={() => handleTogglePlayer(p)}
                  className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-neutral-850 border-white/25 shadow-sm shadow-black/40'
                      : 'bg-neutral-950 border-neutral-800/80 hover:border-neutral-750 hover:bg-neutral-850/50'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate max-w-[70%]">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black font-mono border ${
                      p.role === 'Batter' ? 'bg-blue-950/40 text-blue-400 border-blue-900/40' :
                      p.role === 'Bowler' ? 'bg-red-950/40 text-red-400 border-red-900/40' :
                      p.role === 'All-Rounder' ? 'bg-yellow-950/40 text-yellow-400 border-yellow-900/40' : 'bg-purple-950/40 text-purple-400 border-purple-900/40'
                    }`}>
                      {p.role.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="truncate">
                      <p className="font-black text-xs text-white truncate uppercase tracking-tight">{p.name}</p>
                      <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-wide">{p.country} · {p.role}</p>
                    </div>
                  </div>

                  <div className="text-right flex items-center gap-3">
                    <div className="font-mono text-right">
                      <p className="text-xs font-bold text-white">{p.price} Cr</p>
                      <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-tight">Avg {p.stats.avg}</p>
                    </div>

                    <div className={`w-5 h-5 rounded-full flex items-center justify-center border text-[10px] ${
                      isSelected
                        ? 'bg-white border-white text-black font-black'
                        : 'border-neutral-800 text-neutral-600'
                    }`}>
                      {isSelected ? '✓' : '+'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
