import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/client';
import { MessageSquare, CheckCircle, ListTodo, CheckSquare, ArrowLeft } from 'lucide-react';
import { PromptModal } from '../components/PromptModal';
import clsx from 'clsx';
import { Petition } from '../types';
import { PetitionModal } from '../components/PetitionModal';

export default function CabinetInProgress() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'in_progress' | 'completed'>('in_progress');
  const [petitions, setPetitions] = useState<Petition[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPetition, setSelectedPetition] = useState<Petition | null>(null);
  
  const [promptState, setPromptState] = useState<{id: number, type: 'progress' | 'complete'} | null>(null);

  useEffect(() => {
    fetchPetitions();
  }, [activeTab]);

  const fetchPetitions = async () => {
    setLoading(true);
    try {
      const statusParam = activeTab === 'in_progress' ? 'my_in_progress' : 'my_completed';
      const res = await apiCall<{items: Petition[]}>(`/cabinet/petitions?status=${statusParam}&limit=20`);
      setPetitions(res.items || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (text: string, imageUrl?: string | null) => {
    if (!promptState) return;
    const { id, type } = promptState;
    setPromptState(null);

    try {
      if (type === 'progress') {
        await apiCall(`/cabinet/petitions/${id}/progress`, { 
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ comment: text })
        });
      } else if (type === 'complete') {
        await apiCall(`/cabinet/petitions/${id}/complete`, { 
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ result: text, result_image_url: imageUrl || undefined })
        });
        setPetitions(prev => prev.filter(p => p.id !== id));
      }
    } catch (e) {
      console.error('Ошибка:', e);
    }
  };

  return (
    <div className="flex flex-col h-full pb-24">
      <div className="sticky top-0 z-20 bg-[#1a2b6d]/80 backdrop-blur-xl rounded-b-[32px] border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] px-4 pt-4 pb-0 mb-6 w-full">
        <div className="flex items-center mb-2">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 mr-2 text-white hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold text-white">Задачи</h1>
        </div>
        <div className="flex">
          <button
            className={clsx(
              'flex-1 py-3 text-sm font-bold border-b-2 transition-colors flex justify-center items-center gap-2',
              activeTab === 'in_progress' ? 'border-[#FFC531] text-[#FFC531]' : 'border-transparent text-blue-200/60 hover:text-white'
            )}
            onClick={() => setActiveTab('in_progress')}
          >
            <ListTodo size={16} />
            В работе
          </button>
          <button
            className={clsx(
              'flex-1 py-3 text-sm font-bold border-b-2 transition-colors flex justify-center items-center gap-2',
              activeTab === 'completed' ? 'border-[#FFC531] text-[#FFC531]' : 'border-transparent text-blue-200/60 hover:text-white'
            )}
            onClick={() => setActiveTab('completed')}
          >
            <CheckSquare size={16} />
            Решенные
          </button>
        </div>
      </div>
      
      <div className="p-4 flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex h-32 w-full items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FFC531]"></div>
          </div>
        ) : petitions.length === 0 ? (
          <p className="text-center text-blue-200/80 py-8">
            {activeTab === 'in_progress' ? 'Нет петиций в работе' : 'Нет решенных петиций'}
          </p>
        ) : (
          <div className="space-y-4">
            {petitions.map(p => (
              <div key={p.id} className="bg-[#1a2b6d]/60 backdrop-blur-md rounded-2xl shadow-lg border border-white/10 p-5">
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
                {activeTab === 'in_progress' && (
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setPromptState({ id: p.id, type: 'progress' })}
                      className="flex-1 bg-white/10 hover:bg-white/20 text-white py-2.5 rounded-xl text-sm font-bold flex justify-center items-center gap-2 transition-colors border border-white/10 active:scale-[0.98]"
                    >
                      <MessageSquare size={16} /> Обновить
                    </button>
                    <button 
                      onClick={() => setPromptState({ id: p.id, type: 'complete' })}
                      className="flex-1 bg-[#4ade80]/10 hover:bg-[#4ade80]/20 text-[#4ade80] py-2.5 rounded-xl text-sm font-bold flex justify-center items-center gap-2 transition-colors border border-[#4ade80]/20 active:scale-[0.98]"
                    >
                      <CheckCircle size={16} /> Завершить
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <PromptModal
        isOpen={promptState !== null}
        title={promptState?.type === 'progress' ? 'Обновление статуса' : 'Завершить петицию'}
        placeholder={promptState?.type === 'progress' ? 'Что сделано?' : 'Результат решения...'}
        allowImage={promptState?.type === 'complete'}
        onConfirm={handleConfirm}
        onCancel={() => setPromptState(null)}
      />

      <PetitionModal
        petition={selectedPetition}
        isOpen={selectedPetition !== null}
        onClose={() => setSelectedPetition(null)}
      />
    </div>
  );
}
