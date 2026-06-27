import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { Send, Users, ShieldAlert, Check, RefreshCw, Trophy, Globe, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function FanChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [username, setUsername] = useState<string>(() => {
    return localStorage.getItem('chat_username') || `Fan_${Math.floor(1000 + Math.random() * 9000)}`;
  });
  const [selectedBadge, setSelectedBadge] = useState<string>(() => {
    return localStorage.getItem('chat_badge') || 'IND';
  });
  const [isUsernameSaved, setIsUsernameSaved] = useState<boolean>(() => {
    return !!localStorage.getItem('chat_username');
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load chat messages on mount and start polling
  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 4000); // Poll every 4 seconds for new messages / AI reactions
    return () => clearInterval(interval);
  }, []);

  // Scroll to bottom when messages update
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const response = await fetch('/api/chat');
      const data = await response.json();
      setMessages(data);
    } catch (err) {
      console.error('Failed to fetch chat messages', err);
    }
  };

  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    localStorage.setItem('chat_username', username.trim());
    localStorage.setItem('chat_badge', selectedBadge);
    setIsUsernameSaved(true);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const textToSend = inputText;
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          message: textToSend,
          teamBadge: selectedBadge
        })
      });
      const data = await response.json();
      setMessages(data.messages);
    } catch (err) {
      console.error('Failed to send message', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="chat-tab">
      {/* Identity Set/Club Choice */}
      <div className="lg:col-span-1 space-y-5">
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
          <h4 className="text-xs font-black uppercase tracking-widest text-neutral-400 mb-3 flex items-center gap-2">
            <Globe className="w-4 h-4 text-neutral-300" />
            Support Club & Identity
          </h4>
          <p className="text-xs text-neutral-500 mb-4">
            Select your country, set a username, and wear your club crest with pride in the global live chat room!
          </p>

          {!isUsernameSaved ? (
            <form onSubmit={handleSaveIdentity} className="space-y-3.5">
              <div>
                <label className="text-[9px] uppercase font-mono font-black tracking-widest text-neutral-500 block mb-1">Fan Name</label>
                <input
                  type="text"
                  placeholder="e.g. KohliSuperFan"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-850 focus:border-neutral-600 text-neutral-200 rounded-2xl px-3.5 py-2.5 text-xs outline-none transition-colors"
                  maxLength={15}
                  required
                />
              </div>

              <div>
                <label className="text-[9px] uppercase font-mono font-black tracking-widest text-neutral-500 block mb-2">Select Support Club</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { code: 'IND', name: 'India', flag: '🇮🇳' },
                    { code: 'AUS', name: 'Australia', flag: '🇦🇺' },
                    { code: 'ENG', name: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
                    { code: 'PAK', name: 'Pakistan', flag: '🇵🇰' },
                    { code: 'NZ', name: 'New Zealand', flag: '🇳🇿' },
                    { code: 'SA', name: 'South Africa', flag: '🇿🇦' },
                  ].map(club => (
                    <button
                      key={club.code}
                      type="button"
                      onClick={() => setSelectedBadge(club.code)}
                      className={`py-2 px-1 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center transition-all cursor-pointer ${
                        selectedBadge === club.code
                          ? 'bg-neutral-800 border-neutral-700 text-white'
                          : 'bg-neutral-950 border-neutral-850 text-neutral-400 hover:border-neutral-800'
                      }`}
                    >
                      <span className="text-lg">{club.flag}</span>
                      <span className="text-[9px] mt-1 font-mono">{club.code}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-white hover:bg-neutral-200 text-black font-black uppercase tracking-widest text-xs rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Check className="w-4 h-4" />
                Join Live Chat
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-850 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-mono font-black tracking-widest text-neutral-500 uppercase">Your Active Profile</span>
                  <p className="text-sm font-black text-white mt-0.5 uppercase tracking-tight">{username}</p>
                </div>
                <span className="text-2xl bg-neutral-900 p-2 rounded-xl">
                  {selectedBadge === 'IND' && '🇮🇳'}
                  {selectedBadge === 'AUS' && '🇦🇺'}
                  {selectedBadge === 'ENG' && '🏴󠁧󠁢󠁥󠁮󠁧󠁿'}
                  {selectedBadge === 'PAK' && '🇵🇰'}
                  {selectedBadge === 'NZ' && '🇳🇿'}
                  {selectedBadge === 'SA' && '🇿🇦'}
                </span>
              </div>

              <button
                onClick={() => setIsUsernameSaved(false)}
                className="w-full py-2.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white rounded-2xl text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
              >
                Modify Identity
              </button>
            </div>
          )}
        </div>

        {/* Stadium rules */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
          <h5 className="text-xs font-black uppercase tracking-widest text-neutral-400 mb-2 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-neutral-400" />
            Stadium Chat Room Guidelines
          </h5>
          <p className="text-xs text-neutral-500 leading-relaxed">
            The social lounge is fully integrated with active stadium score updates. Support teams responsibly, engage in friendly banter, and predict live balls safely!
          </p>
        </div>
      </div>

      {/* Main Chat Feed */}
      <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-3xl flex flex-col h-[520px] overflow-hidden">
        {/* Chat Header */}
        <div className="bg-neutral-950 border-b border-neutral-850 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-neutral-400 animate-pulse" />
            <span className="text-xs font-black uppercase tracking-widest text-neutral-300">Pavilion Social Lounge (Live Fans)</span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-neutral-500 font-mono font-bold uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
            Global Lobby
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-neutral-900/40">
          {messages.map((msg) => {
            const isMe = msg.username === username;
            
            let flagSymbol = '🌍';
            if (msg.teamBadge === 'IND') flagSymbol = '🇮🇳';
            if (msg.teamBadge === 'AUS') flagSymbol = '🇦🇺';
            if (msg.teamBadge === 'ENG') flagSymbol = '🏴󠁧󠁢󠁥󠁮󠁧󠁿';
            if (msg.teamBadge === 'PAK') flagSymbol = '🇵🇰';
            if (msg.teamBadge === 'NZ') flagSymbol = '🇳🇿';
            if (msg.teamBadge === 'SA') flagSymbol = '🇿🇦';

            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
              >
                {/* Username label */}
                <div className="flex items-center gap-1.5 text-[9px] text-neutral-500 mb-1 font-mono uppercase tracking-wider">
                  <span>{flagSymbol}</span>
                  <span className={msg.isAI ? 'text-green-400 font-bold' : 'text-neutral-400 font-bold'}>
                    {msg.username} {msg.isAI ? '(Simulated Fan)' : ''}
                  </span>
                  <span>·</span>
                  <span>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {/* Bubble */}
                <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                  isMe
                    ? 'bg-white text-black font-semibold rounded-tr-none'
                    : msg.isAI
                      ? 'bg-neutral-850 border border-neutral-800 text-neutral-200 rounded-tl-none font-sans'
                      : 'bg-neutral-950 text-neutral-200 rounded-tl-none border border-neutral-900'
                }`}>
                  {msg.message}
                </div>
              </div>
            );
          })}
          <div ref={scrollRef} />
        </div>

        {/* Input area */}
        <form onSubmit={handleSendMessage} className="bg-neutral-950 p-4 border-t border-neutral-850 flex gap-2">
          <input
            type="text"
            placeholder={isUsernameSaved ? "Join the banter and discuss the game..." : "Set username to start chatting"}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={!isUsernameSaved || isLoading}
            className="flex-1 bg-neutral-900 border border-neutral-800 focus:border-neutral-600 text-neutral-200 rounded-2xl px-4 py-3 text-xs outline-none transition-colors disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!isUsernameSaved || !inputText.trim() || isLoading}
            className="w-11 h-11 bg-white hover:bg-neutral-200 text-black rounded-2xl flex items-center justify-center transition-colors disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
