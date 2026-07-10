import React from "react";
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiCall } from '../api/client';
import { Petition } from '../types';
import { LogOut, FileText, CheckCircle, MessageCircle } from 'lucide-react';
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
    <div className="min-h-full bg-gray-50 pb-8 relative">
      {/* Header */}
      <div className="bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-2">
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {user.name} {user.surname} {user.patronymic}
              </h1>
              <p className="text-sm text-gray-500 mt-1">Баллы: <span className="font-bold text-blue-600">{user.balance}</span></p>
              <div className="inline-block mt-2 px-2 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded">
                {user.role}
              </div>
            </div>
            
            <div className="mt-2 space-y-1 text-sm text-gray-600">
              {user.phone_number && <p><span className="font-medium">Телефон:</span> {user.phone_number}</p>}
              {user.email && <p><span className="font-medium">Email:</span> {user.email}</p>}
              {user.region && <p><span className="font-medium">Регион:</span> {user.region}</p>}
              {user.city && <p><span className="font-medium">Город:</span> {user.city}</p>}
            </div>
          </div>
          {CONFIG.debug && (
            <button 
              onClick={handleResetDebug}
              className="p-2 text-red-500 bg-red-50 rounded-full hover:bg-red-100 transition-colors shrink-0 ml-4"
              title="Сбросить пользователя (Debug)"
            >
              <LogOut size={20} />
            </button>
          )}
        </div>
      </div>

      {isRegularUser && (
        <>
          {/* Tabs */}
          <div className="flex bg-white mt-2 border-b border-gray-200">
            <button
              className={clsx(
                'flex-1 py-4 text-[11px] font-medium border-b-2 transition-colors flex justify-center items-center gap-1.5',
                activeTab === 'supported' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
              )}
              onClick={() => setActiveTab('supported')}
            >
              <CheckCircle size={14} />
              Поддержанные
            </button>
            <button
              className={clsx(
                'flex-1 py-4 text-[11px] font-medium border-b-2 transition-colors flex justify-center items-center gap-1.5',
                activeTab === 'my' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
              )}
              onClick={() => setActiveTab('my')}
            >
              <FileText size={14} />
              Мои
            </button>
            <button
              className={clsx(
                'flex-1 py-4 text-[11px] font-medium border-b-2 transition-colors flex justify-center items-center gap-1.5',
                activeTab === 'questions' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
              )}
              onClick={() => setActiveTab('questions')}
            >
              <MessageCircle size={14} />
              Вопросы
            </button>
          </div>

          {/* List */}
          <div className="p-4 space-y-4 max-w-md mx-auto">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              </div>
            ) : activeTab === 'questions' ? (
              questions.length > 0 ? (
                questions.map(q => <QuestionCard key={q.id} q={q} />)
              ) : (
                <p className="text-center text-gray-500 py-8">У вас пока нет вопросов к кандидатам</p>
              )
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
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-2">
        <span className={clsx(
          "text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider",
          q.status === 'answered' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'
        )}>
          {q.status === 'answered' ? 'Есть ответ' : 'В ожидании'}
        </span>
        <span className="text-[10px] text-gray-400">{new Date(q.created_at).toLocaleDateString()}</span>
      </div>
      <p className="text-xs text-blue-600 font-medium mb-1 line-clamp-1">Кому: {candidateName}</p>
      <p className="text-sm text-gray-900 font-medium mb-3">{q.text}</p>
      
      {q.status === 'answered' && (
        <div className="mt-3 pt-3 border-t border-gray-100 space-y-3">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Ответ кандидата:</p>
          {q.answer_text && (
            <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100 whitespace-pre-wrap">{q.answer_text}</p>
          )}
          {q.answer_voice_url && (
            <audio controls className="w-full h-10 mt-2">
              <source src={q.answer_voice_url} type="audio/mpeg" />
            </audio>
          )}
          {q.answer_video_url && (
            <div className="relative mt-2 rounded-xl overflow-hidden bg-gray-100 aspect-video flex items-center justify-center">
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
