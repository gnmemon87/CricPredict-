import React, { useState, useEffect } from 'react';
import { Match, CommentaryItem } from '../types';
import { Play, RotateCw, Volume2, Shield, Sparkles, ChevronRight, HelpCircle, Trophy, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LiveScoresProps {
  matches: Match[];
  onPredict: (matchId: string, prediction: string) => void;
  fanPoints: number;
  setFanPoints: React.Dispatch<React.SetStateAction<number>>;
  onAddNotification: (title: string, message: string, type: 'wicket' | 'boundary' | 'milestone' | 'info') => void;
}

export default function LiveScores({
  matches,
  onPredict,
  fanPoints,
  setFanPoints,
  onAddNotification,
}: LiveScoresProps) {
  const [selectedMatchId, setSelectedMatchId] = useState<string>('m1');
  const [commentaryStyle, setCommentaryStyle] = useState<'funny' | 'professional' | 'exciting' | 'analytical'>('exciting');
  const [aiCommentary, setAiCommentary] = useState<string>('');
  const [isLoadingCommentary, setIsLoadingCommentary] = useState<boolean>(false);
  
  const [userPrediction, setUserPrediction] = useState<string | null>(null);
  const [predictionFeedback, setPredictionFeedback] = useState<string | null>(null);
  const [hasPredictedThisBall, setHasPredictedThisBall] = useState<boolean>(false);
  const [lastProcessedBallNum, setLastProcessedBallNum] = useState<number>(0);

  const activeMatch = matches.find((m) => m.id === selectedMatchId) || matches[0];

  // Monitor match ball-by-ball to check predictions and trigger notifications
  useEffect(() => {
    if (!activeMatch || activeMatch.status !== 'live') return;
    
    const latestComm = activeMatch.commentary[0];
    if (!latestComm) return;

    const currentBallId = latestComm.over * 6 + latestComm.ball;

    if (currentBallId !== lastProcessedBallNum) {
      setLastProcessedBallNum(currentBallId);

      // Trigger notifications for interesting events
      if (latestComm.event === 'six') {
        onAddNotification('CRACKING SIX!', `${activeMatch.currentBatsman1.name} hits a massive SIX!`, 'boundary');
      } else if (latestComm.event === 'four') {
        onAddNotification('GORGEOUS BOUNDARY!', `${activeMatch.currentBatsman1.name} strokes it away for FOUR!`, 'boundary');
      } else if (latestComm.event === 'wicket') {
        onAddNotification('WICKET!', `OUT! ${latestComm.description}`, 'wicket');
      }

      // Check prediction outcome
      if (userPrediction && hasPredictedThisBall) {
        let isCorrect = false;
        const eventType = latestComm.event;
        const runs = latestComm.runs;

        if (userPrediction === 'dot' && eventType === 'dot') isCorrect = true;
        if (userPrediction === 'run' && eventType === 'run') isCorrect = true;
        if (userPrediction === 'four' && eventType === 'four') isCorrect = true;
        if (userPrediction === 'six' && eventType === 'six') isCorrect = true;
        if (userPrediction === 'wicket' && eventType === 'wicket') isCorrect = true;

        if (isCorrect) {
          const pointsEarned = userPrediction === 'wicket' ? 100 : userPrediction === 'six' ? 50 : userPrediction === 'four' ? 30 : 10;
          setFanPoints((prev) => prev + pointsEarned);
          setPredictionFeedback(`🎉 Correct! You predicted '${userPrediction}' and earned +${pointsEarned} Fan Points!`);
        } else {
          setPredictionFeedback(`❌ Close! The outcome was '${eventType === 'run' ? runs + ' run(s)' : eventType}'. Try again for the next ball!`);
        }
        setUserPrediction(null);
        setHasPredictedThisBall(false);
      }
    }
  }, [activeMatch, userPrediction, hasPredictedThisBall, lastProcessedBallNum, onAddNotification, setFanPoints]);

  const handlePredictClick = (prediction: string) => {
    if (!activeMatch || activeMatch.status !== 'live') return;
    setUserPrediction(prediction);
    setHasPredictedThisBall(true);
    setPredictionFeedback(`Registered prediction: ${prediction}. Waiting for the next delivery...`);
    onPredict(activeMatch.id, prediction);
  };

  const generateAICommentary = async () => {
    if (!activeMatch) return;
    setIsLoadingCommentary(true);
    setAiCommentary('');
    try {
      const response = await fetch('/api/ai-commentary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchId: activeMatch.id, style: commentaryStyle }),
      });
      const data = await response.json();
      setAiCommentary(data.commentary);
    } catch (err) {
      console.error(err);
      setAiCommentary('Unable to connect to the commentary box right now. High crowd noise!');
    } finally {
      setIsLoadingCommentary(false);
    }
  };

  if (matches.length === 0 || !activeMatch) {
    return (
      <div className="flex flex-col items-center justify-center h-[520px] bg-neutral-900 border border-neutral-800 rounded-3xl p-8 text-center" id="live-scores-tab">
        <RotateCw className="w-10 h-10 text-neutral-500 animate-spin mb-4" />
        <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400">Connecting to stadium feed...</h4>
        <p className="text-[10px] text-neutral-500 mt-1.5 uppercase font-bold tracking-wider">Syncing live match scores and ball commentary</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="live-scores-tab">
      {/* Left Column: Matches list */}
      <div className="lg:col-span-1 space-y-4">
        <h3 className="text-xs font-black uppercase tracking-widest text-neutral-400 flex items-center gap-2">
          <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
          Active Stadium Fixtures
        </h3>
        <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
          {matches.map((match) => {
            const isSelected = match.id === selectedMatchId;
            const liveScore = match.battingTeam === 'teamA' ? match.teamAScore : match.teamBScore;

            return (
              <div
                key={match.id}
                id={`match-card-${match.id}`}
                onClick={() => {
                  setSelectedMatchId(match.id);
                  setAiCommentary('');
                  setPredictionFeedback(null);
                }}
                className={`cursor-pointer rounded-3xl p-5 transition-all duration-300 border ${
                  isSelected
                    ? 'bg-neutral-850 border-neutral-750 shadow-xl shadow-black/50'
                    : 'bg-neutral-900 border border-neutral-800/80 hover:border-neutral-700 hover:bg-neutral-850/50'
                }`}
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[9px] uppercase font-mono tracking-widest bg-neutral-950 px-2.5 py-1 rounded-full text-neutral-400 flex items-center gap-1.5 border border-neutral-800">
                    <span className={`w-1.5 h-1.5 rounded-full ${match.status === 'live' ? 'bg-green-400 animate-pulse' : 'bg-neutral-600'}`}></span>
                    {match.status}
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider">Overs {liveScore.overs}</span>
                </div>

                <div className="space-y-2.5">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{match.teamA.logo}</span>
                      <span className="font-black text-white text-sm tracking-tight uppercase">{match.teamA.name}</span>
                    </div>
                    <span className="font-mono font-bold text-neutral-200 text-sm">
                      {match.teamAScore.runs}/{match.teamAScore.wickets}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{match.teamB.logo}</span>
                      <span className="font-black text-white text-sm tracking-tight uppercase">{match.teamB.name}</span>
                    </div>
                    <span className="font-mono font-bold text-neutral-200 text-sm">
                      {match.teamBScore.runs}/{match.teamBScore.wickets}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-800 flex justify-between items-center text-xs">
                  <p className="text-green-400 text-[11px] font-bold uppercase tracking-wider truncate max-w-[80%]">{match.statusText}</p>
                  <ChevronRight className={`w-3.5 h-3.5 text-neutral-500 transition-transform ${isSelected ? 'transform translate-x-1 text-green-400' : ''}`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right/Middle: Detailed Match View */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/[0.01] rounded-full filter blur-3xl -z-10"></div>
          
          {/* Teams Header */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 pb-6 border-b border-neutral-800">
            <div className="flex items-center gap-3">
              <span className="text-3xl bg-neutral-950 p-3 rounded-2xl border border-neutral-800">{activeMatch.teamA.logo}</span>
              <div>
                <h4 className="text-lg font-black uppercase text-white tracking-tight">{activeMatch.teamA.name}</h4>
                <p className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">First Innings</p>
              </div>
            </div>
            
            <div className="bg-neutral-800 border border-neutral-700 px-4 py-1 rounded-full text-[10px] text-white font-mono font-black">
              VS
            </div>

            <div className="flex items-center gap-3 md:flex-row-reverse">
              <span className="text-3xl bg-neutral-950 p-3 rounded-2xl border border-neutral-800">{activeMatch.teamB.logo}</span>
              <div className="md:text-right">
                <h4 className="text-lg font-black uppercase text-white tracking-tight">{activeMatch.teamB.name}</h4>
                <p className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">Chasing</p>
              </div>
            </div>
          </div>

          {/* Scores Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6 items-center">
            <div className="space-y-1">
              <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest">Active Scoreboard</span>
              <h2 className="text-5xl font-black text-white font-mono tracking-tighter flex items-baseline gap-2">
                {activeMatch.battingTeam === 'teamA' 
                  ? `${activeMatch.teamAScore.runs}/${activeMatch.teamAScore.wickets}`
                  : `${activeMatch.teamBScore.runs}/${activeMatch.teamBScore.wickets}`
                }
                <span className="text-lg font-medium text-neutral-500">
                  ({activeMatch.battingTeam === 'teamA' ? activeMatch.teamAScore.overs : activeMatch.teamBScore.overs} Ov)
                </span>
              </h2>
              <p className="text-green-400 text-xs font-black uppercase tracking-widest flex items-center gap-1.5 mt-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                {activeMatch.statusText}
              </p>
            </div>

            {/* Ball-by-ball tracker */}
            <div className="space-y-3">
              <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest block">Last 6 Deliveries</span>
              <div className="flex gap-1.5 items-center flex-wrap">
                {activeMatch.recentBalls.map((ball, idx) => {
                  let bgClass = 'bg-neutral-800 text-neutral-300 border border-neutral-700';
                  if (ball === 'W') bgClass = 'bg-red-600 text-white font-black border border-red-500 animate-pulse';
                  else if (ball === '6') bgClass = 'bg-blue-600 text-white font-black scale-105 border border-blue-500';
                  else if (ball === '4') bgClass = 'bg-blue-500 text-white font-black border border-blue-400';

                  return (
                    <span
                      key={idx}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono font-bold shadow-md ${bgClass}`}
                    >
                      {ball}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Current Batters & Bowler stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-neutral-800 pt-6">
            <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800/80">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] uppercase tracking-wider text-neutral-500 font-mono">Batter</span>
                <span className="text-[8px] font-bold px-1.5 py-0.5 bg-blue-500/10 text-blue-400 rounded uppercase">Striker</span>
              </div>
              <h5 className="font-black text-white text-sm tracking-tight truncate">{activeMatch.currentBatsman1.name}</h5>
              <div className="flex justify-between font-mono text-xs mt-2 text-neutral-300">
                <span>Runs: <strong className="text-white">{activeMatch.currentBatsman1.runs}*</strong></span>
                <span>Balls: <strong>{activeMatch.currentBatsman1.balls}</strong></span>
              </div>
              <div className="flex justify-between font-mono text-[10px] text-neutral-500 mt-1">
                <span>4s: {activeMatch.currentBatsman1.fours}</span>
                <span>6s: {activeMatch.currentBatsman1.sixes}</span>
              </div>
            </div>

            <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800/80">
              <span className="text-[9px] uppercase tracking-wider text-neutral-500 font-mono block mb-1">Batter</span>
              <h5 className="font-black text-white text-sm tracking-tight truncate">{activeMatch.currentBatsman2.name}</h5>
              <div className="flex justify-between font-mono text-xs mt-2 text-neutral-300">
                <span>Runs: <strong className="text-white">{activeMatch.currentBatsman2.runs}</strong></span>
                <span>Balls: <strong>{activeMatch.currentBatsman2.balls}</strong></span>
              </div>
              <div className="flex justify-between font-mono text-[10px] text-neutral-500 mt-1">
                <span>4s: {activeMatch.currentBatsman2.fours}</span>
                <span>6s: {activeMatch.currentBatsman2.sixes}</span>
              </div>
            </div>

            <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800/80">
              <span className="text-[9px] uppercase tracking-wider text-neutral-500 font-mono block mb-1">Active Bowler</span>
              <h5 className="font-black text-white text-sm tracking-tight truncate">{activeMatch.currentBowler.name}</h5>
              <div className="flex justify-between font-mono text-xs mt-2 text-neutral-300">
                <span>Wkts: <strong className="text-red-400">{activeMatch.currentBowler.wickets}</strong></span>
                <span>Runs: <strong>{activeMatch.currentBowler.runs}</strong></span>
              </div>
              <div className="flex justify-between font-mono text-[10px] text-neutral-500 mt-1">
                <span>Overs: {activeMatch.currentBowler.overs}</span>
                <span>Econ: {activeMatch.currentBowler.runs === 0 ? '0.0' : (activeMatch.currentBowler.runs / (activeMatch.currentBowler.overs || 1)).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Prediction Game */}
        {activeMatch.status === 'live' && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 relative">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-yellow-500" />
                Live Ball Predictor
              </h4>
              <span className="text-[10px] font-mono bg-yellow-500/10 text-yellow-500 px-2.5 py-1 rounded-full font-bold border border-yellow-500/20">
                Balance: {fanPoints} pts
              </span>
            </div>
            <p className="text-xs text-neutral-400 mb-4">
              Predict the next delivery outcome instantly to secure bonus leaderboards rank!
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {[
                { label: 'Dot Ball (0)', val: 'dot', reward: '10 pts' },
                { label: 'Run (1-2)', val: 'run', reward: '10 pts' },
                { label: 'Four (4)', val: 'four', reward: '30 pts' },
                { label: 'Six (6)', val: 'six', reward: '50 pts' },
                { label: 'Wicket (W)', val: 'wicket', reward: '100 pts' },
              ].map((btn) => (
                <button
                  key={btn.val}
                  onClick={() => handlePredictClick(btn.val)}
                  disabled={hasPredictedThisBall}
                  className={`py-3.5 px-2 rounded-2xl text-xs font-bold uppercase tracking-wider flex flex-col items-center justify-center transition-all cursor-pointer ${
                    userPrediction === btn.val
                      ? 'bg-white text-black font-black shadow-md scale-105'
                      : 'bg-neutral-950 text-neutral-300 hover:text-white hover:bg-neutral-850 border border-neutral-800'
                  } disabled:opacity-50`}
                >
                  <span>{btn.label}</span>
                  <span className="text-[9px] text-neutral-500 font-mono mt-1 font-bold">
                    {btn.reward}
                  </span>
                </button>
              ))}
            </div>

            {predictionFeedback && (
              <div className="mt-4 p-3 bg-neutral-950 rounded-2xl border border-neutral-800 text-xs text-center text-neutral-300 font-bold uppercase tracking-wider">
                {predictionFeedback}
              </div>
            )}
          </div>
        )}

        {/* AI Commentary Box */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-neutral-300 animate-spin-slow" />
                AI Commentary Box
              </h4>
              <p className="text-xs text-neutral-500 mt-0.5">Summon the official commentary box in real-time</p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={commentaryStyle}
                onChange={(e) => setCommentaryStyle(e.target.value as any)}
                className="bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white px-3 py-2 outline-none focus:border-neutral-600"
              >
                <option value="exciting">Exciting</option>
                <option value="funny">Humorous</option>
                <option value="professional">Professional</option>
                <option value="analytical">Tactical / Analyst</option>
              </select>

              <button
                onClick={generateAICommentary}
                disabled={isLoadingCommentary}
                className="bg-white hover:bg-neutral-200 text-black font-black uppercase tracking-widest text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                {isLoadingCommentary ? 'Tuning...' : 'Generate'}
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {isLoadingCommentary ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 flex items-center justify-center gap-3 py-8"
              >
                <RotateCw className="w-5 h-5 text-neutral-400 animate-spin" />
                <span className="text-xs text-neutral-400 font-mono">Connecting with stadium microphone...</span>
              </motion.div>
            ) : aiCommentary ? (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-neutral-950 p-5 rounded-2xl border border-neutral-800 text-xs leading-relaxed text-neutral-200 relative"
              >
                <div className="absolute top-2.5 right-3 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
                  <span className="text-[8px] font-mono text-neutral-400 tracking-wider">LIVE COMMENTARY</span>
                </div>
                <p className="font-serif italic pr-8 text-neutral-300">"{aiCommentary}"</p>
              </motion.div>
            ) : (
              <div className="text-center py-6 bg-neutral-950/40 rounded-2xl border border-dashed border-neutral-800">
                <p className="text-xs text-neutral-500 uppercase tracking-wider font-bold">Tap "Generate" to activate stadium box commentary</p>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Standard Match Logs */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
          <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400 mb-4">Match ball-by-ball timeline</h4>
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {activeMatch.commentary.map((comm) => {
              let badgeColor = 'bg-neutral-950 text-neutral-400 border-neutral-800';
              if (comm.event === 'wicket') badgeColor = 'bg-red-950/40 text-red-400 border-red-900/60 font-bold';
              else if (comm.event === 'six') badgeColor = 'bg-blue-950/40 text-blue-400 border-blue-900/60 font-black scale-105';
              else if (comm.event === 'four') badgeColor = 'bg-neutral-950 text-neutral-200 border-neutral-800 font-bold';

              return (
                <div key={comm.id} className="flex gap-4 p-3.5 hover:bg-neutral-850/30 rounded-2xl transition-all border border-transparent hover:border-neutral-800/40">
                  <span className={`px-2.5 py-1 rounded-lg border text-xs font-mono h-fit min-w-[70px] text-center ${badgeColor}`}>
                    {comm.over}.{comm.ball}
                  </span>
                  <div>
                    <p className="text-xs text-neutral-200 font-medium">{comm.description}</p>
                    <span className="text-[10px] text-neutral-500 font-mono mt-1.5 block">
                      {new Date(comm.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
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
