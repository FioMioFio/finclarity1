import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Header() {
  const navigate = useNavigate();
  
  // Стейты для выпадающих окон
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Стейт для кастомной аватарки (изначально null)
  const [avatar, setAvatar] = useState<string | null>(() => {
    return localStorage.getItem('finclarity_avatar');
  });

  // Рефы для закрытия панелей при клике мимо
  const notifRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowSettings(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Функция обработки загрузки новой аватарки
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Проверяем размер файла (ограничим 2MB для localStorage)
      if (file.size > 2 * 1024 * 1024) {
        alert('Файл слишком большой! Выберите картинку размером до 2 МБ.');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setAvatar(base64String);
        localStorage.setItem('finclarity_avatar', base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  // Метод для удаления аватарки и возврата к дефолтной
  const handleResetAvatar = () => {
    setAvatar(null);
    localStorage.removeItem('finclarity_avatar');
    setShowSettings(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 md:left-64 h-16 bg-[#131313]/80 backdrop-blur-md border-b border-[#464555]/30 z-40 flex justify-between items-center px-4 md:px-10">
      
      {/* Скрытый инпут для выбора файла */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleAvatarChange} 
        accept="image/*" 
        className="hidden" 
      />

      {/* Левая часть: Поиск */}
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-full max-w-md hidden md:block">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#918fa1]">search</span>
          <input 
            type="text" 
            className="w-full bg-[#0e0e0e] border border-[#464555] rounded-full py-2 pl-10 pr-4 text-sm text-[#e5e2e1] outline-none focus:border-[#c3c0ff] transition-all" 
            placeholder="Быстрый поиск по системе..." 
          />
        </div>
      </div>

      {/* Правая часть: Управление */}
      <div className="flex items-center gap-2 md:gap-4 relative">
        
        <button 
          onClick={() => navigate('/transactions')} 
          className="bg-[#c3c0ff] text-[#1d00a5] px-4 md:px-6 py-2 rounded-full text-xs font-bold hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
        >
          <span className="material-symbols-outlined !text-sm">add</span>
          <span className="hidden sm:inline">Добавить</span>
        </button>

        {/* БЛОК УВЕДОМЛЕНИЙ */}
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => { setShowNotifications(!showNotifications); setShowSettings(false); }}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-colors bg-transparent border-none p-0 ${showNotifications ? 'text-[#c3c0ff] bg-[#201f1f]' : 'text-[#c7c4d8] hover:text-[#c3c0ff]'}`}
          >
            <span className="material-symbols-outlined relative">
              notifications
              <span className="absolute top-0 right-0.5 w-2 h-2 bg-[#ffb4ab] rounded-full"></span>
            </span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-[#1c1b1b] border border-[#464555] rounded-xl shadow-2xl p-4 text-left z-50 animate-fadeIn">
              <div className="flex justify-between items-center mb-3 pb-2 border-b border-[#464555]/40">
                <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">Уведомления</h4>
                <span className="text-[10px] text-[#4edea3] bg-[#4edea3]/10 px-2 py-0.5 rounded">Новое</span>
              </div>
              <div className="space-y-3">
                <div className="p-2 bg-[#0e0e0e]/50 rounded-lg border border-[#464555]/20 cursor-pointer hover:bg-[#0e0e0e] transition-colors">
                  <p className="text-xs font-bold text-[#e5e2e1]">Критический лимит превышен</p>
                  <p className="text-[11px] text-[#9ca3af] mt-0.5">В категории «Продукты» зафиксирован перерасход бюджета на 4 200 ₽.</p>
                  <span className="text-[9px] font-mono text-[#c7c4d8]/50 block mt-1">15 минут назад</span>
                </div>
                <div className="p-2 bg-[#0e0e0e]/20 rounded-lg cursor-pointer hover:bg-[#0e0e0e] transition-colors">
                  <p className="text-xs font-bold text-[#e5e2e1]">Успешная синхронизация</p>
                  <p className="text-[11px] text-[#9ca3af] mt-0.5">Все локальные кошельки синхронизированы с кэшем FinClarity Precision.</p>
                  <span className="text-[9px] font-mono text-[#c7c4d8]/50 block mt-1">2 часа назад</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* БЛОК НАСТРОЕК */}
        <div className="relative" ref={settingsRef}>
          <button 
            onClick={() => { setShowSettings(!showSettings); setShowNotifications(false); }}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-colors bg-transparent border-none p-0 ${showSettings ? 'text-[#c3c0ff] bg-[#201f1f]' : 'text-[#c7c4d8] hover:text-[#c3c0ff]'}`}
          >
            <span className="material-symbols-outlined">settings</span>
          </button>

          {showSettings && (
            <div className="absolute right-0 mt-2 w-64 bg-[#1c1b1b] border border-[#464555] rounded-xl shadow-2xl p-4 text-left z-50 animate-fadeIn">
              <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-3 pb-2 border-b border-[#464555]/40">Быстрые настройки</h4>
              <div className="space-y-1">
                <button onClick={() => alert('Демо-режим: Валюта по умолчанию зафиксирована в рублях РФ (₽).')} className="w-full text-left px-3 py-2 text-xs text-[#e5e2e1] hover:bg-[#2a2a2a] rounded-lg transition-colors flex items-center justify-between bg-transparent border-none">
                  <span>Основная валюта</span>
                  <span className="font-bold text-[#c3c0ff]">RUB (₽)</span>
                </button>
                <button onClick={() => alert('В дипломном протоколе по умолчанию включена Premium-тема «Глубокий Аметист».')} className="w-full text-left px-3 py-2 text-xs text-[#e5e2e1] hover:bg-[#2a2a2a] rounded-lg transition-colors flex items-center justify-between bg-transparent border-none">
                  <span>Тема интерфейса</span>
                  <span className="font-bold text-[#c3c0ff]">Dark Premium</span>
                </button>
                
                {/* Новая кнопка сброса только аватарки, если она установлена */}
                {avatar && (
                  <button onClick={handleResetAvatar} className="w-full text-left px-3 py-2 text-xs text-[#9ca3af] hover:bg-[#2a2a2a] rounded-lg transition-colors flex items-center gap-2 bg-transparent border-none">
                    <span className="material-symbols-outlined !text-sm">no_accounts</span>
                    <span>Удалить мою аватарку</span>
                  </button>
                )}

                <div className="border-t border-[#464555]/40 my-2 pt-2"></div>
                <button onClick={() => { localStorage.clear(); window.location.reload(); }} className="w-full text-left px-3 py-2 text-xs text-[#ffb4ab] hover:bg-[#690005]/20 rounded-lg transition-colors flex items-center gap-2 bg-transparent border-none">
                  <span className="material-symbols-outlined !text-sm">delete_forever</span>
                  <span>Сбросить локальную БД</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ИНТЕРАКТИВНАЯ КАРТОЧКА АВАТАРКИ */}
        <div 
          onClick={() => fileInputRef.current?.click()}
          title="Нажмите, чтобы загрузить свою аватарку"
          className="w-10 h-10 rounded-full bg-[#1c1b1b] overflow-hidden border border-[#c3c0ff]/40 flex items-center justify-center cursor-pointer hover:border-[#c3c0ff] hover:scale-105 transition-all shadow-md group relative"
        >
          {avatar ? (
            // Если аватарка загружена пользователем — выводим изображение
            <img src={avatar} alt="User Avatar" className="w-full h-full object-cover" />
          ) : (
            // Дефолтная иконка-заглушка
            <span className="material-symbols-outlined text-[#c3c0ff] text-xl transition-opacity group-hover:opacity-40">account_circle</span>
          )}

          {/* Легкий оверлей при наведении для UX */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
            <span className="material-symbols-outlined text-white !text-xs">upload</span>
          </div>
        </div>

      </div>
    </header>
  );
}