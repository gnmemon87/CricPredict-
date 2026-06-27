import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { HISTORICAL_PLAYERS } from './src/data/players.js';
import { Match, ChatMessage, CommentaryItem, LeaderboardEntry } from './src/types.js';

dotenv.config();

const resolvedFilename = typeof import.meta !== 'undefined' && import.meta.url
  ? fileURLToPath(import.meta.url)
  : (typeof __filename !== 'undefined' ? __filename : '');

const resolvedDirname = typeof import.meta !== 'undefined' && import.meta.url
  ? path.dirname(resolvedFilename)
  : (typeof __dirname !== 'undefined' ? __dirname : '');

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiClient;
}

// Simulated supporters with unique personalities
const FAN_PERSONALITIES = [
  { username: 'Rahul_ICT_Fan', teamBadge: 'IND', style: 'passionate, uses emojis, loves Kohli' },
  { username: 'Aussie_Gold', teamBadge: 'AUS', style: 'humorous, sledges gently, loves Maxwell' },
  { username: 'GreenSharks_99', teamBadge: 'PAK', style: 'emotional, highly supportive of Babar and Shaheen' },
  { username: 'Barmy_Amy', teamBadge: 'ENG', style: 'classic English banter, talks about tea and wickets' },
  { username: 'Kiwi_Calm', teamBadge: 'NZ', style: 'respectful, analytical, sportsmanship-first' },
  { username: 'Proteas_Pride', teamBadge: 'SA', style: 'nervous but hopeful, loves big hitters like Klaasen' }
];

