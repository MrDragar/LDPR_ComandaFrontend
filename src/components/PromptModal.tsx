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
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl flex flex-col max-h-[90vh]">
        <h3 className="text-lg font-bold text-gray-900 mb-4 shrink-0">{title}</h3>
        
        <div className="overflow-y-auto flex-1 mb-4">
          <textarea
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px] resize-none mb-4"
          />

          {allowImage && (
            <div className="mb-2">
              {imagePreview ? (
                <div className="relative w-full h-40 rounded-xl overflow-hidden border border-gray-200">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={clearImage}
                    disabled={uploading}
                    className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-sm transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <label className="flex-1 flex flex-col items-center justify-center gap-2 h-20 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl border border-blue-200 border-dashed cursor-pointer transition-colors">
                    <Camera size={20} />
                    <span className="text-xs font-medium">Камера</span>
                    <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageChange} ref={fileInputRef} />
                  </label>
                  <label className="flex-1 flex flex-col items-center justify-center gap-2 h-20 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-xl border border-gray-200 border-dashed cursor-pointer transition-colors">
                    <ImageIcon size={20} />
                    <span className="text-xs font-medium">Галерея</span>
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
            className="flex-1 py-2.5 rounded-xl font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Отмена
          </button>
          <button
            onClick={handleSubmit}
            disabled={!value.trim() || uploading}
            className="flex-1 py-2.5 rounded-xl font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 transition-colors flex justify-center items-center"
          >
            {uploading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Отправить'}
          </button>
        </div>
      </div>
    </div>
  );
}
