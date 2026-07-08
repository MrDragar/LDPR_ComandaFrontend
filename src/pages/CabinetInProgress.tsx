import { useState, useEffect } from 'react';
import { apiCall } from '../api/client';
import { MessageSquare, CheckCircle, ListTodo, CheckSquare } from 'lucide-react';
import { PromptModal } from '../components/PromptModal';
import clsx from 'clsx';
import { Petition } from '../types';
import { PetitionModal } from '../components/PetitionModal';

export default function CabinetInProgress() {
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
    <div className="flex flex-col h-full bg-gray-50 pb-24">
      <div className="bg-white px-4 pt-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Задачи</h1>
        <div className="flex border-b border-gray-200">
          <button
            className={clsx(
              'flex-1 py-3 text-sm font-medium border-b-2 transition-colors flex justify-center items-center gap-2',
              activeTab === 'in_progress' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
            )}
            onClick={() => setActiveTab('in_progress')}
          >
            <ListTodo size={16} />
            В работе
          </button>
          <button
            className={clsx(
              'flex-1 py-3 text-sm font-medium border-b-2 transition-colors flex justify-center items-center gap-2',
              activeTab === 'completed' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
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
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : petitions.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            {activeTab === 'in_progress' ? 'Нет петиций в работе' : 'Нет решенных петиций'}
          </p>
        ) : (
          <div className="space-y-4">
            {petitions.map(p => (
              <div key={p.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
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
                {activeTab === 'in_progress' && (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setPromptState({ id: p.id, type: 'progress' })}
                      className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-700 py-2 rounded-lg text-sm font-medium flex justify-center items-center gap-1 transition-colors"
                    >
                      <MessageSquare size={16} /> Обновить
                    </button>
                    <button 
                      onClick={() => setPromptState({ id: p.id, type: 'complete' })}
                      className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 py-2 rounded-lg text-sm font-medium flex justify-center items-center gap-1 transition-colors"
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
