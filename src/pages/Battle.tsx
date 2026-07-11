import React, { useState, useEffect } from 'react';
import { apiCall } from '../api/client';
import { Petition } from '../types';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Swords, RefreshCw, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BattleResponse {
  left: Petition;
  right: Petition;
}

export default function Battle() {
  const navigate = useNavigate();
  const [battle, setBattle] = useState<BattleResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [choosing, setChoosing] = useState<number | null>(null);
  const [error, setError] = useState(false);

  const fetchBattle = async () => {
    try {
      setLoading(true);
      setError(false);
      const res = await apiCall<BattleResponse>('/hill/battle');
      if (!res || !res.left || !res.right) {
         setError(true);
      } else {
         setBattle(res);
      }
    } catch (e: any) {
      console.error(e);
      // Если прилетает 404 или другая ошибка, считаем, что петиции закончились
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBattle();
  }, []);

  const handleChoice = async (winnerId: number) => {
    if (!battle || choosing) return;
    setChoosing(winnerId);
    
    try {
      await apiCall('/hill/choice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          left_id: battle.left.id,
          right_id: battle.right.id,
          winner_id: winnerId
        })
      });
      // Delay slightly for animation
      setTimeout(() => {
        setChoosing(null);
        fetchBattle();
      }, 500);
    } catch (e) {
      console.error(e);
      alert('Ошибка при сохранении выбора');
      setChoosing(null);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="sticky top-0 z-20 bg-[#1a2b6d]/80 backdrop-blur-xl rounded-b-[32px] border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] p-4 flex items-center shrink-0 w-full mb-4">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 mr-2 text-white hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <div className="flex-1 text-center pr-8">
          <h1 className="text-xl font-bold text-white flex items-center justify-center gap-2">
            <Swords size={20} className="text-[#FFC531]" /> Сравнение
          </h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-24">
        <div className="text-center mb-6">
          <h2 className="text-lg font-bold text-white">Что для вас важнее?</h2>
          <p className="text-sm text-blue-200/80 mt-1">Выберите инициативу, которая кажется вам более значимой</p>
        </div>

        {loading && !battle ? (
          <div className="flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FFC531]"></div>
          </div>
        ) : error ? (
          <div className="text-center bg-[#1a2b6d]/60 backdrop-blur-md rounded-3xl p-6 border border-white/10 shadow-lg flex flex-col items-center justify-center">
            <CheckCircle2 size={48} className="text-[#4ade80] mb-4" />
            <p className="text-white font-bold text-lg mb-2">Вы сравнили все доступные петиции!</p>
            <p className="text-blue-200/60 text-sm mb-6">Возвращайтесь позже, когда появятся новые инициативы.</p>
            <button 
              onClick={() => navigate(-1)}
              className="bg-white/10 text-white border border-white/20 px-6 py-3 rounded-xl font-bold hover:bg-white/20 transition-colors active:scale-95"
            >
              Вернуться назад
            </button>
          </div>
        ) : battle ? (
          <div className="grid grid-cols-2 gap-4 relative h-[60vh] max-h-[500px]">
            <AnimatePresence mode="popLayout">
              <BattleCard 
                key={battle.left.id}
                petition={battle.left} 
                onSelect={() => handleChoice(battle.left.id)} 
                isSelected={choosing === battle.left.id}
                isSelecting={choosing !== null}
              />
              
              <div key="divider" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
                <div className="bg-[#FFC531] text-[#0d1b54] text-[10px] font-black px-3 py-1.5 rounded-full uppercase border border-white/20 shadow-xl tracking-wider">
                  ИЛИ
                </div>
              </div>

              <BattleCard 
                key={battle.right.id}
                petition={battle.right} 
                onSelect={() => handleChoice(battle.right.id)}
                isSelected={choosing === battle.right.id}
                isSelecting={choosing !== null}
              />
            </AnimatePresence>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function BattleCard({ petition, onSelect, isSelected, isSelecting }: { key?: number | string, petition: Petition, onSelect: () => void, isSelected: boolean, isSelecting: boolean }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
      onClick={() => !isSelecting && onSelect()}
      className={`
        bg-[#1a2b6d]/60 backdrop-blur-md rounded-3xl shadow-lg overflow-hidden relative cursor-pointer
        transition-all duration-200 border-2 flex flex-col h-full
        ${isSelected ? 'border-[#FFC531] shadow-[0_0_15px_rgba(246,211,101,0.3)]' : 'border-white/10 hover:border-white/30'}
        ${isSelecting && !isSelected ? 'opacity-40 scale-[0.98] grayscale' : ''}
      `}
    >
      {petition.image_url ? (
        <div className="h-24 w-full bg-[#081033]/50 relative shrink-0">
          <img src={petition.image_url} alt={petition.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1a2b6d]/80 to-transparent" />
        </div>
      ) : (
        <div className="h-4 bg-gradient-to-r from-white/5 to-white/10 shrink-0">
        </div>
      )}
      
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-white text-sm leading-tight line-clamp-3 mb-2">{petition.title}</h3>
        <p className="text-blue-200/80 text-xs line-clamp-4 mb-3 flex-1">{petition.description}</p>
        
        <div className="flex flex-col gap-1.5 mt-auto">
          <span className="text-[10px] text-blue-200/60 bg-white/5 px-2 py-1.5 rounded-lg text-center line-clamp-1 border border-white/5">{petition.region}</span>
          <span className="text-[10px] font-bold text-[#FFC531] bg-[#FFC531]/10 px-2 py-1.5 rounded-lg text-center border border-[#FFC531]/20">
            {petition.support_count} голосов
          </span>
        </div>
      </div>

      {isSelected && (
        <div className="absolute top-3 right-3 bg-[#FFC531] text-[#0d1b54] rounded-full p-0.5 shadow-lg">
          <CheckCircle2 size={16} />
        </div>
      )}
      
      {isSelecting && isSelected && (
        <div className="absolute inset-0 bg-[#081033]/50 flex items-center justify-center backdrop-blur-[2px]">
          <Loader2 size={24} className="text-[#FFC531] animate-spin" />
        </div>
      )}
    </motion.div>
  );
}
