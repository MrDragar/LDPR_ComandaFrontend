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
    <div className="fixed inset-0 bg-[#081033]/80 z-[150] flex items-center justify-center p-4 backdrop-blur-xl">
      <div className="bg-[#1a2b6d]/90 rounded-3xl w-full max-w-md shadow-[0_0_40px_rgba(0,0,0,0.5)] flex flex-col max-h-[90vh] overflow-hidden border border-white/10">
        <div className="flex justify-between items-center p-5 border-b border-white/10 shrink-0">
          <h3 className="font-bold text-white text-lg tracking-tight">Детали петиции</h3>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleShare}
              disabled={sharing}
              className="p-2 text-[#FFC531] hover:text-[#FFC531] rounded-full hover:bg-white/10 transition-colors disabled:opacity-50"
              title="Поделиться"
            >
              {sharing ? <Loader2 size={20} className="animate-spin" /> : <Share2 size={20} />}
            </button>
            <button onClick={onClose} className="p-2 text-blue-200/60 hover:text-white rounded-full hover:bg-white/10 transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>
        
        <div className="p-6 overflow-y-auto">
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span className="uppercase text-[10px] font-bold text-[#0d1b54] bg-[#FFC531] px-3 py-1 rounded-full">
              {SCOPE_LABELS[petition.scope] || petition.scope || 'Не указан'}
            </span>
            <span className="text-[10px] font-bold text-white bg-white/10 border border-white/10 px-3 py-1 rounded-full">
              {STATUS_LABELS[petition.status] || petition.status}
            </span>
            {petition.region && (
              <span className="text-[10px] font-bold text-white bg-white/10 border border-white/10 px-3 py-1 rounded-full">
                {petition.region}
              </span>
            )}
          </div>
          
          <h2 className="text-xl font-bold text-white mb-4 leading-tight">{petition.title}</h2>
          
          <div className="prose prose-sm text-blue-200/90 mb-6">
            <p className="whitespace-pre-wrap">{petition.description || 'Описание отсутствует'}</p>
          </div>

          {petition.image_url && (
            <div className="mb-6 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
              <img src={petition.image_url} alt="Прикрепленное фото" className="w-full h-auto max-h-[300px] object-cover" />
            </div>
          )}

          {petition.reject_reason && (
            <div className="mb-6 bg-[#ff6b6b]/10 rounded-2xl p-5 border border-[#ff6b6b]/20 space-y-2">
              <h4 className="font-bold text-[#ff6b6b] flex items-center gap-2">
                Причина отказа
              </h4>
              <p className="text-sm text-[#ff6b6b]/90 whitespace-pre-wrap">{petition.reject_reason}</p>
            </div>
          )}

          {(petition.candidate_progress || petition.candidate_result) && (
            <div className="mb-6 bg-[#4ade80]/10 rounded-2xl p-5 border border-[#4ade80]/20 space-y-4">
              <h4 className="font-bold text-[#4ade80] flex items-center gap-2">
                Ответ кандидата {petition.candidate_name && <span className="text-sm font-normal text-[#4ade80]/70">({petition.candidate_name})</span>}
              </h4>
              
              {petition.candidate_progress && (
                <div className="text-sm">
                  <span className="font-semibold text-[#4ade80]/90 block mb-1">Прогресс:</span>
                  <p className="text-[#4ade80]/80 whitespace-pre-wrap">{petition.candidate_progress}</p>
                </div>
              )}
              
              {petition.candidate_result && (
                <div className="text-sm">
                  <span className="font-semibold text-[#4ade80]/90 block mb-1">Результат:</span>
                  <p className="text-[#4ade80]/80 whitespace-pre-wrap">{petition.candidate_result}</p>
                  
                  {petition.candidate_result_image && (
                    <div className="mt-4 rounded-xl overflow-hidden border border-[#4ade80]/20 shadow-md">
                      <img src={petition.candidate_result_image} alt="Фото результата" className="w-full h-auto max-h-[300px] object-cover" />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          
          <div className="bg-[#081033]/50 rounded-2xl p-5 text-sm space-y-3 border border-white/5">
            <div className="flex justify-between">
              <span className="text-blue-200/60">Автор:</span>
              <span className="font-medium text-white">{petition.author_name || 'Неизвестно'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-200/60">Создана:</span>
              <span className="font-medium text-white">
                {petition.created_at ? new Date(petition.created_at).toLocaleDateString('ru-RU') : 'Неизвестно'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-blue-200/60">Поддержка:</span>
              <span className="font-bold text-[#FFC531] bg-[#FFC531]/10 px-3 py-1 rounded-lg border border-[#FFC531]/20">
                {petition.support_count || 0}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
