import React from "react";
import { useState } from 'react';
import { CONFIG } from '../config';

export function DebugSelector({ onSelect }: { onSelect: (source: string, userId: string) => void }) {
  const [source, setSource] = useState(CONFIG.debug_source);
  const [userId, setUserId] = useState(CONFIG.debug_user_id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSelect(source, userId);
  };

  return (
    <div className="fixed inset-0 bg-[#081033] z-[200] flex items-center justify-center p-4 bg-gradient-to-br from-[#11236B] via-[#0d1b54] to-[#081033]">
      <form onSubmit={handleSubmit} className="bg-[#1a2b6d]/60 backdrop-blur-md p-6 rounded-3xl shadow-xl w-full max-w-sm border border-white/10">
        <h2 className="text-xl font-bold mb-4 text-white">Debug Mode</h2>
        <div className="mb-4">
          <label className="block text-sm font-medium text-blue-200/80 mb-1">Source</label>
          <select 
            value={source} 
            onChange={(e) => setSource(e.target.value)}
            className="w-full bg-[#081033]/50 border border-white/10 rounded-2xl p-3.5 text-sm text-white focus:outline-none focus:border-[#FFC531]"
          >
            <option value="tg" className="bg-[#081033]">Telegram (tg)</option>
            <option value="vk" className="bg-[#081033]">ВКонтакте (vk)</option>
            <option value="max" className="bg-[#081033]">Max (max)</option>
          </select>
        </div>
        <div className="mb-6">
          <label className="block text-sm font-medium text-blue-200/80 mb-1">User ID</label>
          <input 
            type="text" 
            value={userId} 
            onChange={(e) => setUserId(e.target.value)}
            className="w-full bg-[#081033]/50 border border-white/10 rounded-2xl p-3.5 text-sm text-white focus:outline-none focus:border-[#FFC531]"
          />
        </div>
        <button 
          type="submit"
          className="w-full bg-[#FFC531] hover:opacity-90 text-[#0d1b54] font-bold py-3.5 rounded-2xl transition-all shadow-[0_0_15px_rgba(246,211,101,0.2)] active:scale-[0.98]"
        >
          Войти
        </button>
      </form>
    </div>
  );
}
