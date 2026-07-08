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
      navigate('/candidates');
    } catch (e) {
      console.error(e);
      alert('Ошибка при создании кандидата');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-y-auto">
      <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center z-10">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="ml-2 text-lg font-bold text-gray-900 truncate">Назначить кандидата</h1>
      </div>

      <div className="p-4 max-w-md mx-auto w-full pb-24">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ID пользователя</label>
            <input
              type="number"
              required
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.user_id}
              onChange={e => setFormData({...formData, user_id: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Платформа (source)</label>
            <select
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.source}
              onChange={e => setFormData({...formData, source: e.target.value})}
            >
              <option value="tg">Telegram</option>
              <option value="vk">ВКонтакте</option>
              <option value="max">Max</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ФИО</label>
            <input
              type="text"
              required
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.fio}
              onChange={e => setFormData({...formData, fio: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Регион</label>
            <input
              type="text"
              required
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.region}
              onChange={e => setFormData({...formData, region: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Темы (через запятую)</label>
            <input
              type="text"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.topics}
              placeholder="Экология, Дороги"
              onChange={e => setFormData({...formData, topics: e.target.value})}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-colors disabled:opacity-50 mt-2"
          >
            {loading ? 'Создание...' : 'Назначить'}
          </button>
        </form>
      </div>
    </div>
  );
}
