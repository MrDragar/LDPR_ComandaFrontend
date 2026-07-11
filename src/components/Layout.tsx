import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { useAuth } from '../contexts/AuthContext';
import { Wrench } from 'lucide-react';

export function Layout() {
  const { loading, isAuthenticated, user } = useAuth();

  if (loading) {
    return (
      <div className="flex h-[100dvh] w-full max-w-md mx-auto items-center justify-center bg-gradient-to-br from-[#11236B] via-[#0d1b54] to-[#081033]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FFC531]"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex h-[100dvh] w-full max-w-md mx-auto items-center justify-center bg-gradient-to-br from-[#11236B] via-[#0d1b54] to-[#081033] p-4 text-center">
        <p className="text-blue-200/80">Не удалось авторизоваться. Пожалуйста, перезапустите мини-приложение.</p>
      </div>
    );
  }

  const allowedRoles = ["Сотрудник ЦА", "Координатор РО", "Кандидат", "Пользователь"];
  
  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="flex flex-col min-h-[100dvh] w-full max-w-md mx-auto bg-gradient-to-br from-[#11236B] via-[#0d1b54] to-[#081033] font-sans text-white overflow-hidden relative shadow-sm items-center justify-center p-6 text-center">
        <Wrench className="w-16 h-16 text-[#FFC531] mb-4 opacity-50" />
        <h2 className="text-xl font-bold text-white mb-2">Сайт в разработке</h2>
        <p className="text-blue-200/80">Для вашей роли ({user.role}) кабинет пока недоступен.</p>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full max-w-md mx-auto bg-gradient-to-br from-[#11236B] via-[#0d1b54] to-[#081033] font-sans text-white relative shadow-sm pb-24 flex flex-col">
      <main className="w-full flex-1 flex flex-col">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
