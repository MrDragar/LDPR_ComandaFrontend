import { useState, useEffect } from 'react';
import { apiCall } from '../api/client';
import { Petition } from '../types';
import { SwipeCard } from '../components/SwipeCard';
import { CheckCircle, XCircle, Inbox } from 'lucide-react';
import { PetitionModal } from '../components/PetitionModal';

export default function Feed() {
  const [petitions, setPetitions] = useState<Petition[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPetition, setSelectedPetition] = useState<Petition | null>(null);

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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (petitions.length === 0) {
    return (
      <div className="flex flex-col h-full w-full items-center justify-center p-6 text-center text-gray-500">
        <Inbox className="w-16 h-16 text-gray-300 mb-4" />
        <h2 className="text-xl font-semibold text-gray-700 mb-2">Новых петиций пока нет</h2>
        <p className="text-sm">Возвращайтесь позже, чтобы поддержать новые инициативы.</p>
        <button 
          onClick={fetchFeed}
          className="mt-6 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-medium"
        >
          Обновить
        </button>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col p-4 relative overflow-hidden">
      <div className="text-center mb-4 pt-2">
        <h1 className="text-xl font-bold text-gray-900">Лента петиций</h1>
        <p className="text-xs text-gray-500">Свайпай вправо, чтобы поддержать</p>
      </div>
      
      <div className="relative flex-1 w-full max-w-sm mx-auto">
        {/* Render bottom up so the first element is on top */}
        {[...petitions].reverse().map((petition, index) => (
          <SwipeCard
            key={petition.id}
            petition={petition}
            onSwipe={handleSwipe}
            onTitleClick={setSelectedPetition}
            style={{ zIndex: index }}
          />
        ))}
      </div>

      <div className="flex justify-center gap-6 mt-6 pb-4">
        <button 
          onClick={() => {
            if(petitions.length > 0) handleSwipe('left', petitions[0].id);
          }}
          className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center text-red-500 active:scale-95 transition-transform"
        >
          <XCircle size={32} />
        </button>
        <button 
          onClick={() => {
            if(petitions.length > 0) handleSwipe('right', petitions[0].id);
          }}
          className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center text-green-500 active:scale-95 transition-transform"
        >
          <CheckCircle size={32} />
        </button>
      </div>

      <PetitionModal
        petition={selectedPetition}
        isOpen={selectedPetition !== null}
        onClose={() => setSelectedPetition(null)}
      />
    </div>
  );
}
