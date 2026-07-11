import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../api/client';
import { Petition } from '../types';
import { Check, X, ArrowLeft, Filter, MapPin } from 'lucide-react';
import { SCOPE_LABELS } from '../utils/format';
import { PetitionModal } from '../components/PetitionModal';
import clsx from 'clsx';

export default function Moderation() {
  const navigate = useNavigate();
  const [petitions, setPetitions] = useState<Petition[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeRejectPetition, setActiveRejectPetition] = useState<Petition | null>(null);
  const [activeApprovePetition, setActiveApprovePetition] = useState<Petition | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [selectedPetition, setSelectedPetition] = useState<Petition | null>(null);

  const [filterFederal, setFilterFederal] = useState(true);
  const [filterRegional, setFilterRegional] = useState(true);
  const [isRegionModalOpen, setIsRegionModalOpen] = useState(false);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [regionSearch, setRegionSearch] = useState('');

  useEffect(() => {
    fetchPetitions();
  }, []);

  const fetchPetitions = async () => {
    try {
      const res = await apiCall<{items: Petition[]}>('/petitions?status=moderation&limit=100');
      const items = res.items || [];
      setPetitions(items);
      const regions = Array.from(new Set<string>(items.map(p => p.region || 'Без региона'))).sort();
      setSelectedRegions(regions);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!activeApprovePetition) return;
    const id = activeApprovePetition.id;
    setActiveApprovePetition(null);
    try {
      await apiCall(`/admin/petitions/${id}/approve`, { method: 'POST' });
      setPetitions(prev => prev.filter(p => p.id !== id));
    } catch (e) {
      console.error('Ошибка при одобрении', e);
    }
  };

  const handleReject = async () => {
    if (!activeRejectPetition) return;
    if (!rejectReason.trim()) return;
    const id = activeRejectPetition.id;
    setActiveRejectPetition(null);
    setRejectReason('');
    try {
      await apiCall(`/admin/petitions/${id}/reject`, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: rejectReason })
      });
      setPetitions(prev => prev.filter(p => p.id !== id));
    } catch (e) {
      console.error('Ошибка при отклонении', e);
    }
  };

  // Regions list based on all petitions
  const availableRegions = Array.from(new Set<string>(petitions.map(p => p.region || 'Без региона'))).sort();
  
  // Counts per region for the modal
  const regionCounts = petitions.reduce((acc, p) => {
    const reg = p.region || 'Без региона';
    acc[reg] = (acc[reg] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const filteredRegions = availableRegions.filter(r => r.toLowerCase().includes(regionSearch.toLowerCase()));

  // Filter petitions
  const filteredPetitions = petitions.filter(p => {
    if (p.scope === 'federal' && !filterFederal) return false;
    if (p.scope === 'region' && !filterRegional) return false;
    
    if (selectedRegions.length > 0) {
      const reg = p.region || 'Без региона';
      if (!selectedRegions.includes(reg)) return false;
    }
    
    return true;
  });

  const toggleRegion = (region: string) => {
    setSelectedRegions(prev => 
      prev.includes(region) ? prev.filter(r => r !== region) : [...prev, region]
    );
  };

  const selectAllRegions = () => setSelectedRegions(availableRegions);
  const clearRegions = () => setSelectedRegions([]);

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FFC531]"></div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto relative min-h-screen flex flex-col">
      <div className="bg-[#1a2b6d]/80 backdrop-blur-xl rounded-b-[32px] border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] p-4 mb-4 shrink-0 w-full relative z-10">
        <div className="flex items-center mb-4">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 mr-2 text-white hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold text-white mr-3">Модерация петиций</h1>
          
          <div className="bg-[#FFC531] text-[#0d1b54] px-2.5 py-0.5 rounded-full text-sm font-bold min-w-[24px] text-center flex items-center justify-center">
            {filteredPetitions.length}
          </div>
        </div>

        <div className="h-px w-full bg-white/10 my-4"></div>

        {/* Filters */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <button 
              onClick={() => setFilterFederal(!filterFederal)}
              className={clsx(
                "flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all border",
                filterFederal 
                  ? "bg-[#FFC531] border-transparent text-[#0d1b54] shadow-md shadow-[#FFC531]/20" 
                  : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"
              )}
            >
              Федеральная
            </button>
            <button 
              onClick={() => setFilterRegional(!filterRegional)}
              className={clsx(
                "flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all border",
                filterRegional 
                  ? "bg-[#FFC531] border-transparent text-[#0d1b54] shadow-md shadow-[#FFC531]/20" 
                  : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"
              )}
            >
              Региональная
            </button>
          </div>
          
          <button 
            onClick={() => setIsRegionModalOpen(true)}
            className="w-full flex items-center justify-between bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-4 py-3 transition-colors"
          >
            <span className={selectedRegions.length > 0 ? "text-white" : "text-blue-200/60"}>
              {selectedRegions.length === 0 
                ? "Все регионы" 
                : selectedRegions.length === availableRegions.length
                  ? "Выбраны все регионы"
                  : `Выбрано регионов: ${selectedRegions.length}`}
            </span>
            <Filter size={16} className="text-blue-200/60" />
          </button>
        </div>
      </div>

      {filteredPetitions.length === 0 ? (
        <p className="text-center text-blue-200/80 py-8 flex-1">Нет петиций для модерации</p>
      ) : (
        <div className="space-y-4 px-4 w-full pb-[100px]">
          {filteredPetitions.map(p => (
            <div key={p.id} className="bg-[#1a2b6d]/60 backdrop-blur-md rounded-2xl shadow-lg border border-white/10 p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="uppercase text-[10px] w-max font-bold text-[#0d1b54] bg-[#FFC531] px-3 py-1 rounded-full shadow-sm">
                  {SCOPE_LABELS[p.scope] || p.scope}
                </span>
                <div className="text-xs text-blue-200/80 bg-white/5 px-2.5 py-1 rounded-full border border-white/5 flex items-center gap-1.5 w-max">
                  <MapPin size={12} />
                  <span>{p.region || 'Без региона'}</span>
                </div>
              </div>
              
              <h3 
                className="font-bold text-white mb-3 cursor-pointer hover:text-[#FFC531] transition-colors"
                onClick={() => setSelectedPetition(p)}
              >
                {p.title}
              </h3>
              
              <p className="text-sm text-blue-200/80 mb-5 line-clamp-3">{p.description}</p>
              
              {p.image_url && (
                <img src={p.image_url} alt="" className="w-full h-32 object-cover rounded-xl mb-5 border border-white/10" />
              )}
              
              <div className="h-px w-full bg-white/10 my-4"></div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setActiveApprovePetition(p)}
                  className="flex-1 bg-green-600 hover:bg-green-500 text-white py-2.5 rounded-xl text-sm font-bold flex justify-center items-center gap-2 transition-colors border border-green-400/20 active:scale-[0.98]"
                >
                  <Check size={18} strokeWidth={2.5} /> Одобрить
                </button>
                <button 
                  onClick={() => setActiveRejectPetition(p)}
                  className="flex-1 bg-[#b91c1c] hover:bg-[#991b1b] text-white py-2.5 rounded-xl text-sm font-bold flex justify-center items-center gap-2 transition-colors border border-[#b91c1c]/20 active:scale-[0.98]"
                >
                  <X size={18} strokeWidth={2.5} /> Отклонить
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Region Selector Modal */}
      {isRegionModalOpen && (
        <div className="fixed inset-0 bg-[#081033]/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-[#11236B] w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90dvh] border border-white/10">
            <div className="flex items-center justify-between p-5 border-b border-white/10 shrink-0 bg-[#1a2b6d]/80 backdrop-blur-md rounded-t-[32px]">
              <h2 className="text-xl font-bold text-white">Выберите регионы</h2>
              <button onClick={() => setIsRegionModalOpen(false)} className="p-2 text-white/50 hover:text-white rounded-full bg-white/5 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-4 flex gap-3 shrink-0 border-b border-white/5 bg-[#1a2b6d]/40">
              <button onClick={selectAllRegions} className="flex-1 py-2.5 text-sm font-bold text-[#FFC531] bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
                Выбрать все
              </button>
              <button onClick={clearRegions} className="flex-1 py-2.5 text-sm font-bold text-white/60 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
                Снять все
              </button>
            </div>
            
            <div className="p-5 shrink-0 bg-[#1a2b6d]/20">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Поиск по названию..." 
                  value={regionSearch}
                  onChange={e => setRegionSearch(e.target.value)}
                  className="w-full bg-[#081033]/50 border border-white/10 rounded-2xl py-3.5 pl-11 pr-4 text-white placeholder-blue-200/50 outline-none focus:border-[#FFC531]/50 shadow-inner"
                />
                <Filter size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-200/50" />
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto  p-3 space-y-1">
              {filteredRegions.length === 0 ? (
                <p className="text-center text-blue-200/60 py-8">Не найдено</p>
              ) : (
                filteredRegions.map(region => (
                  <label key={region} className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-white/5 cursor-pointer transition-colors border border-transparent hover:border-white/5">
                    <div className="flex items-center gap-3">
                      <div className={clsx(
                        "w-6 h-6 rounded-md flex items-center justify-center transition-all border",
                        selectedRegions.includes(region) ? "bg-[#FFC531] border-[#FFC531] text-[#0d1b54] shadow-sm shadow-[#FFC531]/30" : "bg-[#1a2b6d] border-white/20"
                      )}>
                        {selectedRegions.includes(region) && <Check size={16} strokeWidth={3} />}
                      </div>
                      <span className="text-white text-sm font-medium">{region}</span>
                    </div>
                    <div className="bg-white/10 text-blue-200/80 text-xs font-bold px-2.5 py-1 rounded-full">
                      {regionCounts[region]}
                    </div>
                  </label>
                ))
              )}
            </div>
            
            <div className="p-5 border-t border-white/10 shrink-0 bg-[#1a2b6d]/80 backdrop-blur-md rounded-b-[32px]">
              <button 
                onClick={() => setIsRegionModalOpen(false)}
                className="w-full py-4 rounded-2xl font-bold text-[#0d1b54] bg-[#FFC531] shadow-lg shadow-[#FFC531]/20 active:scale-[0.98] transition-all"
              >
                Применить ({selectedRegions.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {activeRejectPetition && (
        <div className="fixed inset-0 bg-[#081033]/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-[#11236B] w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90dvh] border border-white/10">
            <div className="flex items-center justify-between p-5 border-b border-white/10 shrink-0 bg-[#1a2b6d]/80 backdrop-blur-md rounded-t-[32px]">
              <h2 className="text-xl font-bold text-white">Удаление петиции</h2>
              <button onClick={() => { setActiveRejectPetition(null); setRejectReason(''); }} className="p-2 text-white/50 hover:text-white rounded-full bg-white/5 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto ">
              <div className="bg-[#1a2b6d]/60 rounded-2xl border border-white/10 p-5 mb-6 shadow-inner">
                <div className="flex items-center gap-2 mb-3">
                  <span className="uppercase text-[10px] w-max font-bold text-[#0d1b54] bg-[#FFC531] px-2.5 py-1 rounded-full shadow-sm">
                    {SCOPE_LABELS[activeRejectPetition.scope] || activeRejectPetition.scope}
                  </span>
                  <span className="text-xs font-medium text-blue-200/80 bg-white/5 px-2.5 py-1 rounded-full">{activeRejectPetition.region || 'Без региона'}</span>
                </div>
                <h3 className="font-bold text-white text-base mb-2 leading-tight">{activeRejectPetition.title}</h3>
                <p className="text-sm text-blue-200/70">{activeRejectPetition.description}</p>
              </div>

              <p className="text-white font-medium mb-4 text-center text-sm">
                Вы уверены, что хотите отклонить эту петицию?<br/><span className="text-blue-200/60 font-normal">Пожалуйста, укажите причину отклонения ниже.</span>
              </p>
              
              <textarea
                autoFocus
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Причина отклонения..."
                className="w-full bg-[#081033]/50 border border-white/10 rounded-2xl p-4 text-white placeholder-blue-200/50 focus:border-[#b91c1c]/50 outline-none min-h-[120px] resize-none shadow-inner"
              />
            </div>
            
            <div className="p-5 border-t border-white/10 shrink-0 space-y-3 bg-[#1a2b6d]/80 backdrop-blur-md rounded-b-[32px]">
              <button 
                onClick={handleReject}
                disabled={!rejectReason.trim()}
                className="w-full py-3.5 rounded-2xl font-bold text-white bg-[#b91c1c] hover:bg-[#991b1b] disabled:opacity-50 disabled:hover:bg-[#b91c1c] transition-all flex justify-center items-center active:scale-[0.98] shadow-lg shadow-[#b91c1c]/20"
              >
                Удалить
              </button>
              <button 
                onClick={() => { setActiveRejectPetition(null); setRejectReason(''); }}
                className="w-full py-3.5 rounded-2xl font-bold text-white bg-white/5 hover:bg-white/10 transition-colors border border-white/10 active:scale-[0.98]"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approve Modal */}
      {activeApprovePetition && (
        <div className="fixed inset-0 bg-[#081033]/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-[#11236B] w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90dvh] border border-white/10">
            <div className="flex items-center justify-between p-5 border-b border-white/10 shrink-0 bg-[#1a2b6d]/80 backdrop-blur-md rounded-t-[32px]">
              <h2 className="text-xl font-bold text-white">Одобрение петиции</h2>
              <button onClick={() => setActiveApprovePetition(null)} className="p-2 text-white/50 hover:text-white rounded-full bg-white/5 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto  flex flex-col justify-center">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center border border-green-500/30">
                  <Check className="w-8 h-8 text-green-400" strokeWidth={3} />
                </div>
              </div>
              
              <p className="text-white text-xl font-bold text-center mb-2">
                Одобрить заявку?
              </p>
              <p className="text-blue-200/70 text-sm text-center mb-6 leading-relaxed">
                Вы уверены, что хотите одобрить эту петицию?<br/>Пожалуйста, проверьте данные перед подтверждением.
              </p>

              <div className="bg-[#1a2b6d]/60 rounded-2xl border border-white/10 p-5 shadow-inner">
                <div className="flex items-center gap-2 mb-3">
                  <span className="uppercase text-[10px] w-max font-bold text-[#0d1b54] bg-[#FFC531] px-2.5 py-1 rounded-full shadow-sm">
                    {SCOPE_LABELS[activeApprovePetition.scope] || activeApprovePetition.scope}
                  </span>
                  <span className="text-xs font-medium text-blue-200/80 bg-white/5 px-2.5 py-1 rounded-full">{activeApprovePetition.region || 'Без региона'}</span>
                </div>
                <h3 className="font-bold text-white text-base mb-2 leading-tight">{activeApprovePetition.title}</h3>
                <p className="text-sm text-blue-200/70">{activeApprovePetition.description}</p>
              </div>
            </div>
            
            <div className="p-5 border-t border-white/10 shrink-0 space-y-3 bg-[#1a2b6d]/80 backdrop-blur-md rounded-b-[32px]">
              <button 
                onClick={handleApprove}
                className="w-full py-3.5 rounded-2xl font-bold text-white bg-green-600 hover:bg-green-500 transition-all flex justify-center items-center active:scale-[0.98] shadow-lg shadow-green-500/20"
              >
                Одобрить
              </button>
              <button 
                onClick={() => setActiveApprovePetition(null)}
                className="w-full py-3.5 rounded-2xl font-bold text-white bg-white/5 hover:bg-white/10 transition-colors border border-white/10 active:scale-[0.98]"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      <PetitionModal
        petition={selectedPetition}
        isOpen={selectedPetition !== null}
        onClose={() => setSelectedPetition(null)}
      />
    </div>
  );
}
