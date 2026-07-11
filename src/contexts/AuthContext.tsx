import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authenticate, AuthError } from '../api/client';
import { apiCall } from '../api/client';
import { User } from '../types';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<{ status: number, platform: string | null, message: string } | null>(null);

  const initAuth = async () => {
    try {
      await authenticate();
      setIsAuthenticated(true);
      await refreshUser();
    } catch (e: any) {
      console.error('Failed to auth:', e);
      if (e instanceof AuthError) {
        setAuthError({ status: e.status, platform: e.platform, message: e.message });
      } else {
        setAuthError({ status: 500, platform: null, message: 'Неизвестная ошибка авторизации' });
      }
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async () => {
    try {
      const userData = await apiCall<User>('/me');
      setUser(userData);
    } catch (e) {
      console.error('Failed to fetch user:', e);
    }
  };

  useEffect(() => {
    initAuth();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-gradient-to-br from-[#11236B] via-[#0d1b54] to-[#081033]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FFC531]"></div>
      </div>
    );
  }

  if (authError) {
    return <AuthErrorScreen error={authError} />;
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, loading, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

function AuthErrorScreen({ error }: { error: { status: number, platform: string | null, message: string } }) {
  const isNotMiniApp = error.status === 0;
  const isUnregistered = error.status === 401;

  if (isNotMiniApp) {
    return (
      <div className="min-h-[100dvh] bg-gradient-to-br from-[#11236B] via-[#0d1b54] to-[#081033] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-white/10 text-white rounded-full flex items-center justify-center mb-6 backdrop-blur-md border border-white/20">
          <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Откройте через бота</h1>
        <p className="text-blue-200/80 mb-8 max-w-sm">
          Это приложение работает только внутри мессенджеров. Пожалуйста, откройте его через одного из наших ботов:
        </p>
        <div className="flex flex-col w-full max-w-xs gap-3">
          <a href="https://t.me/Komanda_LDPR_bot" target="_blank" rel="noreferrer" className="w-full py-3 px-4 bg-[#0088cc] hover:bg-[#0077b3] text-white rounded-xl font-medium transition-colors border border-white/10 shadow-lg">
            Открыть в Telegram
          </a>
          <a href="https://vk.com/write-238472942" target="_blank" rel="noreferrer" className="w-full py-3 px-4 bg-[#0077FF] hover:bg-[#0066cc] text-white rounded-xl font-medium transition-colors border border-white/10 shadow-lg">
            Открыть ВКонтакте
          </a>
          <a href="https://max.ru/id7708195631_bot" target="_blank" rel="noreferrer" className="w-full py-3 px-4 bg-[#1a2b6d]/60 backdrop-blur-md hover:bg-[#1a2b6d]/80 text-white rounded-xl font-medium transition-colors border border-white/10 shadow-lg">
            Открыть в MAX
          </a>
        </div>
      </div>
    );
  }

  if (isUnregistered) {
    const platformName = error.platform === 'tg' ? 'Telegram' : error.platform === 'vk' ? 'ВКонтакте' : error.platform === 'max' ? 'MAX' : 'боте';
    const link = error.platform === 'tg' ? 'https://t.me/Komanda_LDPR_bot' : error.platform === 'vk' ? 'https://vk.com/write-238472942' : error.platform === 'max' ? 'https://max.ru/id7708195631_bot' : '#';
    
    return (
      <div className="min-h-[100dvh] bg-gradient-to-br from-[#11236B] via-[#0d1b54] to-[#081033] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-[#FFC531]/10 text-[#FFC531] rounded-full flex items-center justify-center mb-6 backdrop-blur-md border border-[#FFC531]/20 shadow-[0_0_15px_rgba(246,211,101,0.2)]">
          <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Требуется регистрация</h1>
        <p className="text-blue-200/80 mb-8 max-w-sm">
          Кажется, вы еще не зарегистрированы. Пожалуйста, пройдите короткую регистрацию в {platformName}, чтобы продолжить.
        </p>
        <a href={link} target="_blank" rel="noreferrer" className="w-full max-w-xs py-3.5 px-4 bg-[#FFC531] hover:opacity-90 text-[#0d1b54] rounded-2xl font-bold transition-colors shadow-[0_0_15px_rgba(246,211,101,0.2)] active:scale-[0.98]">
          Перейти к регистрации
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-[#11236B] via-[#0d1b54] to-[#081033] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 bg-[#ff6b6b]/10 text-[#ff6b6b] rounded-full flex items-center justify-center mb-6 backdrop-blur-md border border-[#ff6b6b]/20 shadow-[0_0_15px_rgba(255,107,107,0.2)]">
        <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-white mb-2">Ошибка авторизации</h1>
      <p className="text-blue-200/80 mb-2 max-w-sm">
        Произошла ошибка при попытке входа. Попробуйте обновить страницу.
      </p>
      <p className="text-sm text-blue-200/40 mb-8">
        Код ошибки: {error.status} {error.message ? `- ${error.message}` : ''}
      </p>
      <button 
        onClick={() => window.location.reload()}
        className="w-full max-w-xs py-3.5 px-4 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-2xl font-bold transition-colors shadow-lg active:scale-[0.98]"
      >
        Обновить страницу
      </button>
    </div>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (ctx === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
