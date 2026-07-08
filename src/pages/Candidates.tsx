import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/client';
import { Candidate } from '../types';
import { ChevronRight, MapPin, Plus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Candidates() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const isCoordinator = user?.role === 'Координатор РО' || user?.role === 'Сотрудник ЦА';

  useEffect(() => {
    async function fetchCandidates() {
      try {
        const res = await apiCall<{ items: Candidate[] }>('/candidates?limit=50');
        setCandidates(res.items || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchCandidates();
  }, []);

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-md mx-auto relative pb-24">
      <div className="flex items-center justify-between mb-6 mt-2">
        <h1 className="text-2xl font-bold text-gray-900">Кандидаты</h1>
        {isCoordinator && (
          <button 
            onClick={() => navigate('/candidates/create')}
            className="flex items-center justify-center w-10 h-10 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-colors"
          >
            <Plus size={24} />
          </button>
        )}
      </div>
      <div className="space-y-4">
        {candidates.map(candidate => (
          <div 
            key={candidate.id} 
            onClick={() => navigate(`/candidates/${candidate.id}`)}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center cursor-pointer hover:bg-gray-50 transition-colors"
          >
            <div className="w-14 h-14 bg-gray-200 rounded-full flex-shrink-0 overflow-hidden mr-4 border border-gray-100 shadow-sm">
              {candidate.photo_url ? (
                <img src={candidate.photo_url} alt={candidate.fio} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-blue-100 text-blue-500 flex items-center justify-center font-bold text-lg">
                  {candidate.fio.charAt(0)}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-bold text-gray-900 truncate">{candidate.fio}</h3>
              <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                <MapPin size={12} />
                <span className="truncate">{candidate.region}</span>
              </div>
              <div className="text-xs text-gray-400 mt-1">
                В работе: {candidate.petitions_in_progress} | Решено: {candidate.petitions_completed}
              </div>
            </div>
            <ChevronRight className="text-gray-300 ml-2" />
          </div>
        ))}
        {candidates.length === 0 && (
          <p className="text-center text-gray-500 py-8">Кандидатов пока нет</p>
        )}
      </div>
    </div>
  );
}
