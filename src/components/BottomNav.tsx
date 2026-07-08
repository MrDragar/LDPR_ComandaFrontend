import { NavLink } from 'react-router-dom';
import { Home, Users, User, PlusCircle, ShieldCheck, ListTodo, MessageCircle } from 'lucide-react';
import { ReactNode } from 'react';
import clsx from 'clsx';
import { useAuth } from '../contexts/AuthContext';

export function BottomNav() {
  const { user } = useAuth();
  if (!user) return null;

  const isCoordinator = user.role === 'Координатор РО' || user.role === 'Сотрудник ЦА';
  const isCandidate = user.role === 'Кандидат';

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-bottom z-50">
      <nav className="flex items-center justify-around h-16">
        {isCoordinator && (
          <>
            <NavItem to="/moderation" icon={<ShieldCheck className="w-6 h-6" />} label="Модерация" />
            <NavItem to="/candidates" icon={<Users className="w-6 h-6" />} label="Кандидаты" />
            <NavItem to="/create" icon={<PlusCircle className="w-6 h-6" />} label="Создать" />
            <NavItem to="/profile" icon={<User className="w-6 h-6" />} label="Профиль" />
          </>
        )}
        {isCandidate && (
          <>
            <NavItem to="/cabinet/available" icon={<Home className="w-6 h-6" />} label="Новые" />
            <NavItem to="/cabinet/in_progress" icon={<ListTodo className="w-6 h-6" />} label="В работе" />
            <NavItem to="/cabinet/questions" icon={<MessageCircle className="w-6 h-6" />} label="Вопросы" />
            <NavItem to="/profile" icon={<User className="w-6 h-6" />} label="Профиль" />
          </>
        )}
        {!isCoordinator && !isCandidate && (
          <>
            <NavItem to="/" icon={<Home className="w-6 h-6" />} label="Петиции" />
            <NavItem to="/candidates" icon={<Users className="w-6 h-6" />} label="Кандидаты" />
            <NavItem to="/create" icon={<PlusCircle className="w-6 h-6" />} label="Создать" />
            <NavItem to="/profile" icon={<User className="w-6 h-6" />} label="Профиль" />
          </>
        )}
      </nav>
    </div>
  );
}

function NavItem({ to, icon, label }: { to: string; icon: ReactNode; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        clsx(
          'flex flex-col items-center justify-center w-full h-full space-y-1',
          isActive ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900'
        )
      }
    >
      {icon}
      <span className="text-[10px] font-medium">{label}</span>
    </NavLink>
  );
}
