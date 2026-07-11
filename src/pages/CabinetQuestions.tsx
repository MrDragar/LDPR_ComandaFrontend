import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/client';
import { Send, ArrowLeft } from 'lucide-react';
import { PromptModal } from '../components/PromptModal';

interface QuestionItem {
  id: number;
  text: string;
  is_anonymous: boolean;
  author_name: string;
  status: string;
  created_at: string;
}

export default function CabinetQuestions() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeQuestionId, setActiveQuestionId] = useState<number | null>(null);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const res = await apiCall<{items: QuestionItem[]}>('/cabinet/questions?status=pending&limit=20');
      setQuestions(res.items || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (text: string) => {
    if (!activeQuestionId) return;
    const id = activeQuestionId;
    setActiveQuestionId(null);
    try {
      await apiCall(`/cabinet/questions/${id}/answer`, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      setQuestions(prev => prev.filter(q => q.id !== id));
    } catch (e) {
      console.error('Ошибка при отправке ответа', e);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FFC531]"></div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto relative pb-24">
      <div className="sticky top-0 z-20 bg-[#1a2b6d]/80 backdrop-blur-xl rounded-b-[32px] border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] p-4 flex items-center mb-6 shrink-0 w-full">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 mr-2 text-white hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-white">Вопросы</h1>
      </div>
      {questions.length === 0 ? (
        <p className="text-center text-blue-200/80 py-8">Новых вопросов нет</p>
      ) : (
        <div className="space-y-4 px-4">
          {questions.map(q => (
            <div key={q.id} className="bg-[#1a2b6d]/60 backdrop-blur-md rounded-2xl shadow-lg border border-white/10 p-5">
              <div className="text-xs text-blue-200/60 mb-3">
                От: <span className="font-bold text-white">{q.is_anonymous ? 'Анонимно' : q.author_name}</span>
              </div>
              <p className="text-blue-200/90 text-sm leading-relaxed mb-5">{q.text}</p>
              <button 
                onClick={() => setActiveQuestionId(q.id)}
                className="w-full bg-[#FFC531]/10 hover:bg-[#FFC531]/20 text-[#FFC531] py-2.5 rounded-xl text-sm font-bold flex justify-center items-center gap-2 transition-colors border border-[#FFC531]/20 active:scale-[0.98]"
              >
                <Send size={16} /> Ответить
              </button>
            </div>
          ))}
        </div>
      )}
      
      <PromptModal
        isOpen={activeQuestionId !== null}
        title="Ответить на вопрос"
        placeholder="Ваш ответ..."
        onConfirm={handleAnswer}
        onCancel={() => setActiveQuestionId(null)}
      />
    </div>
  );
}
