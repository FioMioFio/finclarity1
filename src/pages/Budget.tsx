import { useState, useMemo, useEffect } from 'react';
import { api } from '../api/api';

// Обновленный интерфейс: теперь привязываемся к реальному ID категории из базы
interface BudgetLimit {
  id: string;
  categoryId: string;
  categoryName: string;
  limitAmount: number;
}

export default function Budget() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  // Лимиты храним локально
  const [budgets, setBudgets] = useState<BudgetLimit[]>(() => {
    const saved = localStorage.getItem('finclarity_budgets');
    return saved ? JSON.parse(saved) : [];
  });

  const [showModal, setShowModal] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [limitAmount, setLimitAmount] = useState('');

  useEffect(() => {
    localStorage.setItem('finclarity_budgets', JSON.stringify(budgets));
  }, [budgets]);

  // Загружаем данные из БД
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [transRes, catRes] = await Promise.all([
          api.get('/transactions'),
          api.get('/categories')
        ]);
        setTransactions(transRes.data);
        setCategories(catRes.data);

        // Ставим первую категорию расходов по умолчанию для модалки
        const expenseCats = catRes.data.filter((c: any) => !c.isIncome);
        if (expenseCats.length > 0) {
          setSelectedCategoryId(expenseCats[0].id);
        }
      } catch (err) {
        console.error("Ошибка загрузки данных из БД", err);
      }
    };

    fetchData();
  }, []);

  // АВТОМАТИЧЕСКИЙ РАСЧЕТ ТРАТ (Теперь строго по ID)
  const categoryExpenses = useMemo(() => {
    const expenses: Record<string, number> = {};
    
    transactions.forEach(t => {
      if (t.isIncome === false) {
        // Суммируем расходы по ID категории
        expenses[t.categoryId] = (expenses[t.categoryId] || 0) + Math.abs(t.amount);
      }
    });
    
    return expenses;
  }, [transactions]);

  // Общая статистика
  const budgetSummary = useMemo(() => {
    let totalLimits = 0;
    let totalSpentInBudgets = 0;

    budgets.forEach(b => {
      totalLimits += b.limitAmount;
      totalSpentInBudgets += categoryExpenses[b.categoryId] || 0;
    });

    const percent = totalLimits > 0 ? Math.round((totalSpentInBudgets / totalLimits) * 100) : 0;

    return { totalLimits, totalSpentInBudgets, percent };
  }, [budgets, categoryExpenses]);

  // ДОБАВЛЕНИЕ ИЛИ ОБНОВЛЕНИЕ ЛИМИТА
  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(limitAmount);

    if (isNaN(amount) || amount <= 0) {
      alert('Введите корректную сумму лимита!');
      return;
    }

    const catInfo = categories.find(c => c.id === selectedCategoryId);
    if (!catInfo) return;

    // Проверяем, есть ли уже лимит на эту категорию (по ID)
    const existingIndex = budgets.findIndex(b => b.categoryId === selectedCategoryId);

    if (existingIndex > -1) {
      const updated = [...budgets];
      updated[existingIndex].limitAmount = amount;
      updated[existingIndex].categoryName = catInfo.name; // Обновляем имя на случай переименования в БД
      setBudgets(updated);
    } else {
      const newBudget: BudgetLimit = {
        id: Date.now().toString(),
        categoryId: selectedCategoryId,
        categoryName: catInfo.name,
        limitAmount: amount
      };
      setBudgets([...budgets, newBudget]);
    }

    setLimitAmount('');
    setShowModal(false);
  };

  // НОВОЕ: УДАЛЕНИЕ ЛИМИТА
  const handleDeleteBudget = (idToDelete: string) => {
    if (window.confirm('Точно хотите удалить этот лимит?')) {
      setBudgets(budgets.filter(b => b.id !== idToDelete));
    }
  };

  return (
    <div className="space-y-8 text-left relative max-w-6xl mx-auto animate-fadeIn">
      
      {/* Заголовок */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-white mb-1">Бюджетирование</h1>
          <p className="text-sm text-[#9ca3af]">Устанавливайте лимиты и контролируйте свои финансовые цели.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-[#c3c0ff] text-[#1d00a5] px-6 py-3 rounded-lg text-xs font-bold hover:brightness-110 active:scale-95 transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(195,192,255,0.2)]"
        >
          <span className="material-symbols-outlined !text-sm">add_circle</span> Установить лимит
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Общий прогресс за месяц */}
        <div className="lg:col-span-4 bg-gradient-to-b from-[#1c1b1b] to-[#262626] rounded-[24px] p-8 border border-[#464555]/30 shadow-xl flex flex-col items-center justify-center relative overflow-hidden">
          <h3 className="text-xs font-mono text-[#c7c4d8] uppercase tracking-wider mb-6 self-start relative z-10">Месячный лимит</h3>
          
          <div className="relative flex items-center justify-center mb-6 z-10">
            <svg className="w-48 h-48 transform -rotate-90">
              <circle className="text-[#0e0e0e] shadow-inner" cx="96" cy="96" fill="transparent" r="80" stroke="currentColor" strokeWidth="12"></circle>
              <circle 
                className="text-[#4f46e5] transition-all duration-1000 ease-out" 
                cx="96" 
                cy="96" 
                fill="transparent" 
                r="80" 
                stroke="url(#gradient)" 
                strokeWidth="12"
                strokeDasharray="502.6"
                strokeDashoffset={502.6 - (Math.min(budgetSummary.percent, 100) / 100) * 502.6}
                strokeLinecap="round"
              ></circle>
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4f46e5" />
                  <stop offset="100%" stopColor="#c3c0ff" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute text-center flex flex-col items-center">
              <span className="block text-4xl font-bold text-white mb-1">{budgetSummary.percent}%</span>
              <span className="block text-[10px] font-mono text-[#c7c4d8] uppercase tracking-widest">освоено</span>
            </div>
          </div>

          <div className="w-full space-y-4 pt-6 border-t border-[#464555]/30 text-xs font-mono z-10">
            <div className="flex justify-between items-center">
              <span className="text-[#9ca3af]">Выделено:</span>
              <span className="text-white font-bold">{budgetSummary.totalLimits.toLocaleString('ru-RU')} ₽</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#9ca3af]">Потрачено:</span>
              <span className="text-[#c3c0ff] font-bold">{budgetSummary.totalSpentInBudgets.toLocaleString('ru-RU')} ₽</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#9ca3af]">Остаток:</span>
              <span className={`font-bold ${budgetSummary.totalLimits - budgetSummary.totalSpentInBudgets < 0 ? 'text-[#ffb4ab]' : 'text-[#4edea3]'}`}>
                {(budgetSummary.totalLimits - budgetSummary.totalSpentInBudgets).toLocaleString('ru-RU')} ₽
              </span>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#4f46e5]/10 rounded-full blur-3xl pointer-events-none"></div>
        </div>

        {/* Бюджеты по категориям */}
        <div className="lg:col-span-8 space-y-4 bg-[#131313]/80 backdrop-blur-md rounded-[24px] p-6 md:p-8 border border-[#464555]/30 shadow-2xl">
          <h3 className="text-xl font-heading font-bold text-white mb-6">Категории</h3>
          
          {budgets.length === 0 ? (
            <div className="border border-[#464555]/30 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[250px] bg-[#0e0e0e]">
              <span className="material-symbols-outlined text-5xl text-[#464555] mb-3">savings</span>
              <p className="text-base text-white font-medium mb-1">Лимиты отсутствуют</p>
              <p className="text-xs text-[#9ca3af]">Задайте лимит расходов, чтобы контролировать перерасход.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {budgets.map(b => {
                // Ищем по ID, а не по тексту!
                const spent = categoryExpenses[b.categoryId] || 0;
                const percent = b.limitAmount > 0 ? Math.round((spent / b.limitAmount) * 100) : 0;
                const isOverBudget = percent > 100;

                return (
                  <div key={b.id} className="relative bg-[#1c1b1b] rounded-2xl p-5 border border-[#464555]/40 hover:border-[#c3c0ff]/30 transition-all shadow-md group">
                    
                    {/* Кнопка удаления (Появляется при наведении) */}
                    <button 
                      onClick={() => handleDeleteBudget(b.id)}
                      className="absolute top-4 right-4 text-[#464555] hover:text-[#ffb4ab] opacity-0 group-hover:opacity-100 transition-opacity bg-transparent border-none"
                      title="Удалить лимит"
                    >
                      <span className="material-symbols-outlined text-lg">delete</span>
                    </button>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pr-8">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${isOverBudget ? 'bg-[#ffb4ab]/10 text-[#ffb4ab]' : 'bg-[#c3c0ff]/10 text-[#c3c0ff]'}`}>
                          <span className="material-symbols-outlined text-xl">
                            {b.categoryName?.includes('Продукт') ? 'shopping_cart' : b.categoryName?.includes('Транс') ? 'directions_car' : b.categoryName?.includes('Жил') ? 'home' : 'category'}
                          </span>
                        </div>
                        <div>
                          {/* Используем fallback, если база обновилась */}
                          <h4 className="text-sm font-bold text-white mb-0.5">{b.categoryName || 'Категория'}</h4>
                          <p className="text-xs text-[#9ca3af]">
                            Потрачено: <span className={isOverBudget ? 'text-[#ffb4ab]' : 'text-white'}>{spent.toLocaleString('ru-RU')} ₽</span> из {b.limitAmount.toLocaleString('ru-RU')} ₽
                          </p>
                        </div>
                      </div>
                      <div className="text-left sm:text-right mt-2 sm:mt-0">
                        <span className={`text-xs font-bold font-mono px-3 py-1 rounded-md shadow-sm ${isOverBudget ? 'bg-[#690005]/50 text-[#ffb4ab] border border-[#ffb4ab]/20' : 'bg-[#262626] text-[#c3c0ff] border border-[#c3c0ff]/10'}`}>
                          {percent}% {isOverBudget ? 'Превышен' : 'Освоено'}
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-[#0e0e0e] rounded-full h-2.5 overflow-hidden shadow-inner relative">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ease-out relative ${isOverBudget ? 'bg-gradient-to-r from-[#ff8a7e] to-[#ffb4ab]' : 'bg-gradient-to-r from-[#4f46e5] to-[#c3c0ff]'}`} 
                        style={{ width: `${Math.min(percent, 100)}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 w-full h-full skew-x-12 transform translate-x-[-100%] animate-[shimmer_2s_infinite]"></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#1c1b1b] border border-[#464555]/50 rounded-2xl p-8 w-full max-w-sm shadow-2xl text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#4f46e5]/20 rounded-full blur-3xl pointer-events-none"></div>
            <h4 className="text-xl font-heading font-bold text-white mb-6 relative z-10">Новый лимит</h4>
            <form onSubmit={handleSaveBudget} className="space-y-5 relative z-10">
              <div>
                <label className="block text-xs font-mono text-[#c7c4d8] mb-1.5 uppercase">Категория</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af] text-[20px]">category</span>
                  
                  {/* Теперь категории динамически тянутся из БД */}
                  <select 
                    value={selectedCategoryId} 
                    onChange={(e) => setSelectedCategoryId(e.target.value)} 
                    className="w-full bg-[#0e0e0e] border border-[#404040] rounded-xl px-4 py-3 pl-10 text-sm text-white outline-none focus:border-[#4f46e5] transition-colors appearance-none"
                  >
                    {categories.filter(c => !c.isIncome).map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>

                </div>
              </div>
              <div>
                <label className="block text-xs font-mono text-[#c7c4d8] mb-1.5 uppercase">Сумма в месяц (₽)</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af] text-[20px]">payments</span>
                  <input type="number" required value={limitAmount} onChange={(e) => setLimitAmount(e.target.value)} className="w-full bg-[#0e0e0e] border border-[#404040] rounded-xl px-4 py-3 pl-10 text-sm text-white outline-none focus:border-[#4f46e5] transition-colors" placeholder="Например, 15000" />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 bg-[#262626] text-[#c7c4d8] text-xs font-bold rounded-xl hover:bg-[#333] transition-colors">Отмена</button>
                <button type="submit" className="flex-1 py-3 bg-[#4f46e5] text-white text-xs font-bold rounded-xl hover:brightness-110 shadow-[0_0_15px_rgba(79,70,229,0.3)] transition-all">Сохранить</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}