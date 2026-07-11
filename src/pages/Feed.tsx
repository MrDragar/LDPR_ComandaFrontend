import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/client';
import { Petition } from '../types';
import { SwipeCard, SwipeCardHandle } from '../components/SwipeCard';
import { ThumbsUp, X, Inbox, ArrowLeft } from 'lucide-react';
import { PetitionModal } from '../components/PetitionModal';

export default function Feed() {
  const navigate = useNavigate();
  const [petitions, setPetitions] = useState<Petition[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPetition, setSelectedPetition] = useState<Petition | null>(null);
  
  const topCardRef = useRef<SwipeCardHandle>(null);

  const fetchFeed = async () => {
    try {
      setLoading(true);
      const data = await apiCall<Petition[]>('/petitions/feed?limit=20');
      if (Array.isArray(data)) {
        setPetitions(data);
      }
    } catch (e) {
      console.error('Failed to fetch feed', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  const handleSwipe = async (direction: 'left' | 'right', id: number) => {
    // Optimistically remove from list
    setPetitions((prev) => prev.filter((p) => p.id !== id));
    try {
      if (direction === 'right') {
        await apiCall(`/petitions/${id}/support`, { method: 'POST' });
      } else {
        await apiCall(`/petitions/${id}/skip`, { method: 'POST' });
      }
    } catch (e) {
      console.error('Action failed', e);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FFC531]"></div>
      </div>
    );
  }

  if (petitions.length === 0) {
    return (
      <div className="flex flex-col h-full w-full items-center justify-center p-6 text-center text-white">
        <Inbox className="w-16 h-16 text-white/30 mb-4" />
        <h2 className="text-xl font-bold mb-2">Новых петиций пока нет</h2>
        <p className="text-sm text-blue-200/80">Возвращайтесь позже, чтобы поддержать новые инициативы.</p>
        <button 
          onClick={fetchFeed}
          className="mt-6 px-6 py-2.5 bg-white/10 border border-white/20 text-white rounded-xl font-bold hover:bg-white/20 transition-all active:scale-95"
        >
          Обновить
        </button>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col relative overflow-y-auto overflow-x-hidden">
      <div className="bg-[#1a2b6d]/80 backdrop-blur-xl rounded-b-[32px] border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] px-4 pt-4 pb-4 mb-2 flex items-center w-full shrink-0 relative z-20">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 mr-2 text-white hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Лента петиций</h1>
        </div>
      </div>
      
      <div className="text-center shrink-0 mb-4 z-10 relative px-6 w-full max-w-[416px] mx-auto">
        <p className="text-[17px] text-blue-200/80 font-medium pb-4 border-b border-white/10">Свайпай или используй кнопки ниже</p>
      </div>
      
      <div className="grid grid-cols-1 grid-rows-1 w-[calc(100%-2rem)] max-w-[416px] mx-auto mb-4 items-start flex-1">
        {/* Render bottom up so the first element is on top */}
        {[...petitions].reverse().map((petition, index) => {
          const isTop = index === petitions.length - 1;
          return (
            <div key={petition.id} style={{ gridArea: '1 / 1', zIndex: index, pointerEvents: isTop ? 'auto' : 'none' }} className="w-full h-full">
              <SwipeCard
                ref={isTop ? topCardRef : undefined}
                petition={petition}
                onSwipe={handleSwipe}
                onTitleClick={setSelectedPetition}
              />
            </div>
          );
        })}
      </div>

      <div className="flex justify-center gap-12 pb-6 shrink-0 relative z-10">
        <div className="flex flex-col items-center gap-2">
          <button 
            onClick={() => {
              if (petitions.length > 0) {
                topCardRef.current?.swipeLeft();
              }
            }}
            className="w-16 h-16 bg-[#1a2b6d]/60 backdrop-blur-md rounded-full shadow-lg flex items-center justify-center text-[#ff6b6b] border border-white/10 active:scale-95 transition-all hover:bg-[#1a2b6d]/80"
          >
            <X size={32} />
          </button>
          <span className="text-[10px] font-bold text-blue-200/60 uppercase tracking-widest">Пропустить</span>
        </div>
        
        <div className="flex flex-col items-center gap-2">
          <button 
            onClick={() => {
              if (petitions.length > 0) {
                topCardRef.current?.swipeRight();
              }
            }}
            className="w-16 h-16 bg-[#1a2b6d]/60 backdrop-blur-md rounded-full shadow-lg flex items-center justify-center text-[#4ade80] border border-white/10 active:scale-95 transition-all hover:bg-[#1a2b6d]/80"
          >
            <ThumbsUp size={32} />
          </button>
          <span className="text-[10px] font-bold text-blue-200/60 uppercase tracking-widest">Поддержать</span>
        </div>
      </div>

      <PetitionModal
        petition={selectedPetition}
        isOpen={selectedPetition !== null}
        onClose={() => setSelectedPetition(null)}
      />
    </div>
  );
}
