import { useState, useMemo, useEffect } from 'react';
import { api } from '../api/api';

interface TransactionBackend {
  id: string;
  amount: number;
  date: string;
  description: string;
  isIncome: boolean;
  categoryId: string;
}

// Добавляем интерфейс для категорий с бэкенда
interface CategoryBackend {
  id: string;
  name: string;
  isIncome: boolean;
}

// Словарь переводов для интерфейса
const translations = {
  ru: {
    loading: 'Загрузка финансовых данных из SQLite...',
    serverError: 'Не удалось загрузить историю транзакций с C# сервера.',
    balanceTitle: 'ОБЩИЙ БАЛАНС',
    totalIncome: 'Всего доходов',
    totalExpense: 'Всего расходов',
    efficiency: 'Эффективность',
    ratio: 'Расход к доходу:',
    freeBalance: 'Свободный остаток',
    historyTitle: 'История операций',
    emptyDb: 'Сейчас тут пусто :(. Добавьте вашу первую операцию справа.',
    noCategory: 'Без категории',
    addOperation: 'Добавить операцию',
    expense: 'Расход',
    income: 'Доход',
    labelDesc: 'Описание / Контрагент',
    placeholderDesc: 'Например, Продукты или Дивиденды',
    labelCategory: 'Категория учета',
    labelAmount: 'Сумма',
    btnIncome: 'Внести доход',
    btnExpense: 'Внести расход',
    alertAmount: 'Введите корректную сумму!',
    alertDesc: 'Заполните описание транзакции!',
    categories: {
      products: 'Продукты',
      transport: 'Транспорт',
      housing: 'Жилье',
      investments: 'Доходы/Инвестиции'
    }
  },
  en: {
    loading: 'Loading financial data from SQLite...',
    serverError: 'Failed to load transaction history from C# server.',
    balanceTitle: 'TOTAL BALANCE',
    totalIncome: 'Total Income',
    totalExpense: 'Total Expense',
    efficiency: 'Efficiency',
    ratio: 'Expense to Income:',
    freeBalance: 'Free Balance',
    historyTitle: 'Transaction History',
    emptyDb: 'Database is empty. Add your first operation on the right.',
    noCategory: 'No category',
    addOperation: 'Add Operation',
    expense: 'Expense',
    income: 'Income',
    labelDesc: 'Description / Counterparty',
    placeholderDesc: 'e.g., Groceries or Dividends',
    labelCategory: 'Accounting Category',
    labelAmount: 'Amount',
    btnIncome: 'Add Income',
    btnExpense: 'Add Expense',
    alertAmount: 'Please enter a valid amount!',
    alertDesc: 'Please fill in the transaction description!',
    categories: {
      products: 'Groceries',
      transport: 'Transport',
      housing: 'Housing',
      investments: 'Income/Investments'
    }
  }
};

