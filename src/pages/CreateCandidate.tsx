import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/client';
import { ArrowLeft } from 'lucide-react';

export default function CreateCandidate() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    user_id: '',
    source: 'tg',
    fio: '',
    region: '',
    photo_url: '',
    bio: '',
    topics: ''
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.user_id || !formData.fio || !formData.region) return;
    
    setLoading(true);
    try {
      await apiCall('/admin/candidates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: Number(formData.user_id),
          source: formData.source,
          fio: formData.fio,
          region: formData.region,
          photo_url: formData.photo_url || null,
          bio: formData.bio || null,
          topics: formData.topics ? formData.topics.split(',').map(t => t.trim()) : [],
          social_links: {}
        })
      });
      navigate(-1);
    } catch (e) {
      console.error(e);
      alert('Ошибка при создании кандидата');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="sticky top-0 z-20 bg-[#1a2b6d]/80 backdrop-blur-xl rounded-b-[32px] border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] p-4 flex items-center shrink-0 w-full mb-4">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 mr-2 text-white hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-bold text-white truncate">Назначить кандидата</h1>
      </div>

      <div className="p-4 max-w-md mx-auto w-full pb-24">
        <form onSubmit={handleSubmit} className="bg-[#1a2b6d]/60 backdrop-blur-md rounded-3xl shadow-lg border border-white/10 p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-blue-200/80 mb-2">ID пользователя</label>
            <input
              type="number"
              required
              className="w-full bg-[#081033]/50 border border-white/10 rounded-2xl p-3.5 text-sm text-white placeholder-blue-200/50 focus:ring-2 focus:ring-[#FFC531] outline-none shadow-inner transition-colors"
              value={formData.user_id}
              onChange={e => setFormData({...formData, user_id: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-200/80 mb-2">Платформа (source)</label>
            <select
              className="w-full bg-[#081033]/50 border border-white/10 rounded-2xl p-3.5 text-sm text-white focus:ring-2 focus:ring-[#FFC531] outline-none shadow-inner transition-colors"
              value={formData.source}
              onChange={e => setFormData({...formData, source: e.target.value})}
            >
              <option value="tg">Telegram</option>
              <option value="vk">ВКонтакте</option>
              <option value="max">Max</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-200/80 mb-2">ФИО</label>
            <input
              type="text"
              required
              className="w-full bg-[#081033]/50 border border-white/10 rounded-2xl p-3.5 text-sm text-white placeholder-blue-200/50 focus:ring-2 focus:ring-[#FFC531] outline-none shadow-inner transition-colors"
              value={formData.fio}
              onChange={e => setFormData({...formData, fio: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-200/80 mb-2">Регион</label>
            <input
              type="text"
              required
              className="w-full bg-[#081033]/50 border border-white/10 rounded-2xl p-3.5 text-sm text-white placeholder-blue-200/50 focus:ring-2 focus:ring-[#FFC531] outline-none shadow-inner transition-colors"
              value={formData.region}
              onChange={e => setFormData({...formData, region: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-200/80 mb-2">Темы (через запятую)</label>
            <input
              type="text"
              className="w-full bg-[#081033]/50 border border-white/10 rounded-2xl p-3.5 text-sm text-white placeholder-blue-200/50 focus:ring-2 focus:ring-[#FFC531] outline-none shadow-inner transition-colors"
              value={formData.topics}
              placeholder="Экология, Дороги"
              onChange={e => setFormData({...formData, topics: e.target.value})}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#FFC531] hover:opacity-90 text-[#0d1b54] font-bold py-4 rounded-2xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:grayscale mt-4 shadow-[0_0_15px_rgba(246,211,101,0.2)]"
          >
            {loading ? 'Создание...' : 'Назначить'}
          </button>
        </form>
      </div>
    </div>
  );
}
