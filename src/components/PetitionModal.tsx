import { X, Share2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Petition } from '../types';
import { SCOPE_LABELS, STATUS_LABELS } from '../utils/format';
import { apiCall } from '../api/client';

interface PetitionModalProps {
  petition: Petition | null;
  isOpen: boolean;
  onClose: () => void;
}

export function PetitionModal({ petition, isOpen, onClose }: PetitionModalProps) {
  const [sharing, setSharing] = useState(false);

  if (!isOpen || !petition) return null;

  const handleShare = async () => {
    try {
      setSharing(true);
      const res = await apiCall<{share_url_vk: string, share_url_tg: string, share_url_max: string}>(`/petitions/${petition.id}/share`, {
        method: 'POST'
      });
      
      const text = `Поддержите петицию: "${petition.title}"\n\nTelegram: ${res.share_url_tg}\nВКонтакте: ${res.share_url_vk}\nМакс: ${res.share_url_max}`;
      
      if (navigator.share) {
        try {
          await navigator.share({
            title: petition.title,
            text: text
          });
        } catch (e: any) {
          if (e.name !== 'AbortError') {
            await navigator.clipboard.writeText(text);
            alert('Ссылки скопированы в буфер обмена');
          }
        }
      } else {
        await navigator.clipboard.writeText(text);
        alert('Ссылки скопированы в буфер обмена');
      }
    } catch (e) {
      console.error('Share failed', e);
      alert('Не удалось получить ссылки для петиции');
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[150] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl flex flex-col max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-gray-100 shrink-0">
          <h3 className="font-bold text-gray-900">Детали петиции</h3>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleShare}
              disabled={sharing}
              className="p-2 text-blue-600 hover:text-blue-700 rounded-full hover:bg-blue-50 transition-colors disabled:opacity-50"
              title="Поделиться"
            >
              {sharing ? <Loader2 size={20} className="animate-spin" /> : <Share2 size={20} />}
            </button>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>
        
        <div className="p-6 overflow-y-auto">
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span className="uppercase text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
              {SCOPE_LABELS[petition.scope] || petition.scope || 'Не указан'}
            </span>
            <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
              {STATUS_LABELS[petition.status] || petition.status}
            </span>
            {petition.region && (
              <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
                {petition.region}
              </span>
            )}
          </div>
          
          <h2 className="text-xl font-bold text-gray-900 mb-4 leading-tight">{petition.title}</h2>
          
          <div className="prose prose-sm text-gray-700 mb-6">
            <p className="whitespace-pre-wrap">{petition.description || 'Описание отсутствует'}</p>
          </div>

          {petition.image_url && (
            <div className="mb-6 rounded-xl overflow-hidden border border-gray-100">
              <img src={petition.image_url} alt="Прикрепленное фото" className="w-full h-auto max-h-[300px] object-cover" />
            </div>
          )}

          {petition.reject_reason && (
            <div className="mb-6 bg-red-50/50 rounded-xl p-4 border border-red-100 space-y-2">
              <h4 className="font-bold text-red-900 flex items-center gap-2">
                Причина отказа
              </h4>
              <p className="text-sm text-red-700 whitespace-pre-wrap">{petition.reject_reason}</p>
            </div>
          )}

          {(petition.candidate_progress || petition.candidate_result) && (
            <div className="mb-6 bg-blue-50/50 rounded-xl p-4 border border-blue-100 space-y-4">
              <h4 className="font-bold text-gray-900 flex items-center gap-2">
                Ответ кандидата {petition.candidate_name && <span className="text-sm font-normal text-gray-500">({petition.candidate_name})</span>}
              </h4>
              
              {petition.candidate_progress && (
                <div className="text-sm">
                  <span className="font-semibold text-gray-700 block mb-1">Прогресс:</span>
                  <p className="text-gray-700 whitespace-pre-wrap">{petition.candidate_progress}</p>
                </div>
              )}
              
              {petition.candidate_result && (
                <div className="text-sm">
                  <span className="font-semibold text-gray-700 block mb-1">Результат:</span>
                  <p className="text-gray-700 whitespace-pre-wrap">{petition.candidate_result}</p>
                  
                  {petition.candidate_result_image && (
                    <div className="mt-3 rounded-xl overflow-hidden border border-gray-200">
                      <img src={petition.candidate_result_image} alt="Фото результата" className="w-full h-auto max-h-[300px] object-cover" />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          
          <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">Автор:</span>
              <span className="font-medium text-gray-900">{petition.author_name || 'Неизвестно'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Создана:</span>
              <span className="font-medium text-gray-900">
                {petition.created_at ? new Date(petition.created_at).toLocaleDateString('ru-RU') : 'Неизвестно'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Поддержка:</span>
              <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                {petition.support_count || 0}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
