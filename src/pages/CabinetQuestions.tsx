import { useState, useEffect } from 'react';
import { apiCall } from '../api/client';
import { Send } from 'lucide-react';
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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-md mx-auto relative pb-24">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 mt-2">Вопросы</h1>
      {questions.length === 0 ? (
        <p className="text-center text-gray-500 py-8">Новых вопросов нет</p>
      ) : (
        <div className="space-y-4">
          {questions.map(q => (
            <div key={q.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="text-xs text-gray-500 mb-2">
                От: <span className="font-medium">{q.is_anonymous ? 'Анонимно' : q.author_name}</span>
              </div>
              <p className="text-gray-900 text-sm leading-relaxed mb-4">{q.text}</p>
              <button 
                onClick={() => setActiveQuestionId(q.id)}
                className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 rounded-lg text-sm font-medium flex justify-center items-center gap-2 transition-colors"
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
