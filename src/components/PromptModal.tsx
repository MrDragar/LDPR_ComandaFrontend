import React from "react";
import { useState, useEffect, useRef } from 'react';
import { Camera, Image as ImageIcon, X } from 'lucide-react';
import { apiCall } from '../api/client';

interface PromptModalProps {
  isOpen: boolean;
  title: string;
  placeholder?: string;
  allowImage?: boolean;
  onConfirm: (value: string, imageUrl?: string | null) => void;
  onCancel: () => void;
}

export function PromptModal({ isOpen, title, placeholder, allowImage, onConfirm, onCancel }: PromptModalProps) {
  const [value, setValue] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setValue('');
      setImageFile(null);
      setImagePreview(null);
      setUploading(false);
    }
  }, [isOpen]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!value.trim()) return;
    setUploading(true);
    let imageUrl = null;
    
    try {
      if (imageFile) {
        const presigned = await apiCall<{ upload_url: string; file_url: string }>(
          `/upload/presigned-url?filename=${encodeURIComponent(imageFile.name)}&content_type=${encodeURIComponent(imageFile.type)}`
        );
        
        const uploadRes = await fetch(presigned.upload_url, {
          method: 'PUT',
          headers: { 
            'Content-Type': imageFile.type,
            'x-amz-acl': 'public-read'
          },
          body: imageFile,
        });
        
        if (!uploadRes.ok) throw new Error('Failed to upload image');
        imageUrl = presigned.file_url;
      }
      onConfirm(value, imageUrl);
    } catch (e) {
      console.error('Error uploading image', e);
      alert('Ошибка при загрузке фото');
    } finally {
      setUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#081033]/80 z-[100] flex items-center justify-center p-4 backdrop-blur-xl">
      <div className="bg-[#1a2b6d]/90 rounded-3xl w-full max-w-sm p-6 shadow-[0_0_40px_rgba(0,0,0,0.5)] flex flex-col max-h-[90vh] border border-white/10">
        <h3 className="text-xl font-bold text-white mb-5 shrink-0 tracking-tight">{title}</h3>
        
        <div className="overflow-y-auto flex-1 mb-5">
          <textarea
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-[#081033]/50 border border-white/10 rounded-2xl p-4 text-sm text-white placeholder-blue-200/50 focus:ring-2 focus:ring-[#FFC531] outline-none min-h-[120px] resize-none mb-5 shadow-inner transition-colors"
          />

          {allowImage && (
            <div className="mb-2">
              {imagePreview ? (
                <div className="relative w-full h-40 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={clearImage}
                    disabled={uploading}
                    className="absolute top-3 right-3 p-2 bg-[#081033]/60 hover:bg-[#081033]/80 text-white rounded-full backdrop-blur-md transition-colors border border-white/10"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="flex gap-3">
                  <label className="flex-1 flex flex-col items-center justify-center gap-2 h-24 bg-[#1a2b6d]/40 hover:bg-[#1a2b6d]/60 text-[#FFC531] rounded-2xl border border-white/10 border-dashed cursor-pointer transition-colors shadow-inner">
                    <Camera size={24} />
                    <span className="text-[10px] font-bold tracking-wider uppercase">Камера</span>
                    <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageChange} ref={fileInputRef} />
                  </label>
                  <label className="flex-1 flex flex-col items-center justify-center gap-2 h-24 bg-[#1a2b6d]/40 hover:bg-[#1a2b6d]/60 text-blue-200/80 rounded-2xl border border-white/10 border-dashed cursor-pointer transition-colors shadow-inner">
                    <ImageIcon size={24} />
                    <span className="text-[10px] font-bold tracking-wider uppercase">Галерея</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                  </label>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-3 shrink-0">
          <button
            onClick={onCancel}
            disabled={uploading}
            className="flex-1 py-3.5 rounded-2xl font-bold text-white bg-white/10 hover:bg-white/20 transition-colors disabled:opacity-50 border border-white/10"
          >
            Отмена
          </button>
          <button
            onClick={handleSubmit}
            disabled={!value.trim() || uploading}
            className="flex-1 py-3.5 rounded-2xl font-bold text-[#0d1b54] bg-[#FFC531] hover:opacity-90 disabled:opacity-50 disabled:grayscale transition-all flex justify-center items-center shadow-[0_0_15px_rgba(246,211,101,0.2)] active:scale-[0.98]"
          >
            {uploading ? <div className="w-5 h-5 border-2 border-[#0d1b54] border-t-transparent rounded-full animate-spin"></div> : 'Отправить'}
          </button>
        </div>
      </div>
    </div>
  );
}
