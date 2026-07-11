import { useState, useEffect, FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiCall } from '../api/client';
import { CandidateDetail as CandidateDetailType } from '../types';
import { ArrowLeft, MapPin, Send } from 'lucide-react';

export default function CandidateDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState<CandidateDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [questionText, setQuestionText] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [questionSent, setQuestionSent] = useState(false);

  useEffect(() => {
    async function fetchCandidate() {
      try {
        const res = await apiCall<CandidateDetailType>(`/candidates/${id}`);
        setCandidate(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchCandidate();
  }, [id]);

  const handleAskQuestion = async (e: FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    setSubmitting(true);
    try {
      await apiCall(`/candidates/${id}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: questionText, is_anonymous: isAnonymous }),
      });
      setQuestionSent(true);
      setQuestionText('');
    } catch (e) {
      console.error(e);
      alert('Ошибка при отправке вопроса');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FFC531]"></div>
      </div>
    );
  }

  if (!candidate) {
    return <div className="p-4 text-center text-blue-200">Кандидат не найден</div>;
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="sticky top-0 z-20 bg-[#1a2b6d]/80 backdrop-blur-xl rounded-b-[32px] border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] p-4 flex items-center shrink-0 w-full mb-4">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 mr-2 text-white hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-bold text-white truncate">Профиль кандидата</h1>
      </div>

      <div className="p-4 max-w-md mx-auto w-full space-y-4 pb-24">
        {/* Profile Card */}
        <div className="bg-[#1a2b6d]/60 backdrop-blur-md rounded-3xl shadow-lg border border-white/10 p-6 flex flex-col items-center text-center">
          <div className="w-24 h-24 bg-[#081033]/50 rounded-full flex-shrink-0 overflow-hidden mb-4 border-2 border-white shadow-md">
            {candidate.photo_url ? (
              <img src={candidate.photo_url} alt={candidate.fio} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full text-[#FFC531] flex items-center justify-center font-bold text-4xl">
                {candidate.fio.charAt(0)}
              </div>
            )}
          </div>
          <h2 className="text-xl font-bold text-white mb-1">{candidate.fio}</h2>
          <div className="flex items-center gap-1 text-sm text-blue-200/80 mb-6">
            <MapPin size={14} />
            <span>{candidate.region}</span>
          </div>
          <div className="flex gap-4 w-full pt-4 border-t border-white/10">
            <div className="flex-1">
              <div className="text-2xl font-bold text-[#FFC531]">
                {Array.isArray(candidate.petitions_in_progress) ? candidate.petitions_in_progress.length : candidate.petitions_in_progress || 0}
              </div>
              <div className="text-xs text-blue-200/80 uppercase font-medium mt-1">В работе</div>
            </div>
            <div className="w-px bg-white/10" />
            <div className="flex-1">
              <div className="text-2xl font-bold text-[#4ade80]">
                {Array.isArray(candidate.petitions_completed) ? candidate.petitions_completed.length : candidate.petitions_completed || 0}
              </div>
              <div className="text-xs text-blue-200/80 uppercase font-medium mt-1">Решено</div>
            </div>
          </div>
        </div>

        {/* Bio & Topics */}
        {candidate.bio && (
          <div className="bg-[#1a2b6d]/60 backdrop-blur-md rounded-3xl shadow-lg border border-white/10 p-5">
            <h3 className="font-bold text-white mb-2">О себе</h3>
            <p className="text-blue-200/80 text-sm leading-relaxed whitespace-pre-wrap">{candidate.bio}</p>
          </div>
        )}

        {candidate.topics && candidate.topics.length > 0 && (
          <div className="bg-[#1a2b6d]/60 backdrop-blur-md rounded-3xl shadow-lg border border-white/10 p-5">
            <h3 className="font-bold text-white mb-3">Основные темы</h3>
            <div className="flex flex-wrap gap-2">
              {candidate.topics.map((topic, i) => (
                <span key={i} className="bg-white/10 text-blue-200 px-4 py-1.5 rounded-full text-xs font-medium border border-white/10">
                  {topic}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Question Form */}
        <div id="question-form" className="bg-[#1a2b6d]/60 backdrop-blur-md rounded-3xl shadow-lg border border-white/10 p-5 scroll-mt-20">
          <h3 className="font-bold text-white mb-4">Задать вопрос кандидату</h3>
          {questionSent ? (
            <div className="bg-[#4ade80]/20 border border-[#4ade80]/30 text-[#4ade80] p-4 rounded-2xl text-center font-medium">
              Ваш вопрос успешно отправлен!
            </div>
          ) : (
            <form onSubmit={handleAskQuestion} className="space-y-4">
              <textarea
                value={questionText}
                onChange={e => setQuestionText(e.target.value)}
                placeholder="Опишите вашу проблему или задайте вопрос..."
                className="w-full bg-[#081033]/50 border border-white/10 rounded-2xl p-4 text-sm text-white placeholder-blue-200/50 focus:outline-none focus:border-[#FFC531] min-h-[120px] resize-none transition-colors"
                required
              />
              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  disabled={submitting || !questionText.trim()}
                  className="bg-[#FFC531] hover:opacity-90 disabled:opacity-50 disabled:grayscale text-[#0d1b54] px-6 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 transition-all"
                >
                  {submitting ? 'Отправка...' : <><Send size={16} /> Отправить</>}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
