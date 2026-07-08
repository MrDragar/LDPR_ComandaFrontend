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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!candidate) {
    return <div className="p-4 text-center text-gray-500">Кандидат не найден</div>;
  }

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-y-auto">
      <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center z-10">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="ml-2 text-lg font-bold text-gray-900 truncate">Профиль кандидата</h1>
      </div>

      <div className="p-4 max-w-md mx-auto w-full space-y-6 pb-24">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col items-center text-center">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex-shrink-0 overflow-hidden mb-4 border-4 border-white shadow-md">
            {candidate.photo_url ? (
              <img src={candidate.photo_url} alt={candidate.fio} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full text-blue-500 flex items-center justify-center font-bold text-3xl">
                {candidate.fio.charAt(0)}
              </div>
            )}
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">{candidate.fio}</h2>
          <div className="flex items-center gap-1 text-sm text-gray-500 mb-4">
            <MapPin size={14} />
            <span>{candidate.region}</span>
          </div>

          <div className="flex gap-4 w-full pt-4 border-t border-gray-100">
            <div className="flex-1">
              <div className="text-2xl font-bold text-blue-600">
                {Array.isArray(candidate.petitions_in_progress) ? candidate.petitions_in_progress.length : candidate.petitions_in_progress || 0}
              </div>
              <div className="text-xs text-gray-500 uppercase font-medium">В работе</div>
            </div>
            <div className="w-px bg-gray-100" />
            <div className="flex-1">
              <div className="text-2xl font-bold text-green-600">
                {Array.isArray(candidate.petitions_completed) ? candidate.petitions_completed.length : candidate.petitions_completed || 0}
              </div>
              <div className="text-xs text-gray-500 uppercase font-medium">Решено</div>
            </div>
          </div>
        </div>

        {/* Bio & Topics */}
        {candidate.bio && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h3 className="font-bold text-gray-900 mb-2">О себе</h3>
            <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">{candidate.bio}</p>
          </div>
        )}

        {candidate.topics && candidate.topics.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h3 className="font-bold text-gray-900 mb-3">Основные темы</h3>
            <div className="flex flex-wrap gap-2">
              {candidate.topics.map((topic, i) => (
                <span key={i} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-xs font-medium border border-blue-100">
                  {topic}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Question Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-bold text-gray-900 mb-4">Задать вопрос кандидату</h3>
          {questionSent ? (
            <div className="bg-green-50 text-green-700 p-4 rounded-xl text-center font-medium">
              Ваш вопрос успешно отправлен!
            </div>
          ) : (
            <form onSubmit={handleAskQuestion} className="space-y-4">
              <textarea
                value={questionText}
                onChange={e => setQuestionText(e.target.value)}
                placeholder="Опишите вашу проблему или задайте вопрос..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px] resize-none"
                required
              />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={e => setIsAnonymous(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  Анонимно
                </label>
                <button
                  type="submit"
                  disabled={submitting || !questionText.trim()}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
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
