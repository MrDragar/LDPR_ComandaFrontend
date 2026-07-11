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
    <div className="flex flex-col h-full overflow-y-auto pb-8">
      <div className="sticky top-0 z-20 bg-[#1a2b6d]/80 backdrop-blur-xl rounded-b-[32px] border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] h-16 px-6 flex items-center mb-4">
        <h1 className="text-2xl font-bold tracking-tight text-white leading-none">Главная</h1>
      </div>

      <div className="p-4 space-y-4 max-w-md mx-auto w-full">
        {/* User Role */}
        {!isCoordinator && !isCandidate && (
          <div className="grid grid-cols-1 gap-4">
            <ActionCard
              title="Создать петицию"
              description="Предложите свою инициативу для решения проблемы"
              icon={<PlusCircle size={28} className="text-[#FFC531]" />}
              onClick={() => navigate('/create')}
            />
            <ActionCard
              title="Поддержать петиции"
              description="Оценивайте инициативы других пользователей"
              icon={<ThumbsUp size={28} className="text-[#FFC531]" />}
              onClick={() => navigate('/feed')}
            />
            <ActionCard
              title="Сравнение петиций"
              description="Помогите нам выбрать наиболее важную проблему"
              icon={<Swords size={28} className="text-[#FFC531]" />}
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
              icon={<PlusCircle size={28} className="text-[#FFC531]" />}
              onClick={() => navigate('/cabinet/available')}
            />
            <ActionCard
              title="В работе"
              description="Петиции, которые вы взяли в работу"
              icon={<ListTodo size={28} className="text-[#FFC531]" />}
              onClick={() => navigate('/cabinet/in_progress')}
            />
            <ActionCard
              title="Вопросы избирателей"
              description="Отвечайте на вопросы жителей вашего региона"
              icon={<MessageCircle size={28} className="text-[#FFC531]" />}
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
              icon={<ShieldCheck size={28} className="text-[#FFC531]" />}
              onClick={() => navigate('/moderation')}
            />
            <ActionCard
              title="Список кандидатов"
              description="Просмотр и добавление новых кандидатов"
              icon={<Users size={28} className="text-[#FFC531]" />}
              onClick={() => navigate('/candidates')}
            />
            <ActionCard
              title="Создать петицию"
              description="Создание федеральной или региональной инициативы"
              icon={<PlusCircle size={28} className="text-[#FFC531]" />}
              onClick={() => navigate('/create')}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function ActionCard({ title, description, icon, onClick }: { title: string, description: string, icon: React.ReactNode, onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className="rounded-3xl p-5 bg-[#1a2b6d]/60 backdrop-blur-md border border-white/10 cursor-pointer transition-all active:scale-95 hover:bg-[#1a2b6d]/80 flex items-center gap-4 shadow-lg"
    >
      <div className="flex-shrink-0 bg-[#081033]/50 p-4 rounded-2xl border border-white/5 shadow-inner">
        {icon}
      </div>
      <div>
        <h3 className="font-bold text-white mb-1 text-lg">{title}</h3>
        <p className="text-sm text-blue-200/80 leading-tight">{description}</p>
      </div>
    </div>
  );
}
