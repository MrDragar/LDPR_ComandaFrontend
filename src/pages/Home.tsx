import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { PlusCircle, ThumbsUp, Swords, ShieldCheck, Users, ListTodo, MessageCircle, Info } from 'lucide-react';
import React from 'react';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const isCoordinator = user.role === 'Координатор РО' || user.role === 'Сотрудник ЦА';
  const isCandidate = user.role === 'Кандидат';

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-y-auto">
      <div className="bg-white border-b border-gray-200 p-4 sticky top-0 z-10 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900">Главная</h1>
      </div>

      <div className="p-4 space-y-4 max-w-md mx-auto w-full">
        {/* User Role */}
        {!isCoordinator && !isCandidate && (
          <div className="grid grid-cols-1 gap-4">
            <ActionCard
              title="Создать петицию"
              description="Предложите свою инициативу для решения проблемы"
              icon={<PlusCircle size={28} />}
              color="blue"
              onClick={() => navigate('/create')}
            />
            <ActionCard
              title="Поддержать петиции"
              description="Оценивайте инициативы других пользователей"
              icon={<ThumbsUp size={28} />}
              color="green"
              onClick={() => navigate('/feed')}
            />
            <ActionCard
              title="Сравнение петиций"
              description="Помогите нам выбрать наиболее важную проблему"
              icon={<Swords size={28} />}
              color="yellow"
              onClick={() => navigate('/battle')}
            />
          </div>
        )}

        {/* Candidate Role */}
        {isCandidate && (
          <div className="grid grid-cols-1 gap-4">
            <ActionCard
              title="Новые петиции"
              description="Свободные петиции, ожидающие решения"
              icon={<PlusCircle size={28} />}
              color="blue"
              onClick={() => navigate('/cabinet/available')}
            />
            <ActionCard
              title="В работе"
              description="Петиции, которые вы взяли в работу"
              icon={<ListTodo size={28} />}
              color="green"
              onClick={() => navigate('/cabinet/in_progress')}
            />
            <ActionCard
              title="Вопросы избирателей"
              description="Отвечайте на вопросы жителей вашего региона"
              icon={<MessageCircle size={28} />}
              color="yellow"
              onClick={() => navigate('/cabinet/questions')}
            />
          </div>
        )}

        {/* Coordinator Role */}
        {isCoordinator && (
          <div className="grid grid-cols-1 gap-4">
            <ActionCard
              title="Модерация"
              description="Проверка новых петиций от пользователей"
              icon={<ShieldCheck size={28} />}
              color="red"
              onClick={() => navigate('/moderation')}
            />
            <ActionCard
              title="Список кандидатов"
              description="Просмотр и добавление новых кандидатов"
              icon={<Users size={28} />}
              color="blue"
              onClick={() => navigate('/candidates')}
            />
            <ActionCard
              title="Создать петицию"
              description="Создание федеральной или региональной инициативы"
              icon={<PlusCircle size={28} />}
              color="green"
              onClick={() => navigate('/create')}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function ActionCard({ title, description, icon, color, onClick }: { title: string, description: string, icon: React.ReactNode, color: 'blue' | 'green' | 'yellow' | 'red' | 'gray', onClick: () => void }) {
  const colorStyles = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100 hover:border-blue-300',
    green: 'bg-green-50 text-green-600 border-green-100 hover:border-green-300',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-100 hover:border-yellow-300',
    red: 'bg-red-50 text-red-600 border-red-100 hover:border-red-300',
    gray: 'bg-gray-50 text-gray-600 border-gray-100 hover:border-gray-300'
  };

  return (
    <div 
      onClick={onClick}
      className={`rounded-2xl p-5 border cursor-pointer transition-all active:scale-95 flex items-center gap-4 ${colorStyles[color]}`}
    >
      <div className="flex-shrink-0 bg-white p-3 rounded-xl shadow-sm">
        {icon}
      </div>
      <div>
        <h3 className="font-bold text-gray-900 mb-1">{title}</h3>
        <p className="text-xs text-gray-600 leading-tight">{description}</p>
      </div>
    </div>
  );
}
