import { useState, useEffect } from 'react';
import { apiCall } from '../api/client';
import { CheckCircle } from 'lucide-react';
import { PromptModal } from '../components/PromptModal';
import { Petition } from '../types';
import { PetitionModal } from '../components/PetitionModal';

export default function CabinetAvailable() {
  const [petitions, setPetitions] = useState<Petition[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePromptId, setActivePromptId] = useState<number | null>(null);
  const [selectedPetition, setSelectedPetition] = useState<Petition | null>(null);

  useEffect(() => {
    fetchPetitions();
  }, []);

  const fetchPetitions = async () => {
    try {
      const res = await apiCall<{items: Petition[]}>('/cabinet/petitions?status=available&limit=20');
      setPetitions(res.items || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleTake = async (comment: string) => {
    if (!activePromptId) return;
    const id = activePromptId;
    setActivePromptId(null);
    try {
      await apiCall(`/cabinet/petitions/${id}/take`, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initial_comment: comment })
      });
      setPetitions(prev => prev.filter(p => p.id !== id));
    } catch (e) {
      console.error('Ошибка при взятии в работу', e);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-md mx-auto relative pb-24">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 mt-2">Доступные петиции</h1>
      {petitions.length === 0 ? (
        <p className="text-center text-gray-500 py-8">Новых петиций пока нет</p>
      ) : (
        <div className="space-y-4">
          {petitions.map(p => (
            <div key={p.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">{p.region || 'Без региона'}</span>
                <span className="text-xs font-bold text-blue-600">{p.support_count} поддержали</span>
              </div>
              <h3 
                className="font-bold text-gray-900 mb-4 cursor-pointer hover:text-blue-600 transition-colors"
                onClick={async () => {
                  try {
                    const fullPetition = await apiCall<Petition>(`/petitions/${p.id}`);
                    setSelectedPetition(fullPetition);
                  } catch (e) {
                    console.error("Failed to load full petition details:", e);
                    setSelectedPetition(p);
                  }
                }}
              >
                {p.title}
              </h3>
              <button 
                onClick={() => setActivePromptId(p.id)}
                className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 py-2.5 rounded-lg text-sm font-bold flex justify-center items-center gap-2 transition-colors"
              >
                <CheckCircle size={18} /> Взять в работу
              </button>
            </div>
          ))}
        </div>
      )}
      
      <PromptModal
        isOpen={activePromptId !== null}
        title="Принять в работу"
        placeholder="Комментарий к принятию..."
        onConfirm={handleTake}
        onCancel={() => setActivePromptId(null)}
      />

      <PetitionModal 
        petition={selectedPetition}
        isOpen={selectedPetition !== null}
        onClose={() => setSelectedPetition(null)}
      />
    </div>
  );
}
