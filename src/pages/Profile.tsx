import React from "react";
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiCall } from '../api/client';
import { Petition } from '../types';
import { LogOut, FileText, CheckCircle, MessageCircle, User as UserIcon } from 'lucide-react';
import clsx from 'clsx';
import { SCOPE_LABELS, STATUS_LABELS } from '../utils/format';
import { CONFIG } from '../config';
import { PetitionModal } from '../components/PetitionModal';

interface MyQuestion {
  id: number;
  candidate_id: number;
  text: string;
  status: string;
  created_at: string;
  answer_text?: string | null;
  answer_voice_url?: string | null;
  answer_video_url?: string | null;
}

export default function Profile() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'supported' | 'my' | 'questions'>('supported');
  const [petitions, setPetitions] = useState<Petition[]>([]);
  const [questions, setQuestions] = useState<MyQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPetition, setSelectedPetition] = useState<Petition | null>(null);

  const isRegularUser = user?.role !== 'Координатор РО' && user?.role !== 'Сотрудник ЦА' && user?.role !== 'Кандидат';

  useEffect(() => {
    if (!isRegularUser) return;
    async function fetchData() {
      setLoading(true);
      try {
        if (activeTab === 'questions') {
          const res = await apiCall<{ items: MyQuestion[] }>('/candidates/questions/my?limit=20');
          setQuestions(res.items || []);
        } else {
          const endpoint = activeTab === 'my' ? '/petitions/my' : '/petitions/supported';
          const res = await apiCall<{ items: Petition[] }>(`${endpoint}?limit=20`);
          setPetitions(res.items || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [activeTab, isRegularUser]);

  const handleResetDebug = () => {
    localStorage.removeItem('debug_selected');
    localStorage.removeItem('debug_source');
    localStorage.removeItem('debug_user_id');
    window.location.reload();
  };

  if (!user) return null;

  return (
    <div className="min-h-full pb-8 relative">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-[#1a2b6d]/80 backdrop-blur-xl rounded-b-[32px] border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] p-6 mb-6 relative w-full">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[#081033]/50 rounded-full flex-shrink-0 flex items-center justify-center border-2 border-[#FFC531]/30">
              <UserIcon className="w-8 h-8 text-[#FFC531]" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-white">
                {user.name} {user.surname}
              </h1>
              <p className="text-sm text-blue-200/80 mt-1">Баллы: <span className="font-bold text-[#FFC531]">{user.balance}</span></p>
              <div className="text-xs text-blue-200/60 mt-1">
                {user.role}
              </div>
            </div>
          </div>
          {CONFIG.debug && (
            <button 
              onClick={handleResetDebug}
              className="p-3 text-red-400 bg-red-400/10 rounded-full hover:bg-red-400/20 transition-colors shrink-0 border border-red-400/20"
              title="Сбросить пользователя (Debug)"
            >
              <LogOut size={20} />
            </button>
          )}
        </div>

      {isRegularUser && (
          <div className="flex relative z-10 pt-2 border-t border-white/10">
            <button
              className={clsx(
                'flex-1 py-4 text-xs font-bold transition-colors flex justify-center items-center gap-2 border-b-2',
                activeTab === 'supported' ? 'border-[#FFC531] text-[#FFC531]' : 'border-transparent text-blue-200/60 hover:text-white'
              )}
              onClick={() => setActiveTab('supported')}
            >
              <CheckCircle size={16} />
              Поддержанные
            </button>
            <button
              className={clsx(
                'flex-1 py-4 text-xs font-bold transition-colors flex justify-center items-center gap-2 border-b-2',
                activeTab === 'my' ? 'border-[#FFC531] text-[#FFC531]' : 'border-transparent text-blue-200/60 hover:text-white'
              )}
              onClick={() => setActiveTab('my')}
            >
              <FileText size={16} />
              Мои петиции
            </button>
            <button
              className={clsx(
                'flex-1 py-4 text-xs font-bold transition-colors flex justify-center items-center gap-2 border-b-2',
                activeTab === 'questions' ? 'border-[#FFC531] text-[#FFC531]' : 'border-transparent text-blue-200/60 hover:text-white'
              )}
              onClick={() => setActiveTab('questions')}
            >
              <MessageCircle size={16} />
              Вопросы
            </button>
          </div>
      )}
      </div>

      {isRegularUser && (
        <>
          {/* List */}
          <div className="p-4 space-y-4 max-w-md mx-auto relative z-0">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FFC531]"></div>
              </div>
            ) : activeTab === 'questions' ? (
              questions.length > 0 ? (
                questions.map(q => <QuestionCard key={q.id} q={q} />)
              ) : (
                <p className="text-center text-blue-200/60 py-8">У вас пока нет вопросов к кандидатам</p>
              )
            ) : petitions.length > 0 ? (
              petitions.map(p => (
                <div key={p.id} className="bg-[#1a2b6d]/60 backdrop-blur-md rounded-3xl p-5 shadow-lg border border-white/10">
                  <div className="flex items-center justify-between mb-3">
                    <span className="uppercase text-[10px] font-bold text-[#0d1b54] bg-[#FFC531] px-3 py-1 rounded-full">
                      {SCOPE_LABELS[p.scope] || p.scope}
                    </span>
                    <span className="text-xs text-blue-200/60 font-medium">{STATUS_LABELS[p.status] || p.status}</span>
                  </div>
                  <h3 
                    className="font-bold text-white mb-2 cursor-pointer hover:text-[#FFC531] transition-colors text-lg"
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
                  <p className="text-sm text-blue-200/80 line-clamp-2 mb-4">{p.description}</p>
                  <div className="text-xs text-blue-200/60 font-medium">
                    Поддержали: <span className="text-white">{p.support_count}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-blue-200/60 py-8">
                {activeTab === 'supported' ? 'Вы еще не поддержали ни одну петицию' : 'У вас пока нет созданных петиций'}
              </p>
            )}
          </div>
        </>
      )}



      <PetitionModal
        petition={selectedPetition}
        isOpen={selectedPetition !== null}
        onClose={() => setSelectedPetition(null)}
      />
    </div>
  );
}

function QuestionCard({ q }: { key?: number | string, q: MyQuestion }) {
  const [candidateName, setCandidateName] = useState<string>('Загрузка...');

  useEffect(() => {
    apiCall<{ fio: string }>(`/candidates/${q.candidate_id}`)
      .then(res => setCandidateName(res.fio))
      .catch(() => setCandidateName(`Кандидат #${q.candidate_id}`));
  }, [q.candidate_id]);

  return (
    <div className="bg-[#1a2b6d]/60 backdrop-blur-md rounded-3xl p-5 shadow-lg border border-white/10">
      <div className="flex items-center justify-between mb-3">
        <span className={clsx(
          "text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider",
          q.status === 'answered' ? 'bg-[#4ade80]/20 text-[#4ade80] border border-[#4ade80]/30' : 'bg-white/10 text-blue-200 border border-white/10'
        )}>
          {q.status === 'answered' ? 'Есть ответ' : 'В ожидании'}
        </span>
        <span className="text-[10px] text-blue-200/60 font-medium">{new Date(q.created_at).toLocaleDateString()}</span>
      </div>
      <p className="text-xs text-[#FFC531] font-medium mb-1 line-clamp-1">Кому: {candidateName}</p>
      <p className="text-sm text-white font-medium mb-4">{q.text}</p>
      
      {q.status === 'answered' && (
        <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
          <p className="text-[10px] font-bold text-blue-200/60 uppercase tracking-wider mb-2">Ответ кандидата:</p>
          {q.answer_text && (
            <p className="text-sm text-blue-100 bg-[#081033]/50 p-4 rounded-2xl border border-white/5 whitespace-pre-wrap leading-relaxed">{q.answer_text}</p>
          )}
          {q.answer_voice_url && (
            <audio controls className="w-full h-10 mt-3 opacity-90">
              <source src={q.answer_voice_url} type="audio/mpeg" />
            </audio>
          )}
          {q.answer_video_url && (
            <div className="relative mt-3 rounded-2xl overflow-hidden bg-[#081033]/80 aspect-video flex items-center justify-center border border-white/5 shadow-inner">
              <video controls className="w-full h-full object-cover">
                <source src={q.answer_video_url} type="video/mp4" />
              </video>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
