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
    <div className="fixed inset-0 bg-gray-50 z-[200] flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-sm">
        <h2 className="text-xl font-bold mb-4">Debug Mode</h2>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
          <select 
            value={source} 
            onChange={(e) => setSource(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm"
          >
            <option value="tg">Telegram (tg)</option>
            <option value="vk">ВКонтакте (vk)</option>
            <option value="max">Max (max)</option>
          </select>
        </div>
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">User ID</label>
          <input 
            type="text" 
            value={userId} 
            onChange={(e) => setUserId(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm"
          />
        </div>
        <button 
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors"
        >
          Войти
        </button>
      </form>
    </div>
  );
}
