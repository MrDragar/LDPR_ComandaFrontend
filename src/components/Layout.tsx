import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { useAuth } from '../contexts/AuthContext';
import { Wrench } from 'lucide-react';

export function Layout() {
  const { loading, isAuthenticated, user } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50 p-4 text-center">
        <p className="text-gray-600">Не удалось авторизоваться. Пожалуйста, перезапустите мини-приложение.</p>
      </div>
    );
  }

  const allowedRoles = ["Сотрудник ЦА", "Координатор РО", "Кандидат", "Пользователь"];
  
  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="flex flex-col h-[100dvh] w-full max-w-md mx-auto bg-gray-50 overflow-hidden relative sm:border-x sm:border-gray-200 shadow-sm items-center justify-center p-6 text-center">
        <Wrench className="w-16 h-16 text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Сайт в разработке</h2>
        <p className="text-gray-500">Для вашей роли ({user.role}) кабинет пока недоступен.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] w-full max-w-md mx-auto bg-gray-50 overflow-hidden relative sm:border-x sm:border-gray-200 shadow-sm">
      <main className="flex-1 overflow-y-auto pb-16">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
