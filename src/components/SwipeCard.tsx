import { motion, useAnimation, PanInfo } from 'motion/react';
import { Image as ImageIcon, MapPin, Share2, Loader2 } from 'lucide-react';
import { CSSProperties, useState } from 'react';
import { Petition } from '../types';
import { SCOPE_LABELS, STATUS_LABELS } from '../utils/format';
import { apiCall } from '../api/client';

interface SwipeCardProps {
  key?: number | string;
  petition: Petition;
  onSwipe: (direction: 'left' | 'right', id: number) => void;
  onTitleClick?: (petition: Petition) => void;
  style?: CSSProperties;
}

export function SwipeCard({ petition, onSwipe, onTitleClick, style }: SwipeCardProps) {
  const controls = useAnimation();
  const [sharing, setSharing] = useState(false);

  const handleDragEnd = async (e: any, info: PanInfo) => {
    const threshold = 100;
    if (info.offset.x > threshold) {
      await controls.start({ x: 500, opacity: 0, rotate: 10, transition: { duration: 0.3 } });
      onSwipe('right', petition.id);
    } else if (info.offset.x < -threshold) {
      await controls.start({ x: -500, opacity: 0, rotate: -10, transition: { duration: 0.3 } });
      onSwipe('left', petition.id);
    } else {
      controls.start({ x: 0, opacity: 1, rotate: 0, transition: { type: 'spring' } });
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setSharing(true);
      const res = await apiCall<{share_url_vk: string, share_url_tg: string, share_url_max: string}>(`/petitions/${petition.id}/share`, {
        method: 'POST'
      });
      
      const text = `Поддержите петицию: "${petition.title}"\n\nTelegram: ${res.share_url_tg}\nВКонтакте: ${res.share_url_vk}\nДругие: ${res.share_url_max}`;
      
      if (navigator.share) {
        try {
          await navigator.share({
            title: petition.title,
            text: text
          });
        } catch (err: any) {
          if (err.name !== 'AbortError') {
            await navigator.clipboard.writeText(text);
            alert('Ссылки скопированы в буфер обмена');
          }
        }
      } else {
        await navigator.clipboard.writeText(text);
        alert('Ссылки скопированы в буфер обмена');
      }
    } catch (err) {
      console.error('Share failed', err);
      alert('Не удалось получить ссылки для петиции');
    } finally {
      setSharing(false);
    }
  };

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      animate={controls}
      style={{ touchAction: 'none', ...style }}
      className="absolute w-full h-[calc(100vh-210px)] sm:h-[530px] bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col cursor-grab active:cursor-grabbing border border-gray-100"
    >
      <div className="relative w-full h-full bg-blue-50 pointer-events-none">
        {petition.image_url ? (
          <img src={petition.image_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center text-blue-200">
            <ImageIcon size={100} strokeWidth={1} />
          </div>
        )}
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/5" />
        
        {/* Top actions */}
        <div className="absolute top-4 right-4 pointer-events-auto">
          <button
            onClick={handleShare}
            disabled={sharing}
            className="w-10 h-10 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/50 transition-colors disabled:opacity-50 border border-white/10"
            title="Поделиться"
          >
            {sharing ? <Loader2 size={18} className="animate-spin" /> : <Share2 size={18} />}
          </button>
        </div>

        {/* Content over image */}
        <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col text-white pointer-events-auto">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="uppercase text-[10px] font-bold text-white bg-blue-600 px-3 py-1 rounded-full tracking-wider shadow-sm">
              {SCOPE_LABELS[petition.scope] || petition.scope}
            </span>
            {petition.status && (
              <span className="uppercase text-[10px] font-bold text-gray-900 bg-white/95 px-3 py-1 rounded-full tracking-wider shadow-sm backdrop-blur-sm">
                {STATUS_LABELS[petition.status] || petition.status}
              </span>
            )}
          </div>
          
          <h2 
            className="text-2xl font-bold mb-2 leading-tight drop-shadow-md cursor-pointer hover:underline"
            onClick={(e) => {
              e.stopPropagation();
              onTitleClick?.(petition);
            }}
          >
            {petition.title}
          </h2>
          
          <p className="text-gray-200 line-clamp-4 text-sm leading-relaxed mb-5 drop-shadow">
            {petition.description}
          </p>
          
          <div className="flex items-center justify-between text-xs font-medium text-gray-300 border-t border-white/20 pt-4">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]"></div>
              <span>{petition.support_count} поддержали</span>
            </div>
            {petition.region && (
              <div className="flex items-center gap-1 bg-black/30 px-2 py-1 rounded-md backdrop-blur-md">
                <MapPin size={12} />
                <span>{petition.region}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
