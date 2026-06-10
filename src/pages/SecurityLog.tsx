import { useState, useEffect } from 'react';

interface AuditRecord {
  id: string;
  timestamp: string;
  action: string;
  ipAddress: string;
  device: string;
  status: 'success' | 'failed' | 'warning';
  details: string;
}

export default function SecurityLog() {
  const [logs, setLogs] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Имитация загрузки логов с сервера
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setLogs([
        {
          id: 'LOG-8X9A',
          timestamp: new Date().toISOString(),
          action: 'Успешная авторизация',
          ipAddress: '192.168.1.45', // Локальный IP, мы же On-Premise!
          device: 'Windows / Chrome 126.0',
          status: 'success',
          details: 'Выдан JWT токен (Срок: 1h)'
        },
        {
          id: 'LOG-7B2F',
          timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 часа назад
          action: 'Доступ к настройкам профиля',
          ipAddress: '192.168.1.45',
          device: 'Windows / Chrome 126.0',
          status: 'success',
          details: 'Валидация токена пройдена'
        },
        {
          id: 'LOG-4K9P',
          timestamp: new Date(Date.now() - 3600000 * 48).toISOString(), // 2 дня назад
          action: 'Неверный пароль',
          ipAddress: '10.0.2.15', // Какой-то другой IP из внутренней сети
          device: 'Linux / Firefox 120.0',
          status: 'failed',
          details: 'Отказ в доступе. Попытка 1/3'
        },
        {
          id: 'LOG-2M1X',
          timestamp: new Date(Date.now() - 3600000 * 50).toISOString(),
          action: 'Запрос на сброс пароля',
          ipAddress: '10.0.2.15',
          device: 'Linux / Firefox 120.0',
          status: 'warning',
          details: 'Ссылка отправлена на почту'
        },
        {
          id: 'LOG-9Z5C',
          timestamp: new Date(Date.now() - 3600000 * 120).toISOString(),
          action: 'Успешная авторизация',
          ipAddress: '192.168.1.45',
          device: 'Windows / Chrome 125.0',
          status: 'success',
          details: 'Выдан JWT токен (Срок: 1h)'
        }
      ]);
      setLoading(false);
    }, 800);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-[#c3c0ff] font-mono text-sm uppercase tracking-widest">
        <span className="material-symbols-outlined animate-spin mr-3">radar</span>
        Извлечение системных логов FinClarity...
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left animate-fadeIn">
      {/* Заголовок */}
      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4edea3] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#4edea3]"></span>
            </span>
            <h4 className="text-xs font-mono text-[#4edea3] uppercase tracking-widest">Мониторинг активен</h4>
          </div>
          <h2 className="text-3xl font-heading font-bold text-white uppercase tracking-wider !my-0">Журнал безопасности</h2>
          <p className="text-sm text-[#918fa1] font-mono mt-1">Аудит событий авторизации и контроля доступа (On-Premise контур).</p>
        </div>
        
        <button 
          onClick={() => window.print()} 
          className="flex items-center gap-2 px-4 py-2 bg-[#0e0e0e] border border-[#464555]/50 hover:border-[#c3c0ff]/50 rounded-lg text-xs font-mono uppercase tracking-wider text-[#c3c0ff] transition-all"
        >
          <span className="material-symbols-outlined !text-sm">download</span>
          Экспорт CSV
        </button>
      </div>

      {/* Статистика */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#0e0e0e]/80 border border-[#464555]/30 p-5 rounded-xl border-l-4 border-l-[#4edea3]">
          <p className="text-[10px] font-mono text-[#918fa1] uppercase tracking-wider mb-1">Успешных входов (30 дней)</p>
          <h3 className="text-xl font-bold text-white">24</h3>
        </div>
        <div className="bg-[#0e0e0e]/80 border border-[#464555]/30 p-5 rounded-xl border-l-4 border-l-red-500">
          <p className="text-[10px] font-mono text-[#918fa1] uppercase tracking-wider mb-1">Отклоненных попыток</p>
          <h3 className="text-xl font-bold text-white">1</h3>
        </div>
        <div className="bg-[#0e0e0e]/80 border border-[#464555]/30 p-5 rounded-xl border-l-4 border-l-[#4f46e5]">
          <p className="text-[10px] font-mono text-[#918fa1] uppercase tracking-wider mb-1">Текущий IP-адрес</p>
          <h3 className="text-xl font-bold text-[#c3c0ff] font-mono">192.168.1.45</h3>
        </div>
      </section>

      {/* Таблица логов */}
      <section className="bg-surface-container-low border border-[#464555]/30 rounded-[24px] shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0e0e0e]/50 border-b border-[#464555]/30 text-[10px] font-mono uppercase tracking-widest text-[#918fa1]">
                <th className="p-4 font-normal">Событие / ID</th>
                <th className="p-4 font-normal">Дата и Время</th>
                <th className="p-4 font-normal">IP & Устройство</th>
                <th className="p-4 font-normal">Детали</th>
                <th className="p-4 font-normal text-right">Статус</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#464555]/10">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-[#0e0e0e]/30 transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-white text-sm">{log.action}</div>
                    <div className="text-[10px] font-mono text-[#6b697a]">{log.id}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-xs text-[#c7c4d8]">{new Date(log.timestamp).toLocaleDateString('ru-RU')}</div>
                    <div className="text-[10px] font-mono text-[#918fa1]">{new Date(log.timestamp).toLocaleTimeString('ru-RU')}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-xs font-mono text-[#c3c0ff]">{log.ipAddress}</div>
                    <div className="text-[10px] text-[#918fa1]">{log.device}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-xs text-[#918fa1] font-mono">{log.details}</div>
                  </td>
                  <td className="p-4 text-right">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-[10px] font-mono uppercase tracking-wider ${
                      log.status === 'success' ? 'bg-emerald-500/10 text-[#4edea3] border-[#4edea3]/30' :
                      log.status === 'failed' ? 'bg-red-500/10 text-[#ffb4ab] border-[#ffb4ab]/30' :
                      'bg-yellow-500/10 text-yellow-400 border-yellow-400/30'
                    }`}>
                      {log.status === 'success' ? 'УСПЕШНО' : log.status === 'failed' ? 'БЛОКИРОВКА' : 'ВНИМАНИЕ'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      
      <div className="text-center">
         <p className="text-[10px] font-mono text-[#464555] uppercase tracking-widest">
           Данные хранятся в зашифрованном виде. Доступ к историческим логам старше 30 дней ограничен.
         </p>
      </div>
    </div>
  );
}