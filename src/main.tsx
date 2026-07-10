import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

import vkBridge from '@vkontakte/vk-bridge';
import WebApp from '@twa-dev/sdk';

try {
  vkBridge.send('VKWebAppInit');
} catch (e) {
  console.error('VK Bridge init failed', e);
}

try {
  WebApp.ready();
} catch (e) {
  console.error('TG WebApp init failed', e);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
