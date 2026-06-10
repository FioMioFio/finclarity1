import { useState } from 'react';
import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  // Стейт для управления показом модального окна Pro
  const [showProModal, setShowProModal] = useState(false);

  const menuItems = [
    { path: '/dashboard', label: 'Панель', icon: 'dashboard' },
    { path: '/analytics', label: 'Аналитика', icon: 'insights' },
    { path: '/transactions', label: 'Транзакции', icon: 'receipt_long' },
    { path: '/budget', label: 'Бюджет', icon: 'savings' },
    { path: '/security', label: 'Безопасность', icon: 'security' },
  ];

  return (
    <aside className="h-screen w-64 fixed left-0 top-0 bg-[#0e0e0e] flex flex-col py-4 px-4 border-r border-[#464555] z-50 hidden md:flex">
      {/* Логотип */}
      <div className="mb-10 px-2 flex items-center gap-3">
        <div className="w-10 h-10 bg-[#4f46e5] rounded-lg flex items-center justify-center text-[#dad7ff]">
          <span className="material-symbols-outlined">account_balance</span>
        </div>
        <div className="text-left">
          <h1 className="text-xl font-bold text-[#c3c0ff] !my-0 tracking-tight font-heading">FinClarity</h1>
          <p className="text-xs text-[#c7c4d8] opacity-70">Финансовая свобода</p>
        </div>
      </div>

      {/* Навигация */}
      <nav className="flex-1 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-sm font-medium ${
                isActive 
                  ? 'text-[#c3c0ff] bg-[#201f1f] font-bold' 
                  : 'text-[#c7c4d8] hover:bg-[#1c1b1b]'
              }`
            }
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Блок перехода на Pro */}
      <div className="mt-auto pt-6 border-t border-[#464555] space-y-2 text-left">
        <div className="bg-[#2a2a2a] p-4 rounded-xl mb-4">
          <p className="text-xs font-bold text-[#e5e2e1] mb-1">Перейти на Pro</p>
          <p className="text-[10px] text-[#c7c4d8] mb-3">Получите глубокую аналитику и прогнозы.</p>
          {/* ИСПРАВЛЕНО: Теперь кнопка открывает модалку */}
          <button 
            onClick={() => setShowProModal(true)}
            className="w-full py-2 bg-[#4f46e5] text-[#dad7ff] rounded-lg text-xs font-bold hover:brightness-110 transition-all"
          >
            Узнать больше
          </button>
        </div>
        <NavLink to="/auth" className="flex items-center gap-3 px-4 py-2 text-[#c7c4d8] hover:text-[#ffb4ab] transition-colors text-sm">
          <span className="material-symbols-outlined">logout</span>
          <span>Выйти</span>
        </NavLink>
      </div>

      {/* ИНТЕРАКТИВНОЕ МОДАЛЬНОЕ ОКНО PRO ВЕРСИИ */}
      {showProModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-[#1c1b1b] border border-[#464555] rounded-2xl p-8 w-full max-w-md shadow-2xl text-left relative overflow-hidden group">
            {/* Световой эффект на фоне модалки */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#4f46e5]/20 blur-[64px] rounded-full pointer-events-none"></div>
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 bg-[#c3c0ff]/10 text-[#c3c0ff] rounded-xl flex items-center justify-center">
                  <span className="material-symbols-outlined text-2xl">auto_awesome</span>
                </div>
                <button 
                  onClick={() => setShowProModal(false)}
                  className="text-[#918fa1] hover:text-white transition-colors bg-transparent border-none p-0 flex items-center"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <h3 className="text-xl font-heading font-bold text-white mb-2">FinClarity Premium Pro</h3>
              <p className="text-xs text-[#9ca3af] mb-6">Разблокируйте полный потенциал управления капиталом с помощью искусственного интеллекта.</p>

              {/* Список преимуществ */}
              <div className="space-y-4 mb-8">
                <div className="flex gap-3 text-sm">
                  <span className="material-symbols-outlined text-[#4edea3] text-sm mt-0.5">check_circle</span>
                  <p className="text-[#e5e2e1] text-xs">Предиктивные прогнозы накоплений от ИИ-модуля</p>
                </div>
                <div className="flex gap-3 text-sm">
                  <span className="material-symbols-outlined text-[#4edea3] text-sm mt-0.5">check_circle</span>
                  <p className="text-[#e5e2e1] text-xs">Безлимитное создание банковских счетов и кошельков</p>
                </div>
                <div className="flex gap-3 text-sm">
                  <span className="material-symbols-outlined text-[#4edea3] text-sm mt-0.5">check_circle</span>
                  <p className="text-[#e5e2e1] text-xs">Экспорт отчетов в PDF, Excel и CSV в один клик</p>
                </div>
                <div className="flex gap-3 text-sm">
                  <span className="material-symbols-outlined text-[#4edea3] text-sm mt-0.5">check_circle</span>
                  <p className="text-[#e5e2e1] text-xs">Умные уведомления о критическом перерасходе лимитов</p>
                </div>
              </div>

              {/* Стоимость и кнопка действия */}
              <div className="bg-[#0e0e0e] p-4 rounded-xl mb-6 flex justify-between items-center border border-[#464555]/40">
                <div>
                  <p className="text-[10px] font-mono text-[#9ca3af] uppercase tracking-wider">Подписка Plus</p>
                  <p className="text-lg font-bold text-white">499 ₽ <span className="text-xs text-[#9ca3af] font-normal">/ месяц</span></p>
                </div>
                <span className="text-[10px] font-mono bg-[#4edea3]/20 text-[#4edea3] px-2 py-0.5 rounded uppercase font-bold">Скидка 20%</span>
              </div>

              <button 
                onClick={() => {
                  alert('Спасибо! Демонстрационный режим: интеграция платежного шлюза будет доступна после подключения бэкенда.');
                  setShowProModal(false);
                }}
                className="w-full py-3.5 bg-[#4f46e5] text-[#dad7ff] font-bold rounded-xl shadow-lg hover:brightness-110 active:scale-[0.98] transition-all text-xs uppercase tracking-wider"
              >
                Оформить Pro-доступ
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}