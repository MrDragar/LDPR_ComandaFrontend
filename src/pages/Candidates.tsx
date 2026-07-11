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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FFC531]"></div>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col relative pb-24">
      <div className="sticky top-0 z-20 bg-[#1a2b6d]/80 backdrop-blur-xl rounded-b-[32px] border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] px-4 pt-4 pb-4 mb-6 flex items-center justify-between w-full shrink-0">
        <h1 className="text-xl font-bold text-white tracking-tight">Кандидаты</h1>
        {isCoordinator && (
          <button 
            onClick={() => navigate('/candidates/create')}
            className="flex items-center justify-center w-10 h-10 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors border border-white/20 -mr-2"
          >
            <Plus size={24} />
          </button>
        )}
      </div>
      <div className="space-y-4 w-[calc(100%-2rem)] max-w-[416px] mx-auto pb-4">
        {candidates.map(candidate => (
          <div 
            key={candidate.id} 
            onClick={() => navigate(`/candidates/${candidate.id}`)}
            className="bg-[#1a2b6d]/60 backdrop-blur-md rounded-[28px] p-4 flex items-center cursor-pointer hover:bg-[#1a2b6d]/80 transition-colors shadow-lg border border-white/10"
          >
            <div className="w-14 h-14 bg-[#081033]/50 rounded-full flex-shrink-0 overflow-hidden mr-4 border border-white/10 shadow-inner">
              {candidate.photo_url ? (
                <img src={candidate.photo_url} alt={candidate.fio} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full text-[#FFC531] flex items-center justify-center font-bold text-xl">
                  {candidate.fio.charAt(0)}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-bold text-white truncate">{candidate.fio}</h3>
              <div className="flex items-center gap-1 text-sm text-blue-200/80 mt-1">
                <MapPin size={12} className="-ml-0.5" />
                <span className="truncate">{candidate.region}</span>
              </div>
              <div className="text-xs text-blue-200/60 mt-2 font-medium flex items-center">
                В работе: <span className="text-[#FFC531] ml-1">{candidate.petitions_in_progress}</span> <span className="mx-2 opacity-30">|</span> Решено: <span className="text-[#4ade80] ml-1">{candidate.petitions_completed}</span>
              </div>
            </div>
            <ChevronRight className="text-white/30 ml-2" />
          </div>
        ))}
        {candidates.length === 0 && (
          <p className="text-center text-blue-200/60 py-8">Кандидатов пока нет</p>
        )}
      </div>
    </div>
  );
}