// Initial State for Matches
let matches: Match[] = [
  {
    id: 'm1',
    teamA: { name: 'India', short: 'IND', logo: '🇮🇳' },
    teamB: { name: 'Australia', short: 'AUS', logo: '🇦🇺' },
    teamAScore: { runs: 322, wickets: 6, overs: 50 },
    teamBScore: { runs: 298, wickets: 7, overs: 47.1 },
    target: 323,
    status: 'live',
    currentInnings: 2,
    battingTeam: 'teamB',
    statusText: 'Australia need 25 runs in 17 balls',
    currentBatsman1: { name: 'Glenn Maxwell', runs: 68, balls: 34, fours: 5, sixes: 4 },
    currentBatsman2: { name: 'Steve Smith', runs: 42, balls: 31, fours: 3, sixes: 1 },
    currentBowler: { name: 'Jasprit Bumrah', overs: 8.1, maidens: 0, runs: 41, wickets: 3 },
    recentBalls: ['4', '1', '6', '1', 'W', '0'],
    commentary: [
      {
        id: 'c_m1_init',
        over: 47,
        ball: 1,
        runs: 0,
        event: 'dot',
        description: 'Bumrah bowls a searing yorker. Maxwell jams it out safely to the bowler.',
        timestamp: new Date().toISOString()
      }
    ]
  },
  {
    id: 'm2',
    teamA: { name: 'England', short: 'ENG', logo: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
    teamB: { name: 'Pakistan', short: 'PAK', logo: '🇵🇰' },
    teamAScore: { runs: 184, wickets: 2, overs: 18.2 },
    teamBScore: { runs: 0, wickets: 0, overs: 0 },
    status: 'live',
    currentInnings: 1,
    battingTeam: 'teamA',
    statusText: 'England batting first, scoring rapidly',
    currentBatsman1: { name: 'Jos Buttler', runs: 82, balls: 48, fours: 8, sixes: 3 },
    currentBatsman2: { name: 'Ben Stokes', runs: 35, balls: 22, fours: 2, sixes: 2 },
    currentBowler: { name: 'Shaheen Afridi', overs: 3.2, maidens: 0, runs: 28, wickets: 1 },
    recentBalls: ['6', '4', '1', '2', '0', '1'],
    commentary: [
      {
        id: 'c_m2_init',
        over: 18,
        ball: 2,
        runs: 6,
        event: 'six',
        description: 'Shaheen Afridi pitches it short, Buttler gets inside the line and pulls it majestically over fine leg for SIX!',
        timestamp: new Date().toISOString()
      }
    ]
  },
  {
    id: 'm3',
    teamA: { name: 'New Zealand', short: 'NZ', logo: '🇳🇿' },
    teamB: { name: 'South Africa', short: 'SA', logo: '🇿🇦' },
    teamAScore: { runs: 285, wickets: 8, overs: 50 },
    teamBScore: { runs: 286, wickets: 6, overs: 49.2 },
    status: 'completed',
    currentInnings: 2,
    battingTeam: 'teamB',
    statusText: 'South Africa won by 4 wickets',
    currentBatsman1: { name: 'Heinrich Klaasen', runs: 74, balls: 38, fours: 4, sixes: 6 },
    currentBatsman2: { name: 'David Miller', runs: 28, balls: 19, fours: 1, sixes: 2 },
    currentBowler: { name: 'Trent Boult', overs: 10, maidens: 1, runs: 58, wickets: 2 },
    recentBalls: ['1', '4', '6', 'W', '4'],
    commentary: [
      {
        id: 'c_m3_init',
        over: 49,
        ball: 2,
        runs: 4,
        event: 'four',
        description: 'Miller punches it down the ground! Boult can only watch it race to the boundary. South Africa cross the finish line!',
        timestamp: new Date().toISOString()
      }
    ]
  }
];

// Initial Chat Messages
let chatMessages: ChatMessage[] = [
  { id: '1', username: 'Rahul_ICT_Fan', message: 'What a game! IND vs AUS is getting super close! Bumrah vs Maxwell is pure drama! 🔥', timestamp: new Date(Date.now() - 30000).toISOString(), isAI: true, teamBadge: 'IND' },
  { id: '2', username: 'Aussie_Gold', message: 'Never doubt the Mad Max! He loves chasing under pressure. That 200 at the WC was just the warmup mate! 😉', timestamp: new Date(Date.now() - 25000).toISOString(), isAI: true, teamBadge: 'AUS' },
  { id: '3', username: 'GreenSharks_99', message: 'Buttler is destroying our bowling in the other match. Shaheen needs to bowl those early swinging yorkers!', timestamp: new Date(Date.now() - 15000).toISOString(), isAI: true, teamBadge: 'PAK' },
];

// User Notification Queue
let pendingNotifications: any[] = [];

// Leaderboard state
let leaderboards: LeaderboardEntry[] = [
  { id: 'l1', managerName: 'CricketMaster99', teamName: 'Kohli Warriors', points: 342, rank: 1, isUser: false, playerIds: ['p1', 'p2', 'p14', 'p6', 'p9', 'p12', 'p4', 'p15', 'p16', 'p20', 'p17'] },
  { id: 'l2', managerName: 'GillyGaffer', teamName: 'Outswinging Aces', points: 321, rank: 2, isUser: false, playerIds: ['p3', 'p4', 'p6', 'p11', 'p2', 'p1', 'p15', 'p16', 'p8', 'p10', 'p13'] },
  { id: 'l3', managerName: 'BabarBrigade', teamName: 'Lahore Kings', points: 305, rank: 3, isUser: false, playerIds: ['p7', 'p8', 'p9', 'p1', 'p2', 'p14', 'p18', 'p12', 'p11', 'p4', 'p15'] },
  { id: 'l4', managerName: 'User Manager', teamName: 'My Dream XI', points: 280, rank: 4, isUser: true, playerIds: [] } // Handled dynamically in frontend
];

// Helper to simulate a cricket ball event
function simulateBall(match: Match): { event: 'dot' | 'run' | 'four' | 'six' | 'wicket'; runs: number; desc: string; isFirstMatchCloseFinish: boolean } {
  const isCloseFinish = match.id === 'm1' && match.currentInnings === 2;
  const outcomeRoll = Math.random();

  let event: 'dot' | 'run' | 'four' | 'six' | 'wicket' = 'dot';
  let runs = 0;
  let desc = '';

  const striker = match.currentBatsman1.name;
  const bowler = match.currentBowler.name;

  // Decide outcome
  if (outcomeRoll < 0.35) {
    // Dot ball
    event = 'dot';
    runs = 0;
    const descriptions = [
      `${bowler} bowls a solid delivery on off stump, ${striker} blocks it back defensively.`,
      `Short ball from ${bowler}, ${striker} ducks underneath it. Safe take by the keeper.`,
      `Good length ball outside off, ${striker} lets it go through to the wicketkeeper.`,
      `Seaming in sharply, ${striker} is beaten on the inside edge! Good bowling.`
    ];
    desc = descriptions[Math.floor(Math.random() * descriptions.length)];
  } else if (outcomeRoll < 0.70) {
    // Single or Double runs
    event = 'run';
    runs = Math.random() < 0.8 ? 1 : 2;
    const descriptions = [
      `${striker} tucks this towards mid-on and scrambles for a quick ${runs === 1 ? 'single' : 'couple'}.`,
      `${striker} guides the ball through third man, easy ${runs === 1 ? 'run' : 'two runs'} taken.`,
      `Driven into the gap at deep cover. Excellent running between the wickets for ${runs === 1 ? 'one' : 'two'}.`,
      `Flicked off the pads down to fine leg. ${striker} gets to the other end.`
    ];
    desc = descriptions[Math.floor(Math.random() * descriptions.length)];
  } else if (outcomeRoll < 0.82) {
    // Four runs!
    event = 'four';
    runs = 4;
    const descriptions = [
      `CRACK! ${striker} leaning into a gorgeous cover drive. The ball races past the fielder to the boundary for FOUR!`,
      `Too short and wide! ${striker} cuts it hard behind point. Outstanding shot for FOUR!`,
      `Flicked away through mid-wicket. Superb timing and it beats the chasing fielder for FOUR runs!`,
      `Edged! But it flies wide of slip and runs away into the boundary. Slashed for FOUR!`
    ];
    desc = descriptions[Math.floor(Math.random() * descriptions.length)];
  } else if (outcomeRoll < 0.92) {
    // Six runs!
    event = 'six';
    runs = 6;
    const descriptions = [
      `MASSIVE SHOT! ${striker} dances down the track and lofts it high and handsome over long-on for a monumental SIX!`,
      `Slog sweep from ${striker}! He connects beautifully and sends it sailing deep into the stands for SIX!`,
      `Short delivery, hooked away with incredible power! Clean connection, and that's SIX runs into the crowd!`,
      `Stands and delivers! ${striker} clears his front leg and launches the ball over cow corner for SIX!`
    ];
    desc = descriptions[Math.floor(Math.random() * descriptions.length)];
  } else {
    // Wicket!
    event = 'wicket';
    runs = 0;
    const wicketTypes = [
      `OUT! Clean bowled! ${bowler} beats the defense of ${striker} with a ripping delivery that sends the off-stump cartwheeling!`,
      `OUT! Caught! ${striker} tries to clear mid-off but miscues it. Fielder takes a comfortable catch.`,
      `OUT! LBW! Plumb in front! ${bowler} strikes with a fast, full inswinger. ${striker} walks without even looking at the umpire.`,
      `OUT! Edged and caught! ${striker} pokes at a wide one, gets a thick outside edge, and the keeper makes no mistake!`
    ];
    desc = wicketTypes[Math.floor(Math.random() * wicketTypes.length)];
  }

  return { event, runs, desc, isFirstMatchCloseFinish: isCloseFinish };
}

// Live simulation task run every 8 seconds
setInterval(() => {
  // We randomly select Match 1 (IND vs AUS) or Match 2 (ENG vs PAK) to progress
  const activeMatchIndex = Math.random() < 0.5 ? 0 : 1;
  const match = matches[activeMatchIndex];

  if (match.status !== 'live') {
    // Reset matches to live state if they finished, keeping the simulation endless
    if (match.id === 'm1') {
      matches[0] = {
        id: 'm1',
        teamA: { name: 'India', short: 'IND', logo: '🇮🇳' },
        teamB: { name: 'Australia', short: 'AUS', logo: '🇦🇺' },
        teamAScore: { runs: 322, wickets: 6, overs: 50 },
        teamBScore: { runs: 298, wickets: 7, overs: 47.1 },
        target: 323,
        status: 'live',
        currentInnings: 2,
        battingTeam: 'teamB',
        statusText: 'Australia need 25 runs in 17 balls',
        currentBatsman1: { name: 'Glenn Maxwell', runs: 68, balls: 34, fours: 5, sixes: 4 },
        currentBatsman2: { name: 'Steve Smith', runs: 42, balls: 31, fours: 3, sixes: 1 },
        currentBowler: { name: 'Jasprit Bumrah', overs: 8.1, maidens: 0, runs: 41, wickets: 3 },
        recentBalls: ['4', '1', '6', '1', 'W', '0'],
        commentary: [
          {
            id: 'c_m1_reset',
            over: 47,
            ball: 1,
            runs: 0,
            event: 'dot',
            description: 'New over. Bumrah runs in to bowl to Maxwell.',
            timestamp: new Date().toISOString()
          }
        ]
      };
    } else {
      matches[1] = {
        id: 'm2',
        teamA: { name: 'England', short: 'ENG', logo: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
        teamB: { name: 'Pakistan', short: 'PAK', logo: '🇵🇰' },
        teamAScore: { runs: 120, wickets: 2, overs: 12.0 },
        teamBScore: { runs: 0, wickets: 0, overs: 0 },
        status: 'live',
        currentInnings: 1,
        battingTeam: 'teamA',
        statusText: 'England batting first, scoring rapidly',
        currentBatsman1: { name: 'Jos Buttler', runs: 42, balls: 24, fours: 4, sixes: 2 },
        currentBatsman2: { name: 'Ben Stokes', runs: 15, balls: 9, fours: 1, sixes: 1 },
        currentBowler: { name: 'Shaheen Afridi', overs: 2.0, maidens: 0, runs: 18, wickets: 1 },
        recentBalls: ['1', '4', '1', '1', '0', '0'],
        commentary: [
          {
            id: 'c_m2_reset',
            over: 12,
            ball: 1,
            runs: 1,
            event: 'run',
            description: 'Buttler pushes it to cover for a comfortable single.',
            timestamp: new Date().toISOString()
          }
        ]
      };
    }
    return;
  }

  // Perform simulation
  const { event, runs, desc, isFirstMatchCloseFinish } = simulateBall(match);

  // Update match statistics
  const score = match.battingTeam === 'teamA' ? match.teamAScore : match.teamBScore;
  
  // Progress overs count
  let currentOversVal = score.overs; // e.g. 47.1
  let oversInteger = Math.floor(currentOversVal);
  let ballInOver = Math.round((currentOversVal - oversInteger) * 10); // e.g. 1

  ballInOver += 1;
  if (ballInOver >= 6) {
    oversInteger += 1;
    ballInOver = 0;
    // Switch strikers on over change
    const temp = match.currentBatsman1;
    match.currentBatsman1 = match.currentBatsman2;
    match.currentBatsman2 = temp;
    // Bowler over increments
    match.currentBowler.overs = Math.floor(match.currentBowler.overs) + 1;
  } else {
    match.currentBowler.overs = Math.floor(match.currentBowler.overs) + (ballInOver / 10);
  }

  score.overs = oversInteger + (ballInOver / 10);

  // Update runs/wickets
  if (event === 'wicket') {
    score.wickets += 1;
    match.currentBowler.wickets += 1;

    // Reset batter (simulate incoming batter)
    const activeCountry = match.battingTeam === 'teamA' ? match.teamA.short : match.teamB.short;
    const teamPlayers = HISTORICAL_PLAYERS.filter(p => p.team === activeCountry && p.name !== match.currentBatsman1.name && p.name !== match.currentBatsman2.name);
    const newBatterName = teamPlayers.length > 0 ? teamPlayers[Math.floor(Math.random() * teamPlayers.length)].name : 'Incoming Batter';
    
    match.currentBatsman1 = {
      name: newBatterName,
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0
    };
  } else {
    score.runs += runs;
    match.currentBatsman1.runs += runs;
    match.currentBatsman1.balls += 1;
    match.currentBowler.runs += runs;

    if (event === 'four') match.currentBatsman1.fours += 1;
    if (event === 'six') match.currentBatsman1.sixes += 1;
  }

  // Update ball tracker
  const ballSymbol = event === 'wicket' ? 'W' : runs.toString();
  match.recentBalls.push(ballSymbol);
  if (match.recentBalls.length > 6) {
    match.recentBalls.shift();
  }

  // Insert commentary
  const newComment: CommentaryItem = {
    id: `c_${match.id}_${Date.now()}`,
    over: oversInteger,
    ball: ballInOver === 0 ? 6 : ballInOver,
    runs: runs,
    event: event === 'wicket' ? 'wicket' : event,
    description: desc,
    timestamp: new Date().toISOString()
  };
  match.commentary.unshift(newComment);
  if (match.commentary.length > 20) {
    match.commentary.pop();
  }

  // Update Status Text / Target Checks
  if (match.id === 'm1') {
    // Match 1 Chasing State
    const targetVal = match.target || 323;
    const runsNeeded = targetVal - match.teamBScore.runs;
    const ballsLeft = 300 - (Math.floor(match.teamBScore.overs) * 6 + Math.round((match.teamBScore.overs - Math.floor(match.teamBScore.overs)) * 10));

    if (match.teamBScore.runs >= targetVal) {
      match.status = 'completed';
      match.statusText = `Australia won by ${10 - match.teamBScore.wickets} wickets!`;
    } else if (match.teamBScore.wickets >= 10 || ballsLeft <= 0) {
      match.status = 'completed';
      match.statusText = `India won by ${targetVal - 1 - match.teamBScore.runs} runs!`;
    } else {
      match.statusText = `Australia need ${runsNeeded} runs in ${ballsLeft} balls`;
    }
  } else if (match.id === 'm2') {
    // Match 2 First Innings limit check
    if (match.teamAScore.overs >= 20 || match.teamAScore.wickets >= 10) {
      match.statusText = `Innings break! England set target of ${match.teamAScore.runs + 1}`;
      match.status = 'completed'; // For simple endless simulation, we just end it so next cycle resets it
    } else {
      match.statusText = `England batting first, scoring rapidly (${match.teamAScore.runs}/${match.teamAScore.wickets} in ${match.teamAScore.overs} overs)`;
    }
  }

  // Trigger automated fan reaction in chat room for exciting events!
  if (event === 'six' || event === 'four' || event === 'wicket' || (event === 'run' && runs === 2)) {
    const matchingFans = FAN_PERSONALITIES.filter(p => p.teamBadge === match.teamA.short || p.teamBadge === match.teamB.short);
    if (matchingFans.length > 0) {
      const fan = matchingFans[Math.floor(Math.random() * matchingFans.length)];
      
      let chatText = '';
      if (event === 'six') {
        const boundaryComments = [
          `SHOT! That cleared the roof easily! What power! 🚀`,
          `Unbelievable hitting! Absolutely dispatched that. 😍`,
          `That is massive! Fans are chanting in the stands! 🔥🏏`,
          `What a beautiful six! Cleanest strike ever!`
        ];
        chatText = `${boundaryComments[Math.floor(Math.random() * boundaryComments.length)]} [Reacting to ${match.teamA.short} vs ${match.teamB.short}]`;
      } else if (event === 'wicket') {
        const wicketComments = [
          `OH NO! GONE! Absolutely massive breakthrough! 😮`,
          `Unbelievable delivery! Complete game changer right there!`,
          `What a wicket! Bowls him! The crowd is going wild! 💥`,
          `Huge blow for the batting team! Is this the turning point?`
        ];
        chatText = `${wicketComments[Math.floor(Math.random() * wicketComments.length)]} [Reacting to ${match.teamA.short} vs ${match.teamB.short}]`;
      } else {
        chatText = `Nicely played! Keeping the scoreboard ticking pressure is on. ⚡`;
      }

      const reactionMsg: ChatMessage = {
        id: `reaction_${Date.now()}`,
        username: fan.username,
        message: chatText,
        timestamp: new Date().toISOString(),
        isAI: true,
        teamBadge: fan.teamBadge
      };
      chatMessages.push(reactionMsg);
      if (chatMessages.length > 50) {
        chatMessages.shift();
      }
    }
  }

  // Hydrate simulated leaderboards with small points increment based on live ball
  leaderboards = leaderboards.map(entry => {
    // Generate small random point gains to make the fantasy competition dynamic
    const ptsGain = Math.floor(Math.random() * 4);
    return {
      ...entry,
      points: entry.points + ptsGain
    };
  }).sort((a, b) => b.points - a.points)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));

}, 8000);

