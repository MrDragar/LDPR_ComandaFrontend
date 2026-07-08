import { CONFIG } from '../config';

export function getPlatformAuthData(): { platform: 'tg' | 'vk' | 'max'; data: any } {
  const urlParams = new URLSearchParams(window.location.search);
  
  if (CONFIG.debug) {
    const userId = urlParams.get('user_id') || localStorage.getItem('debug_user_id') || CONFIG.debug_user_id;
    const platform = (urlParams.get('platform') as 'tg' | 'vk' | 'max') || (localStorage.getItem('debug_source') as 'tg' | 'vk' | 'max') || CONFIG.debug_source;
    return { platform, data: { auth_data: userId } };
  }

  const tg = (window as any).Telegram?.WebApp;
  if (tg?.initData) {
    return { platform: 'tg', data: { auth_data: tg.initData } };
  }

  if (urlParams.has('vk_app_id')) {
    return { platform: 'vk', data: { auth_data: window.location.search.substring(1) } };
  }

  if (urlParams.has('max_data')) {
    return { platform: 'max', data: { auth_data: urlParams.get('max_data') } };
  }

  return { platform: 'tg', data: { auth_data: '1241783757' } };
}
