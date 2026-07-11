import { useState, FormEvent, useRef, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { Camera, Image as ImageIcon, X, ArrowLeft } from 'lucide-react';

export default function CreatePetition() {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const scope = (user?.role === 'Сотрудник ЦА' || user?.role === 'Координатор РО') ? 'federal' : 'region';

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;
    
    setLoading(true);
    try {
      let imageUrl = null;
      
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

      await apiCall('/petitions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, scope, image_url: imageUrl })
      });
      navigate(-1);
    } catch (e) {
      console.error(e);
      alert('Ошибка при создании петиции');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full w-full flex flex-col relative overflow-y-auto overflow-x-hidden pb-24">
      <div className="bg-[#1a2b6d]/80 backdrop-blur-xl rounded-b-[32px] border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] px-4 pt-4 pb-4 mb-6 flex items-center w-full shrink-0 relative z-20">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 mr-2 text-white hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-white tracking-tight">Создать петицию</h1>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4 px-4 flex-1">
        <div>
          <label className="block text-sm font-medium text-blue-200/80 mb-2">Заголовок</label>
          <input
            type="text"
            className="w-full bg-[#081033]/50 border border-white/10 rounded-2xl px-4 py-3.5 text-sm text-white placeholder-blue-200/50 focus:outline-none focus:border-[#FFC531] transition-colors shadow-inner"
            placeholder="Коротко о проблеме"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-blue-200/80 mb-2">Описание проблемы</label>
          <textarea
            className="w-full bg-[#081033]/50 border border-white/10 rounded-2xl px-4 py-3.5 text-sm text-white placeholder-blue-200/50 focus:outline-none focus:border-[#FFC531] min-h-[140px] resize-none transition-colors shadow-inner"
            placeholder="Опишите проблему подробно..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-blue-200/80 mb-2">Фотография проблемы</label>
          {imagePreview ? (
            <div className="relative w-full h-48 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={clearImage}
                className="absolute top-3 right-3 p-2 bg-[#081033]/60 hover:bg-[#081033]/80 text-white rounded-full backdrop-blur-md transition-colors border border-white/10"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <div className="flex gap-3">
              {typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0) && (
                <label className="flex-1 flex flex-col items-center justify-center gap-2 h-28 bg-[#1a2b6d]/40 hover:bg-[#1a2b6d]/60 text-[#FFC531] rounded-2xl border border-white/10 border-dashed cursor-pointer transition-colors shadow-inner">
                  <Camera size={28} />
                  <span className="text-xs font-bold tracking-wider uppercase">Камера</span>
                  <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageChange} ref={fileInputRef} />
                </label>
              )}
              <label className="flex-1 flex flex-col items-center justify-center gap-2 h-28 bg-[#1a2b6d]/40 hover:bg-[#1a2b6d]/60 text-blue-200/80 rounded-2xl border border-white/10 border-dashed cursor-pointer transition-colors shadow-inner">
                <ImageIcon size={28} />
                <span className="text-xs font-bold tracking-wider uppercase">{typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0) ? 'Из галереи' : 'Выбрать файл'}</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
              </label>
            </div>
          )}
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#FFC531] hover:opacity-90 text-[#0d1b54] font-bold py-4 px-4 rounded-2xl mt-8 transition-all active:scale-[0.98] disabled:opacity-50 disabled:grayscale shadow-[0_0_20px_rgba(246,211,101,0.2)]"
        >
          {loading ? 'Создание...' : 'Опубликовать'}
        </button>
      </form>
    </div>
  );
}