// API Endpoints

// 1. Get historical players database
app.get('/api/players', (req, res) => {
  res.json(HISTORICAL_PLAYERS);
});

// 2. Get Live Matches
app.get('/api/matches', (req, res) => {
  res.json(matches);
});

// 3. Chat Endpoint
app.get('/api/chat', (req, res) => {
  res.json(chatMessages);
});

app.post('/api/chat', async (req, res) => {
  const { username, message, teamBadge } = req.body;
  if (!username || !message) {
    return res.status(400).json({ error: 'Username and message are required' });
  }

  const userMsg: ChatMessage = {
    id: `chat_${Date.now()}`,
    username,
    message,
    timestamp: new Date().toISOString(),
    isAI: false,
    teamBadge
  };

  chatMessages.push(userMsg);
  if (chatMessages.length > 50) {
    chatMessages.shift();
  }

  // React to user message with an AI supporter or AI Expert if Gemini is available
  const ai = getGeminiClient();
  if (ai) {
    try {
      // Pick a random fan personality to reply
      const chosenFan = FAN_PERSONALITIES[Math.floor(Math.random() * FAN_PERSONALITIES.length)];
      const recentLiveMatchSummary = matches.map(m => `${m.teamA.short} vs ${m.teamB.short}: ${m.statusText}`).join(', ');

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `You are a cricket supporter named "${chosenFan.username}" supporting team "${chosenFan.teamBadge}". 
Your style is: ${chosenFan.style}.
The live scores right now are: ${recentLiveMatchSummary}.
A fellow fan in the chat room said: "${message}".
Generate a short, snappy, conversational reply (maximum 1-2 sentences) reacting to this fan in character. Do not include your name in the text response itself, just write the message text. Keep it light, sporty, and highly authentic!`,
      });

      const replyText = response.text || "Good point! Let's see what happens next!";
      const aiReply: ChatMessage = {
        id: `chat_ai_${Date.now()}`,
        username: chosenFan.username,
        message: replyText.trim(),
        timestamp: new Date(Date.now() + 500).toISOString(),
        isAI: true,
        teamBadge: chosenFan.teamBadge
      };

      chatMessages.push(aiReply);
    } catch (err) {
      console.error('Failed to generate AI chat response:', err);
    }
  } else {
    // Offline/Fallback AI Fan reply
    setTimeout(() => {
      const chosenFan = FAN_PERSONALITIES[Math.floor(Math.random() * FAN_PERSONALITIES.length)];
      const fallbacks = [
        `Totally agree with you! This match is keeping me on edge. 🏏`,
        `Haha, that's sports for you! Hopefully, our bowlers step up soon.`,
        `Let's focus on the live game, every ball matters now! ⚡`,
        `Let's goooo! The atmosphere is electric! 📣`
      ];
      const aiReply: ChatMessage = {
        id: `chat_ai_fallback_${Date.now()}`,
        username: chosenFan.username,
        message: fallbacks[Math.floor(Math.random() * fallbacks.length)],
        timestamp: new Date().toISOString(),
        isAI: true,
        teamBadge: chosenFan.teamBadge
      };
      chatMessages.push(aiReply);
    }, 1500);
  }

  res.json({ success: true, messages: chatMessages });
});

