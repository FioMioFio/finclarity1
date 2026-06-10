import { useState, useEffect, useMemo } from 'react';
import { api } from '../api/api';

// Интерфейсы
interface Category {
  id: string;
  name: string;
  isIncome: boolean;
}

interface Transaction {
  id: string;
  amount: number;
  description: string;
  date: string;
  isIncome: boolean;
  categoryId: string;
}

type FilterType = 'all' | 'income' | 'expense';

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [loading, setLoading] = useState(true);

  // Загрузка данных
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [transRes, catRes] = await Promise.all([
        api.get<Transaction[]>('/transactions'),
        api.get<Category[]>('/categories')
      ]);
      setTransactions(transRes.data);
      setCategories(catRes.data);
    } catch (err) {
      console.error('Ошибка загрузки данных', err);
    } finally {
      setLoading(false);
    }
  };

  // Вспомогательная функция для имени категории
  const getCategoryName = (id: string) => {
    const cat = categories.find(c => c.id === id);
    return cat ? cat.name : 'Неизвестно';
  };

  // Фильтрация транзакций
  const filteredTransactions = useMemo(() => {
    if (filter === 'income') return transactions.filter(t => t.isIncome);
    if (filter === 'expense') return transactions.filter(t => !t.isIncome);
    return transactions;
  }, [transactions, filter]);

  // Подсчет статистики для графиков и сводки
  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    transactions.forEach(t => {
      if (t.isIncome) income += t.amount;
      else expense += t.amount;
    });

    const total = income + expense;
    const incomePercent = total > 0 ? (income / total) * 100 : 0;
    const expensePercent = total > 0 ? (expense / total) * 100 : 0;

    return { income, expense, balance: income - expense, incomePercent, expensePercent };
  }, [transactions]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-[#c3c0ff] font-mono text-sm">
        <span className="material-symbols-outlined animate-spin mr-2">sync</span>
        Загрузка истории...
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left relative max-w-6xl mx-auto animate-fadeIn">
      
      {/* Шапка и Фильтры */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-heading font-bold text-white mb-1">История операций</h1>
          <p className="text-sm text-[#9ca3af]">Анализируйте ваши финансовые потоки.</p>
        </div>

        {/* Переключатель фильтров */}
        <div className="flex bg-[#0e0e0e] p-1.5 rounded-xl border border-[#464555]/40 shadow-lg">
          <button 
            onClick={() => setFilter('all')}
            className={`px-6 py-2 rounded-lg text-xs font-bold transition-all duration-300 ${filter === 'all' ? 'bg-[#262626] text-white shadow-md' : 'text-[#9ca3af] hover:text-white'}`}
          >
            Все
          </button>
          <button 
            onClick={() => setFilter('income')}
            className={`px-6 py-2 rounded-lg text-xs font-bold transition-all duration-300 ${filter === 'income' ? 'bg-[#c3c0ff]/20 text-[#c3c0ff] shadow-md' : 'text-[#9ca3af] hover:text-[#c3c0ff]'}`}
          >
            Доходы
          </button>
          <button 
            onClick={() => setFilter('expense')}
            className={`px-6 py-2 rounded-lg text-xs font-bold transition-all duration-300 ${filter === 'expense' ? 'bg-[#ffb4ab]/20 text-[#ffb4ab] shadow-md' : 'text-[#9ca3af] hover:text-[#ffb4ab]'}`}
          >
            Расходы
          </button>
        </div>
      </div>

      {/* Визуальный Дашборд (Статистика) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Карточка баланса */}
        <div className="bg-gradient-to-br from-[#1c1b1b] to-[#262626] p-6 rounded-[24px] border border-[#464555]/30 shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-mono text-[#9ca3af] uppercase tracking-wider">Чистый поток</span>
              <span className="material-symbols-outlined text-[#c3c0ff] opacity-50">account_balance</span>
            </div>
            <h3 className={`text-3xl font-bold font-mono ${stats.balance >= 0 ? 'text-white' : 'text-[#ffb4ab]'}`}>
              {stats.balance > 0 ? '+' : ''}{stats.balance.toLocaleString('ru-RU')} ₽
            </h3>
          </div>
          <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-[#4f46e5]/10 rounded-full blur-2xl"></div>
        </div>

        {/* Индикатор соотношения (График) */}
        <div className="md:col-span-2 bg-[#1c1b1b] p-6 rounded-[24px] border border-[#464555]/30 shadow-xl flex flex-col justify-center">
          <div className="flex justify-between text-xs font-mono mb-3">
            <div className="text-left">
              <span className="text-[#c3c0ff] block mb-1">Доходы ({stats.incomePercent.toFixed(1)}%)</span>
              <span className="text-lg font-bold text-white">{stats.income.toLocaleString('ru-RU')} ₽</span>
            </div>
            <div className="text-right">
              <span className="text-[#ffb4ab] block mb-1">Расходы ({stats.expensePercent.toFixed(1)}%)</span>
              <span className="text-lg font-bold text-white">{stats.expense.toLocaleString('ru-RU')} ₽</span>
            </div>
          </div>
          
          {/* Стек-бар (Альтернатива круговому графику) */}
          <div className="w-full h-3 bg-[#0e0e0e] rounded-full overflow-hidden flex shadow-inner">
            <div 
              className="h-full bg-gradient-to-r from-[#4f46e5] to-[#c3c0ff] transition-all duration-1000 ease-out relative"
              style={{ width: `${stats.incomePercent}%` }}
            >
              {/* Блик на графике */}
              <div className="absolute inset-0 bg-white/20 w-full h-full skew-x-12 transform translate-x-[-100%] animate-[shimmer_2s_infinite]"></div>
            </div>
            <div 
              className="h-full bg-gradient-to-r from-[#ff8a7e] to-[#ffb4ab] transition-all duration-1000 ease-out"
              style={{ width: `${stats.expensePercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Список транзакций */}
      <div className="bg-[#131313]/80 backdrop-blur-md rounded-[24px] p-6 md:p-8 border border-[#464555]/30 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-white">
            {filter === 'all' ? 'Все операции' : filter === 'income' ? 'Поступления' : 'Списания'}
          </h3>
          <span className="text-xs font-mono text-[#9ca3af] bg-[#262626] px-3 py-1 rounded-full">
            Записей: {filteredTransactions.length}
          </span>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="text-center py-16 text-[#9ca3af] flex flex-col items-center">
            <span className="material-symbols-outlined text-5xl mb-4 opacity-30">search_off</span>
            <p className="text-lg font-medium text-white mb-1">Ничего не найдено</p>
            <p className="text-sm">По выбранному фильтру нет транзакций.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTransactions.map(tx => (
              <div 
                key={tx.id} 
                className="group flex items-center justify-between p-4 md:px-6 bg-[#1c1b1b] border border-[#464555]/40 rounded-2xl hover:border-[#4f46e5]/50 hover:shadow-[0_0_15px_rgba(79,70,229,0.1)] transition-all duration-300"
              >
                <div className="flex items-center gap-5">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300 ${tx.isIncome ? 'bg-[#c3c0ff]/10 text-[#c3c0ff]' : 'bg-[#ffb4ab]/10 text-[#ffb4ab]'}`}>
                    <span className="material-symbols-outlined text-xl">
                      {tx.isIncome ? 'arrow_downward' : 'arrow_upward'}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white mb-0.5 group-hover:text-[#c3c0ff] transition-colors">{tx.description}</h4>
                    <p className="text-xs text-[#9ca3af] flex items-center gap-1">
                      <span className="material-symbols-outlined text-[12px]">label</span>
                      {getCategoryName(tx.categoryId)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-base md:text-lg font-bold font-mono block mb-0.5 ${tx.isIncome ? 'text-[#c3c0ff]' : 'text-[#ffb4ab]'}`}>
                    {tx.isIncome ? '+' : '-'}{tx.amount.toLocaleString('ru-RU')} ₽
                  </span>
                  <p className="text-[11px] text-[#9ca3af] font-mono">
                    {new Date(tx.date).toLocaleDateString('ru-RU', { 
                      day: '2-digit', month: 'short', year: 'numeric'
                    })} • {new Date(tx.date).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit'})}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}