export default function Dashboard() {
  const [transactions, setTransactions] = useState<TransactionBackend[]>([]);
  const [categories, setCategories] = useState<CategoryBackend[]>([]); // Сохраняем реальные категории
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Подтягиваем язык и валюту
  const [lang] = useState<'ru' | 'en'>(() => (localStorage.getItem('user_lang') as 'ru' | 'en') || 'ru');
  const [currency, setCurrency] = useState(() => localStorage.getItem('user_currency') || 'RUB');
  const t = useMemo(() => translations[lang], [lang]);

  // Форма добавления транзакции
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isIncome, setIsIncome] = useState(false);
  const [categoryId, setCategoryId] = useState('');

  const currencySymbol = useMemo(() => {
    switch (currency) {
      case 'USD': return '$';
      case 'EUR': return '€';
      case 'CNY': return '¥';
      default: return '₽';
    }
  }, [currency]);

  const currencyLocale = useMemo(() => {
    switch (currency) {
      case 'USD': return 'en-US';
      case 'EUR': return 'de-DE';
      case 'CNY': return 'zh-CN';
      default: return 'ru-RU';
    }
  }, [currency]);

  // Функция подбора иконок на основе названия категории с бэкенда
  const getCategoryUI = (name: string, isInc: boolean) => {
    if (isInc) return { icon: 'payments', color: 'bg-tertiary/10 text-tertiary' };
    const n = name.toLowerCase();
    if (n.includes('продукт') || n.includes('grocer')) return { icon: 'shopping_cart', color: 'bg-secondary/10 text-secondary' };
    if (n.includes('транспорт') || n.includes('transport')) return { icon: 'directions_car', color: 'bg-secondary/10 text-secondary' };
    if (n.includes('жил') || n.includes('hous')) return { icon: 'home', color: 'bg-secondary/10 text-secondary' };
    return { icon: 'category', color: 'bg-outline/10 text-outline' };
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Запрашиваем транзакции и категории параллельно
      const [transRes, catRes] = await Promise.all([
        api.get<TransactionBackend[]>('/transactions'),
        api.get<CategoryBackend[]>('/categories')
      ]);
      
      setTransactions(transRes.data);
      setCategories(catRes.data);

      // Устанавливаем категорию по умолчанию для формы, если они есть
      const expenseCats = catRes.data.filter(c => !c.isIncome);
      if (expenseCats.length > 0 && !categoryId) {
        setCategoryId(expenseCats[0].id);
      }
    } catch (err: any) {
      console.error(err);
      setError(t.serverError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const handleStorageChange = () => setCurrency(localStorage.getItem('user_currency') || 'RUB');
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const { totalBalance, totalIncome, totalExpense } = useMemo(() => {
    let income = 0; let expense = 0;
    transactions.forEach(tr => {
      if (tr.isIncome) income += tr.amount;
      else expense += tr.amount;
    });
    return { totalBalance: income - expense, totalIncome: income, totalExpense: expense };
  }, [transactions]);

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);

    if (isNaN(numericAmount) || numericAmount <= 0) {
      alert(t.alertAmount);
      return;
    }

    if (!description.trim() || !categoryId) {
      alert(t.alertDesc);
      return;
    }

    try {
      const createDto = {
        amount: numericAmount,
        date: new Date().toISOString(),
        description: description.trim(),
        isIncome: isIncome,
        categoryId: categoryId
      };

      await api.post('/transactions', createDto);
      setAmount('');
      setDescription('');
      fetchData(); // Перезапрашиваем данные, чтобы обновить UI
    } catch (err: any) {
      console.error(err);
      // Нормальный вывод ошибки (если сервер пришлет объект, мы его прочитаем)
      const errorMsg = typeof err.response?.data === 'object' 
        ? JSON.stringify(err.response?.data) 
        : err.response?.data;
      alert(`Ошибка: ${errorMsg || 'Не удалось сохранить'}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-[#c3c0ff] font-mono text-sm">
        <span className="material-symbols-outlined animate-spin mr-2">sync</span>
        {t.loading}
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left relative animate-fadeIn">
      {error && (
        <div className="p-4 bg-[#690005]/20 border border-[#ffb4ab]/30 text-[#ffb4ab] text-xs font-mono rounded-xl">
          {error}
        </div>
      )}

      {/* Верхний виджет */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-primary-container rounded-[24px] p-8 text-on-primary-container relative overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-primary-border/20">
          <div className="relative z-10">
            <p className="text-xs font-mono opacity-80 uppercase tracking-widest mb-2">{t.balanceTitle} (SQLITE • {currency})</p>
            <h2 className="text-4xl md:text-5xl font-heading font-bold mb-8 text-white">
              {totalBalance.toLocaleString(currencyLocale, { minimumFractionDigits: 2 })} {currencySymbol}
            </h2>
            <div className="flex flex-wrap gap-12">
              <div>
                <p className="text-xs font-mono opacity-70 mb-1 uppercase tracking-wider">{t.totalIncome}</p>
                <p className="text-2xl font-bold text-tertiary">+{totalIncome.toLocaleString(currencyLocale)} {currencySymbol}</p>
              </div>
              <div>
                <p className="text-xs font-mono opacity-70 mb-1 uppercase tracking-wider">{t.totalExpense}</p>
                <p className="text-2xl font-bold text-secondary">-{totalExpense.toLocaleString(currencyLocale)} {currencySymbol}</p>
              </div>
            </div>
          </div>
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
        </div>

        {/* Блок аналитики */}
        <div className="lg:col-span-4 bg-surface-container-low rounded-[24px] p-8 border border-outline-variant/20 shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold mb-4 text-on-surface uppercase tracking-wider font-mono opacity-60">{t.efficiency}</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-on-surface-variant">{t.ratio}</span>
                  <span className="text-white font-bold">
                    {totalIncome > 0 ? Math.round((totalExpense / totalIncome) * 100) : 0}%
                  </span>
                </div>
                <div className="w-full bg-[#262626] h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-secondary h-1.5 transition-all duration-500" 
                    style={{ width: `${totalIncome > 0 ? Math.min((totalExpense / totalIncome) * 100, 100) : 0}%` }}
                  ></div>
                </div>
              </div>
              <div className="pt-2">
                <p className="text-[10px] font-mono text-[#9ca3af] uppercase">{t.freeBalance}</p>
                <p className={`text-xl font-bold font-mono ${totalBalance >= 0 ? 'text-tertiary' : 'text-secondary'}`}>
                  {totalBalance >= 0 ? '+' : ''}{totalBalance.toLocaleString(currencyLocale)} {currencySymbol}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Основной контент */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Список транзакций */}
        <div className="lg:col-span-8 bg-surface-container-low rounded-[24px] p-6 md:p-8 border border-outline-variant/10 shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-heading font-bold text-on-surface-title mb-6">{t.historyTitle}</h3>
            {transactions.length === 0 ? (
              <div className="text-center py-12 flex flex-col items-center justify-center">
                <span className="material-symbols-outlined text-4xl text-[#918fa1] mb-2">receipt_long</span>
                <p className="text-sm text-[#e5e2e1] font-medium">{t.emptyDb}</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[450px] overflow-y-auto pr-2">
                {transactions.map(tr => {
                  const catInfo = categories.find(c => c.id === tr.categoryId);
                  const ui = getCategoryUI(catInfo?.name || '', tr.isIncome);
                  return (
                    <div key={tr.id} className="flex items-center gap-4 p-3 hover:bg-surface-container transition-colors rounded-2xl">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${ui.color}`}>
                        <span className="material-symbols-outlined">{ui.icon}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-on-surface truncate">{tr.description}</p>
                        <p className="text-xs text-on-surface-variant truncate">
                          {new Date(tr.date).toLocaleDateString(currencyLocale)} • {catInfo?.name || t.noCategory}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className={`text-sm font-bold ${tr.isIncome ? 'text-tertiary' : 'text-secondary'}`}>
                          {tr.isIncome ? '+' : '-'}{tr.amount.toLocaleString(currencyLocale)} {currencySymbol}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Форма внесения записей */}
        <div className="lg:col-span-4">
          <div className="bg-surface-container-low rounded-[24px] p-6 border border-outline-variant/20 shadow-lg text-left">
            <h4 className="text-xs font-mono uppercase tracking-wider font-bold mb-4 text-on-surface">{t.addOperation}</h4>
            
            {/* Динамическое переключение Доход/Расход с автовыбором ID */}
            <div className="flex gap-1 p-1 bg-[#0e0e0e] rounded-xl border border-[#464555]/30 mb-4 text-xs font-bold">
              <button 
                type="button"
                onClick={() => { 
                  setIsIncome(false); 
                  const defCat = categories.find(c => !c.isIncome);
                  if (defCat) setCategoryId(defCat.id); 
                }} 
                className={`flex-1 py-1.5 rounded-lg transition-all ${!isIncome ? 'bg-secondary/20 text-[#ffb4ab]' : 'text-[#c7c4d8]'}`}
              >{t.expense}</button>
              <button 
                type="button"
                onClick={() => { 
                  setIsIncome(true); 
                  const defCat = categories.find(c => c.isIncome);
                  if (defCat) setCategoryId(defCat.id); 
                }} 
                className={`flex-1 py-1.5 rounded-lg transition-all ${isIncome ? 'bg-tertiary/20 text-[#4edea3]' : 'text-[#c7c4d8]'}`}
              >{t.income}</button>
            </div>

            <form onSubmit={handleCreateTransaction} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-mono text-[#9ca3af] mb-1 uppercase">{t.labelDesc}</label>
                <input 
                  type="text" 
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2.5 text-white outline-none focus:border-[#4f46e5]" 
                  placeholder={t.placeholderDesc} 
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#9ca3af] mb-1 uppercase">{t.labelCategory}</label>
                <select 
                  value={categoryId} 
                  onChange={(e) => setCategoryId(e.target.value)} 
                  className="w-full bg-[#262626] border border-[#404040] rounded-lg px-2.5 py-2.5 text-white outline-none"
                >
                  {categories
                    .filter(c => c.isIncome === isIncome)
                    .map(c => <option key={c.id} value={c.id}>{c.name}</option>)
                  }
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#9ca3af] mb-1 uppercase">{t.labelAmount} ({currencySymbol})</label>
                <div className="relative">
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-bold text-sm">{currencySymbol}</span>
                  <input 
                    type="number" 
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/50 rounded-xl py-3 pl-4 pr-8 text-lg font-bold text-on-surface outline-none focus:border-[#4f46e5] transition-all" 
                    placeholder="0,00" 
                  />
                </div>
              </div>

              <button type="submit" className="w-full py-3.5 bg-[#4f46e5] text-[#dad7ff] font-bold rounded-xl active:scale-[0.98] transition-transform text-sm shadow-md hover:brightness-110">
                {isIncome ? t.btnIncome : t.btnExpense}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}