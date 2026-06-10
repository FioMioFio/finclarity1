import { useState, useEffect, useMemo } from 'react';
import { api } from '../api/api';

interface MonthlyData {
  month: string;
  income: number;
  expense: number;
  balance: number;
}

interface PredictionData {
  categoryName: string;
  last6MonthsAvg: number;
  nextMonthForecast: number;
  modelUsed: string; // Синхронизировано с бэкендом
}

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [monthlyTrend, setMonthlyTrend] = useState<MonthlyData[]>([]);
  const [predictions, setPredictions] = useState<PredictionData[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        setError('');
        
        const currentYear = new Date().getFullYear();
        
        const [monthlyRes, predictionsRes] = await Promise.all([
          api.get<MonthlyData[]>(`/analytics/monthly?year=${currentYear}`),
          api.get<PredictionData[]>(`/analytics/predictions`)
        ]);

        setMonthlyTrend(monthlyRes.data);
        setPredictions(predictionsRes.data);
      } catch (err: any) {
        console.error('Ошибка загрузки аналитики:', err);
        setError('Связь с сервером потеряна. ИИ-модуль оффлайн.');
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, []);

  const survivalStats = useMemo(() => {
    if (monthlyTrend.length === 0) return null;

    const currentMonth = new Date().getMonth();
    const currentData = monthlyTrend.find(m => new Date(m.month).getMonth() === currentMonth) 
      || { income: 0, expense: 0, balance: 0 };

    const today = new Date().getDate();
    const daysInMonth = new Date(new Date().getFullYear(), currentMonth + 1, 0).getDate();
    const daysLeftInMonth = daysInMonth - today;

    const dailyBurnRate = currentData.expense / (today || 1); 
    const projectedTotalExpense = dailyBurnRate * daysInMonth; 
    
    const daysUntilBroke = currentData.balance > 0 && dailyBurnRate > 0 
      ? Math.floor(currentData.balance / dailyBurnRate) 
      : 0;

    let status: 'critical' | 'warning' | 'stable' = 'stable';
    let verdict = 'Финансовое состояние в норме. Вы доживете до конца месяца.';

    if (currentData.expense > currentData.income) {
      status = 'critical';
      verdict = `КРИТИЧЕСКИЙ ПЕРЕРАСХОД. При таком темпе (${Math.round(dailyBurnRate)} ₽/день) ваш капитал обнулится через ${daysUntilBroke} дней. Вы не дотянете до конца месяца.`;
    } else if (projectedTotalExpense > currentData.income * 0.9) {
      status = 'warning';
      verdict = `ТРЕВОГА. Вы сжигаете бюджет слишком быстро. К концу месяца у вас останется менее 10% от дохода. Рекомендуется урезать расходы.`;
    }

    return {
      dailyBurnRate,
      projectedTotalExpense,
      daysUntilBroke,
      daysLeftInMonth,
      status,
      verdict,
      currentData
    };
  }, [monthlyTrend]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-[#c3c0ff] font-mono text-sm uppercase tracking-widest">
        <span className="material-symbols-outlined animate-spin mr-3">autorenew</span>
        Инициализация предиктивных алгоритмов...
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left animate-fadeIn">
      <div>
        <h2 className="text-3xl font-heading font-bold text-white uppercase tracking-wider !my-0">Предиктивный Монитор</h2>
        <p className="text-sm text-[#918fa1] font-mono mt-1">Оценка выживаемости капитала и анализ скорости сжигания средств.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-900/30 border border-red-500/50 text-red-400 text-xs font-mono rounded-xl">
          [СИСТЕМНЫЙ СБОЙ]: {error}
        </div>
      )}

      {survivalStats && (
        <section className={`p-6 rounded-2xl border ${
          survivalStats.status === 'critical' ? 'bg-red-950/20 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.1)]' :
          survivalStats.status === 'warning' ? 'bg-yellow-950/20 border-yellow-500/50' :
          'bg-emerald-950/20 border-emerald-500/50'
        }`}>
          <div className="flex items-center gap-3 mb-2">
            <span className={`material-symbols-outlined ${
              survivalStats.status === 'critical' ? 'text-red-500 animate-pulse' :
              survivalStats.status === 'warning' ? 'text-yellow-500' :
              'text-emerald-500'
            }`}>
              {survivalStats.status === 'critical' ? 'warning' : survivalStats.status === 'warning' ? 'trending_down' : 'verified_user'}
            </span>
            <h3 className="text-sm font-mono uppercase tracking-widest text-white font-bold">Сводка выживаемости</h3>
          </div>
          <p className={`text-lg font-bold ${
            survivalStats.status === 'critical' ? 'text-red-400' :
            survivalStats.status === 'warning' ? 'text-yellow-400' :
            'text-emerald-400'
          }`}>
            {survivalStats.verdict}
          </p>
        </section>
      )}

      {survivalStats && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0e0e0e]/80 border border-[#464555]/30 p-5 rounded-xl">
            <p className="text-[10px] font-mono text-[#918fa1] uppercase tracking-wider mb-1">Burn Rate (Траты в день)</p>
            <h3 className="text-xl font-bold text-white">{Math.round(survivalStats.dailyBurnRate).toLocaleString()} ₽ / день</h3>
          </div>
          <div className="bg-[#0e0e0e]/80 border border-[#464555]/30 p-5 rounded-xl">
            <p className="text-[10px] font-mono text-[#918fa1] uppercase tracking-wider mb-1">Дней до банкротства</p>
            <h3 className={`text-xl font-bold ${survivalStats.daysUntilBroke < survivalStats.daysLeftInMonth ? 'text-red-400' : 'text-[#c3c0ff]'}`}>
              {survivalStats.daysUntilBroke} дней
            </h3>
          </div>
          <div className="bg-[#0e0e0e]/80 border border-[#464555]/30 p-5 rounded-xl">
            <p className="text-[10px] font-mono text-[#918fa1] uppercase tracking-wider mb-1">Прогноз трат за месяц</p>
            <h3 className="text-xl font-bold text-[#ffb4ab]">~{Math.round(survivalStats.projectedTotalExpense).toLocaleString()} ₽</h3>
          </div>
        </section>
      )}

      <section className="bg-surface-container-low border border-[#464555]/30 p-6 rounded-[24px] shadow-lg">
        <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-white mb-6">Нейросетевой анализ категорий</h4>
        
        {predictions.length === 0 ? (
          <p className="text-xs text-[#918fa1] my-auto text-center font-mono">Недостаточно данных для калибровки алгоритмов.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {predictions.map((p, idx) => {
              const isOverspending = p.nextMonthForecast > p.last6MonthsAvg * 1.1;
              
              return (
                <div key={idx} className="bg-[#0e0e0e]/50 p-4 rounded-xl border border-[#464555]/20 relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-[#4f46e5]/20 text-[#c3c0ff] text-[8px] font-mono px-2 py-1 rounded-bl-lg border-b border-l border-[#4f46e5]/30">
                    АЛГОРИТМ: {p.modelUsed || 'Анализ...'}
                  </div>

                  <div className="flex justify-between items-center mb-3 mt-2">
                    <span className="text-[#c7c4d8] font-bold text-sm uppercase">{p.categoryName || 'Без категории'}</span>
                    {isOverspending && <span className="text-[9px] bg-red-500/20 text-red-400 px-2 py-1 rounded font-mono border border-red-500/30">РОСТ ТРЕНДА</span>}
                  </div>
                  
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#918fa1] font-mono">Прогноз ИИ:</span>
                    <span className={`font-mono font-bold ${isOverspending ? 'text-red-400' : 'text-[#c3c0ff]'}`}>
                      {p.nextMonthForecast.toLocaleString()} ₽
                    </span>
                  </div>

                  <div className="w-full bg-[#1a1a1a] h-1.5 rounded-full overflow-hidden mt-2">
                    <div 
                      className={`h-full rounded-full transition-all ${isOverspending ? 'bg-red-500' : 'bg-[#4f46e5]'}`}
                      style={{ width: `${Math.min((p.nextMonthForecast / (p.last6MonthsAvg || 1)) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <p className="text-[9px] font-mono text-[#6b697a] mt-2">Базовая норма (μ): {p.last6MonthsAvg.toLocaleString()} ₽</p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}