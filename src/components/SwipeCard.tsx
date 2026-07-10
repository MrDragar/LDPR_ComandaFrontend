import React, { forwardRef, useImperativeHandle } from "react";
import { motion, useAnimation, PanInfo, useMotionValue, useTransform } from 'motion/react';
import { Image as ImageIcon, MapPin, Share2, Loader2 } from 'lucide-react';
import { CSSProperties, useState } from 'react';
import { Petition } from '../types';
import { SCOPE_LABELS, STATUS_LABELS } from '../utils/format';
import { apiCall } from '../api/client';

export interface SwipeCardProps {
  key?: number | string;
  petition: Petition;
  onSwipe: (direction: 'left' | 'right', id: number) => void;
  onTitleClick?: (petition: Petition) => void;
  style?: CSSProperties;
}

export interface SwipeCardHandle {
  swipeLeft: () => Promise<void>;
  swipeRight: () => Promise<void>;
}

export const SwipeCard = forwardRef<SwipeCardHandle, SwipeCardProps>(({ petition, onSwipe, onTitleClick, style }, ref) => {
  const controls = useAnimation();
  const x = useMotionValue(0);
  
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const nopeOpacity = useTransform(x, [-100, -20], [1, 0]);
  const likeOpacity = useTransform(x, [20, 100], [0, 1]);

  const [sharing, setSharing] = useState(false);

  useImperativeHandle(ref, () => ({
    swipeLeft: async () => {
      await controls.start({ x: -500, opacity: 0, transition: { duration: 0.4 } });
      onSwipe('left', petition.id);
    },
    swipeRight: async () => {
      await controls.start({ x: 500, opacity: 0, transition: { duration: 0.4 } });
      onSwipe('right', petition.id);
    }
  }));

  const handleDragEnd = async (e: any, info: PanInfo) => {
    const threshold = 100;
    if (info.offset.x > threshold) {
      await controls.start({ x: 500, opacity: 0, transition: { duration: 0.3 } });
      onSwipe('right', petition.id);
    } else if (info.offset.x < -threshold) {
      await controls.start({ x: -500, opacity: 0, transition: { duration: 0.3 } });
      onSwipe('left', petition.id);
    } else {
      controls.start({ x: 0, opacity: 1, transition: { type: 'spring' } });
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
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
      onClick={() => onTitleClick?.(petition)}
      animate={controls}
      style={{ x, rotate, touchAction: 'none', ...style }}
      className="absolute inset-0 w-full h-full bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col cursor-grab active:cursor-grabbing border border-gray-100"
    >
      <div className="relative w-full h-1/2 sm:h-64 bg-gray-100 shrink-0">
        {petition.image_url ? (
          <img src={petition.image_url} alt="" className="absolute inset-0 w-full h-full object-cover pointer-events-none" />
        ) : (
          <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center text-gray-300">
            <ImageIcon size={64} strokeWidth={1} />
          </div>
        )}
        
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

        <motion.div 
          style={{ opacity: nopeOpacity }} 
          className="absolute top-6 right-6 border-4 border-red-500 text-red-500 font-black text-2xl uppercase tracking-widest px-4 py-1 rounded-xl rotate-12 pointer-events-none"
        >
          Отклонено
        </motion.div>
        
        <motion.div 
          style={{ opacity: likeOpacity }} 
          className="absolute top-6 left-6 border-4 border-green-500 text-green-500 font-black text-2xl uppercase tracking-widest px-4 py-1 rounded-xl -rotate-12 pointer-events-none"
        >
          Поддержано
        </motion.div>
      </div>

      <div className="p-5 flex flex-col flex-1 pointer-events-auto overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="uppercase text-[10px] font-bold text-white bg-blue-600 px-3 py-1 rounded-full tracking-wider shadow-sm">
            {SCOPE_LABELS[petition.scope] || petition.scope}
          </span>
          {petition.status && (
            <span className="uppercase text-[10px] font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded-full tracking-wider">
              {STATUS_LABELS[petition.status] || petition.status}
            </span>
          )}
        </div>
        
        <h2 
          className="text-xl font-bold mb-2 leading-tight text-gray-900 transition-colors line-clamp-2"
        >
          {petition.title}
        </h2>
        
        <p className="text-gray-600 line-clamp-4 text-sm leading-relaxed mb-4">
          {petition.description}
        </p>
        
        <div className="flex items-center justify-between text-xs font-medium text-gray-500 border-t border-gray-100 pt-4 mt-auto">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-sm"></div>
            <span>{petition.support_count} поддержали</span>
          </div>
          {petition.region && (
            <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
              <MapPin size={12} />
              <span>{petition.region}</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
});
