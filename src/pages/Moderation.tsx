import { useState, useEffect } from 'react';
import { apiCall } from '../api/client';
import { Petition } from '../types';
import { Check, X } from 'lucide-react';
import { SCOPE_LABELS } from '../utils/format';
import { PromptModal } from '../components/PromptModal';
import { PetitionModal } from '../components/PetitionModal';

export default function Moderation() {
  const [petitions, setPetitions] = useState<Petition[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeRejectId, setActiveRejectId] = useState<number | null>(null);
  const [selectedPetition, setSelectedPetition] = useState<Petition | null>(null);

  useEffect(() => {
    fetchPetitions();
  }, []);

  const fetchPetitions = async () => {
    try {
      const res = await apiCall<{items: Petition[]}>('/petitions?status=moderation&limit=20');
      setPetitions(res.items || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      await apiCall(`/admin/petitions/${id}/approve`, { method: 'POST' });
      setPetitions(prev => prev.filter(p => p.id !== id));
    } catch (e) {
      console.error('Ошибка при одобрении', e);
    }
  };

  const handleReject = async (reason: string) => {
    if (!activeRejectId) return;
    const id = activeRejectId;
    setActiveRejectId(null);
    try {
      await apiCall(`/admin/petitions/${id}/reject`, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });
      setPetitions(prev => prev.filter(p => p.id !== id));
    } catch (e) {
      console.error('Ошибка при отклонении', e);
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
      <h1 className="text-2xl font-bold text-gray-900 mb-6 mt-2">Модерация петиций</h1>
      {petitions.length === 0 ? (
        <p className="text-center text-gray-500 py-8">Нет петиций для модерации</p>
      ) : (
        <div className="space-y-4">
          {petitions.map(p => (
            <div key={p.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="uppercase text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                  {SCOPE_LABELS[p.scope] || p.scope}
                </span>
                <span className="text-xs text-gray-500">{p.region || 'Без региона'}</span>
              </div>
              <h3 
                className="font-bold text-gray-900 mb-2 cursor-pointer hover:text-blue-600 transition-colors"
                onClick={() => setSelectedPetition(p)}
              >
                {p.title}
              </h3>
              <p className="text-sm text-gray-600 mb-4 line-clamp-3">{p.description}</p>
              {p.image_url && (
                <img src={p.image_url} alt="" className="w-full h-32 object-cover rounded-lg mb-4" />
              )}
              <div className="flex gap-2">
                <button 
                  onClick={() => handleApprove(p.id)}
                  className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 py-2 rounded-lg text-sm font-medium flex justify-center items-center gap-1 transition-colors"
                >
                  <Check size={16} /> Одобрить
                </button>
                <button 
                  onClick={() => setActiveRejectId(p.id)}
                  className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 py-2 rounded-lg text-sm font-medium flex justify-center items-center gap-1 transition-colors"
                >
                  <X size={16} /> Отклонить
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <PromptModal
        isOpen={activeRejectId !== null}
        title="Отклонить петицию"
        placeholder="Причина отклонения..."
        onConfirm={handleReject}
        onCancel={() => setActiveRejectId(null)}
      />

      <PetitionModal
        petition={selectedPetition}
        isOpen={selectedPetition !== null}
        onClose={() => setSelectedPetition(null)}
      />
    </div>
  );
}
