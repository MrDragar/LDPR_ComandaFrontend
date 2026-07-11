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
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[416px] z-50">
      <div className="bg-[#1a2b6d]/80 backdrop-blur-xl rounded-[24px] border border-white/10 safe-area-bottom shadow-2xl p-1.5 overflow-hidden">
        <nav className="flex items-center justify-around h-[68px] gap-1">
        {isCoordinator && (
          <>
            <NavItem to="/" icon={<Home className="w-6 h-6" />} label="ГЛАВНАЯ" />
            <NavItem to="/profile" icon={<User className="w-6 h-6" />} label="ПРОФИЛЬ" />
          </>
        )}
        {isCandidate && (
          <>
            <NavItem to="/" icon={<Home className="w-6 h-6" />} label="ГЛАВНАЯ" />
            <NavItem to="/profile" icon={<User className="w-6 h-6" />} label="ПРОФИЛЬ" />
          </>
        )}
        {!isCoordinator && !isCandidate && (
          <>
            <NavItem to="/" icon={<Home className="w-6 h-6" />} label="ГЛАВНАЯ" />
            <NavItem to="/candidates" icon={<Users className="w-6 h-6" />} label="КАНДИДАТЫ" />
            <NavItem to="/profile" icon={<User className="w-6 h-6" />} label="ПРОФИЛЬ" />
          </>
        )}
      </nav>
      </div>
    </div>
  );
}

function NavItem({ to, icon, label }: { to: string; icon: ReactNode; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        clsx(
          'flex flex-col items-center justify-center w-full h-full rounded-[18px] transition-all',
          isActive ? 'bg-[#FFC531] text-[#0d1b54]' : 'text-gray-400 hover:text-white'
        )
      }
    >
      <div className="mb-1">{icon}</div>
      <span className="text-[10px] font-bold tracking-wider">{label}</span>
    </NavLink>
  );
}
