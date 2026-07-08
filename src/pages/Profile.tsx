import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiCall } from '../api/client';
import { Petition } from '../types';
import { User as UserIcon, LogOut, FileText, CheckCircle } from 'lucide-react';
import clsx from 'clsx';
import { SCOPE_LABELS, STATUS_LABELS } from '../utils/format';
import { CONFIG } from '../config';
import { PetitionModal } from '../components/PetitionModal';

export default function Profile() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'my' | 'supported'>('supported');
  const [petitions, setPetitions] = useState<Petition[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPetition, setSelectedPetition] = useState<Petition | null>(null);

  useEffect(() => {
    async function fetchPetitions() {
      setLoading(true);
      try {
        const endpoint = activeTab === 'my' ? '/petitions/my' : '/petitions/supported';
        const res = await apiCall<{ items: Petition[] }>(`${endpoint}?limit=20`);
        setPetitions(res.items || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchPetitions();
  }, [activeTab]);

  const handleResetDebug = () => {
    localStorage.removeItem('debug_selected');
    localStorage.removeItem('debug_source');
    localStorage.removeItem('debug_user_id');
    window.location.reload();
  };

  if (!user) return null;

  return (
    <div className="min-h-full bg-gray-50 pb-8 relative">
      {/* Header */}
      <div className="bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
              <UserIcon size={32} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {user.name} {user.surname}
              </h1>
              <p className="text-sm text-gray-500 mt-1">Баллы: <span className="font-bold text-blue-600">{user.balance}</span></p>
              <p className="text-xs text-gray-400 mt-1">{user.role}</p>
            </div>
          </div>
          {CONFIG.debug && (
            <button 
              onClick={handleResetDebug}
              className="p-2 text-red-500 bg-red-50 rounded-full hover:bg-red-100 transition-colors"
              title="Сбросить пользователя (Debug)"
            >
              <LogOut size={20} />
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white mt-2 border-b border-gray-200">
        <button
          className={clsx(
            'flex-1 py-4 text-sm font-medium border-b-2 transition-colors flex justify-center items-center gap-2',
            activeTab === 'supported' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
          )}
          onClick={() => setActiveTab('supported')}
        >
          <CheckCircle size={16} />
          Поддержанные
        </button>
        <button
          className={clsx(
            'flex-1 py-4 text-sm font-medium border-b-2 transition-colors flex justify-center items-center gap-2',
            activeTab === 'my' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
          )}
          onClick={() => setActiveTab('my')}
        >
          <FileText size={16} />
          Мои петиции
        </button>
      </div>

      {/* List */}
      <div className="p-4 space-y-4 max-w-md mx-auto">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        ) : petitions.length > 0 ? (
          petitions.map(p => (
            <div key={p.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className="uppercase text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                  {SCOPE_LABELS[p.scope] || p.scope}
                </span>
                <span className="text-xs text-gray-500 font-medium">{STATUS_LABELS[p.status] || p.status}</span>
              </div>
              <h3 
                className="font-bold text-gray-900 mb-1 cursor-pointer hover:text-blue-600 transition-colors"
                onClick={() => setSelectedPetition(p)}
              >
                {p.title}
              </h3>
              <p className="text-sm text-gray-600 line-clamp-2 mb-3">{p.description}</p>
              <div className="text-xs text-gray-400">
                Поддержали: {p.support_count}
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500 py-8">
            {activeTab === 'supported' ? 'Вы еще не поддержали ни одну петицию' : 'У вас пока нет созданных петиций'}
          </p>
        )}
      </div>

      <PetitionModal
        petition={selectedPetition}
        isOpen={selectedPetition !== null}
        onClose={() => setSelectedPetition(null)}
      />
    </div>
  );
}
