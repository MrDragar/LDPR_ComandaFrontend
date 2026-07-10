import { useState, FormEvent, useRef, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { Camera, Image as ImageIcon, X } from 'lucide-react';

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
      navigate('/profile');
    } catch (e) {
      console.error(e);
      alert('Ошибка при создании петиции');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 mt-2">Создать петицию</h1>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Заголовок</label>
          <input
            type="text"
            className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Коротко о проблеме"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Описание проблемы</label>
          <textarea
            className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px] resize-none"
            placeholder="Опишите проблему подробно..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Фотография проблемы</label>
          {imagePreview ? (
            <div className="relative w-full h-48 rounded-xl overflow-hidden border border-gray-200">
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={clearImage}
                className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-sm transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              {typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0) && (
                <label className="flex-1 flex flex-col items-center justify-center gap-2 h-24 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl border border-blue-200 border-dashed cursor-pointer transition-colors">
                  <Camera size={24} />
                  <span className="text-xs font-medium">Камера</span>
                  <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageChange} ref={fileInputRef} />
                </label>
              )}
              <label className="flex-1 flex flex-col items-center justify-center gap-2 h-24 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-xl border border-gray-200 border-dashed cursor-pointer transition-colors">
                <ImageIcon size={24} />
                <span className="text-xs font-medium">{typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0) ? 'Из галереи' : 'Выбрать файл'}</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
              </label>
            </div>
          )}
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl mt-6 transition-colors disabled:opacity-50"
        >
          {loading ? 'Создание...' : 'Опубликовать'}
        </button>
      </form>
    </div>
  );
}