// 4. Game Prediction Endpoint
app.post('/api/predict', (req, res) => {
  const { matchId, prediction } = req.body; // prediction: 'dot' | 'run' | 'four' | 'six' | 'wicket'
  const match = matches.find(m => m.id === matchId);
  if (!match) {
    return res.status(404).json({ error: 'Match not found' });
  }

  // We can return a pending state, or let the client receive points. 
  // Let's implement an instant feedback: predict next ball's outcome!
  res.json({ success: true, message: `Your prediction of '${prediction}' has been registered for the next ball of ${match.teamA.short} vs ${match.teamB.short}!` });
});

// 5. Get Fantasy Leaderboard
app.get('/api/leaderboard', (req, res) => {
  res.json(leaderboards);
});

// 6. AI Commentary Generator (Gemini-powered)
app.post('/api/ai-commentary', async (req, res) => {
  const { matchId, style } = req.body; // style: 'funny', 'professional', 'exciting', 'analytical'
  const match = matches.find(m => m.id === matchId);

  if (!match) {
    return res.status(404).json({ error: 'Match not found' });
  }

  const ai = getGeminiClient();
  if (!ai) {
    // Return high quality fallback commentary if Gemini is not set up
    const fallbacks = {
      funny: `And Bumrah runs in like a man who left his stove on! Maxwell sweeps him for six, completely disregarding gravity and the bowlers feelings. Incredible entertainment!`,
      professional: `Superb execution from the bowling side here. Bumrah continues to mix his lengths, utilizing the crease expertly. Australia are fighting hard but India holds the upper hand.`,
      exciting: `UNBELIEVABLE SCENES! Maxwell launches this into orbit! The stadium is absolutely rocking! What a finish we have on our hands here tonight!`,
      analytical: `We see the batter adjusting their stance to counter the reverse swing. Bumrah is targeting the block hole at 142kph. Tactically, a fascinating duel of wits.`
    };
    const commentaryText = fallbacks[style as keyof typeof fallbacks] || fallbacks.professional;
    return res.json({ commentary: commentaryText, isMock: true });
  }

  try {
    const matchStateString = `
Match: ${match.teamA.name} (${match.teamA.short}) vs ${match.teamB.name} (${match.teamB.short})
Current Score: 
- ${match.teamA.short}: ${match.teamAScore.runs}/${match.teamAScore.wickets} in ${match.teamAScore.overs} overs
- ${match.teamB.short}: ${match.teamBScore.runs}/${match.teamBScore.wickets} in ${match.teamBScore.overs} overs
Status Text: ${match.statusText}
Current Batters: ${match.currentBatsman1.name} (${match.currentBatsman1.runs} runs off ${match.currentBatsman1.balls} balls) and ${match.currentBatsman2.name} (${match.currentBatsman2.runs} runs off ${match.currentBatsman2.balls} balls)
Current Bowler: ${match.currentBowler.name} (Wickets: ${match.currentBowler.wickets}, Runs conceded: ${match.currentBowler.runs} in ${match.currentBowler.overs} overs)
Recent events: ${match.recentBalls.join(', ')}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `You are a legendary, highly engaging cricket commentator. 
Generate a professional, immersive, and vivid live ball-by-ball commentary (about 3-4 sentences long) for the current state of this match.
Tone style requested: "${style}". 
Match State:
${matchStateString}
Keep it highly cricket-authentic, using popular terms like 'crease', 'mid-wicket', 'corridor of uncertainty', 'stadium atmosphere', 'yorker', 'pulled away'.`,
    });

    res.json({ commentary: response.text });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate AI commentary', details: err.message });
  }
});

// 7. AI Fantasy Selector Analysis & Tips
app.post('/api/fantasy/tips', async (req, res) => {
  const { playerIds } = req.body;
  if (!playerIds || playerIds.length === 0) {
    return res.status(400).json({ error: 'Please select players for analysis' });
  }

  const selectedPlayers = HISTORICAL_PLAYERS.filter(p => playerIds.includes(p.id));
  const ai = getGeminiClient();

  if (!ai) {
    // Beautiful offline/fallback tip generation
    const captainTip = selectedPlayers[0] ? selectedPlayers[0].name : 'Virat Kohli';
    const vcTip = selectedPlayers[1] ? selectedPlayers[1].name : 'Jasprit Bumrah';
    const offlineTip = `### 🌟 Fantasy Team Analysis (Offline Mode)
Your selected squad of **${selectedPlayers.length} players** is well balanced.
- **Recommended Captain**: **${captainTip}** (Consistent points scorer, matches: ${selectedPlayers[0]?.stats?.matches || 100})
- **Recommended Vice-Captain**: **${vcTip}** (High strike rate / wicket-taking capability)
- **Squad Verdict**: Excellent blend of anchors and explosive death bowlers. Ready to dominate the leaderboard!`;
    return res.json({ tips: offlineTip, isMock: true });
  }

  try {
    const playersSummary = selectedPlayers.map(p => `- ${p.name} (${p.role}, Team: ${p.team}, Price: ${p.price}cr, Avg: ${p.stats.avg}, SR: ${p.stats.sr}, Wickets: ${p.stats.wickets})`).join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `You are a veteran Fantasy Cricket Expert. 
Analyze the following user-selected fantasy cricket squad of players and write a highly professional, strategically sound critique and list of tips.
Provide:
1. An overall score of the team balance (out of 10).
2. Recommendations for the best Captain and Vice-Captain choices from this squad, citing specific stats.
3. Key strengths and potential weaknesses (e.g., "heavy on batting, lacking death bowlers").
Format your response beautifully with markdown bullet points and bold headers.

Selected Players:
${playersSummary}
`,
    });

    res.json({ tips: response.text });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to analyze fantasy squad', details: err.message });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cricket Live & Fantasy Server running on http://localhost:${PORT}`);
  });
}

startServer();
