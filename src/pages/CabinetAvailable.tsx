import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/client';
import { CheckCircle, ArrowLeft } from 'lucide-react';
import { PromptModal } from '../components/PromptModal';
import { Petition } from '../types';
import { PetitionModal } from '../components/PetitionModal';

export default function CabinetAvailable() {
  const navigate = useNavigate();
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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FFC531]"></div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto relative pb-24">
      <div className="sticky top-0 z-20 bg-[#1a2b6d]/80 backdrop-blur-xl rounded-b-[32px] border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] p-4 flex items-center mb-6 shrink-0 w-full">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 mr-2 text-white hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-white">Доступные петиции</h1>
      </div>
      {petitions.length === 0 ? (
        <p className="text-center text-blue-200/80 py-8">Новых петиций пока нет</p>
      ) : (
        <div className="space-y-4 px-4">
          {petitions.map(p => (
            <div key={p.id} className="bg-[#1a2b6d]/60 backdrop-blur-md rounded-2xl shadow-lg border border-white/10 p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-blue-200/60 bg-white/5 px-2 py-1 rounded-md border border-white/5">{p.region || 'Без региона'}</span>
                <span className="text-xs font-bold text-[#4ade80]">{p.support_count} поддержали</span>
              </div>
              <h3 
                className="font-bold text-white mb-5 cursor-pointer hover:text-[#FFC531] transition-colors line-clamp-2"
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
                className="w-full bg-[#FFC531]/10 hover:bg-[#FFC531]/20 text-[#FFC531] py-3 rounded-xl text-sm font-bold flex justify-center items-center gap-2 transition-colors border border-[#FFC531]/20 active:scale-[0.98]"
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
