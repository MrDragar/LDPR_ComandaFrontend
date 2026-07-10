import { CONFIG } from '../config';
import WebApp from '@twa-dev/sdk';

export function hasRealPlatform(): boolean {
  if (CONFIG.debug) return false;
  
  const urlParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.substring(1));
  
  const tgData = WebApp.initData || urlParams.get('tgWebAppData') || hashParams.get('tgWebAppData');
  if (tgData) return true;
  
  if (urlParams.has('vk_app_id') || urlParams.has('sign')) return true;
  
  if (urlParams.has('hash') && urlParams.has('user')) return true;
  
  const maxWebApp = (window as any).WebApp;
  if (maxWebApp && maxWebApp.initData) return true;
  
  return false;
}

export function getPlatformAuthData(): { platform: 'tg' | 'vk' | 'max' | null; data: any } {
  const urlParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.substring(1));

  // 1. If debug is enabled, return debug data
  if (CONFIG.debug) {
    const userId = urlParams.get('user_id') || localStorage.getItem('debug_user_id') || CONFIG.debug_user_id;
    const platform = (urlParams.get('platform') as 'tg' | 'vk' | 'max') || (localStorage.getItem('debug_source') as 'tg' | 'vk' | 'max') || CONFIG.debug_source;
    return { platform, data: { auth_data: userId } };
  }

  // 2. Real platform checks
  // Telegram
  const tgData = WebApp.initData || urlParams.get('tgWebAppData') || hashParams.get('tgWebAppData');
  if (tgData) {
    return { platform: 'tg', data: { auth_data: tgData } };
  }

  // VK
  if (urlParams.has('vk_app_id') || urlParams.has('sign')) {
    return { platform: 'vk', data: { auth_data: window.location.search.substring(1) } };
  }

  // Max
  if (urlParams.has('hash') && urlParams.has('user')) {
    return { platform: 'max', data: { auth_data: window.location.search.substring(1) } };
  }
  
  // Max fallback
  const maxWebApp = (window as any).WebApp;
  if (maxWebApp && maxWebApp.initData) {
     return { platform: 'max', data: { auth_data: maxWebApp.initData } };
  }

  return { platform: null, data: {} };
}
