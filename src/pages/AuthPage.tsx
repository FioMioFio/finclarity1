import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/api';

// Простая функция для расшифровки JWT-токена без внешних библиотек
function parseJwt(token: string) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  // Состояния для полей формы
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [currency, setCurrency] = useState('RUB'); // <-- Новый стейт для мультивалютности
  const [agreeTerms, setAgreeTerms] = useState(false);
  
  // Стейт для обработки ошибок от C# сервера
  const [error, setError] = useState('');

  // Интерактивный микро-эффект движения мыши для бэкграунда
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Пожалуйста, заполните все поля');
      return;
    }

    try {
      if (!isLogin) {
        // 1. РЕГИСТРАЦИЯ: Передаем email, password и выбранную валюту Currency
        await api.post('/auth/register', { email, password, currency });
      }

      // 2. АВТОРИЗАЦИЯ
      const response = await api.post('/auth/login', { email, password });
      
      const token = response.data.token;
      // Сохраняем полученный JWT-токен в память браузера
      localStorage.setItem('finclarity_token', token);
      
      // Расшифровываем токен, чтобы узнать валюту пользователя
      const decoded = parseJwt(token);
      if (decoded && decoded.currency) {
        // Сохраняем код валюты (RUB, USD и т.д.) в localStorage
        localStorage.setItem('user_currency', decoded.currency);
      } else {
        localStorage.setItem('user_currency', 'RUB');
      }
      
      // Пускаем пользователя в систему
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Ошибка авторизации:', err);
      setError(
        err.response?.data?.error || 
        err.response?.data?.message ||
        'Не удалось связаться с сервером. Убедитесь, что C# проект запущен.'
      );
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col auth-gradient-base selection:bg-primary-container selection:text-on-primary-container overflow-x-hidden relative"
      style={{
        background: `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, rgba(79, 70, 229, 0.08) 0%, rgba(10, 10, 10, 0) 50%), radial-gradient(circle at 50% -20%, rgba(79, 70, 229, 0.15) 0%, rgba(10, 10, 10, 0) 60%)`,
        backgroundColor: '#0a0a0a'
      }}
    >
      {/* Навигационная панель (Шапка) */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-4 md:px-10 h-16 bg-[#131313]/80 backdrop-blur-xl border-b border-surface-variant">
        <div className="text-2xl font-heading font-bold text-primary">FinClarity</div>
        <div className="flex items-center gap-3">
          <button className="text-on-surface-variant hover:text-primary transition-colors flex items-center bg-transparent border-none">
            <span className="material-symbols-outlined">help_outline</span>
          </button>
        </div>
      </header>

      {/* Основной контейнер с карточкой */}
      <main className="flex-grow flex items-center justify-center px-4 pt-24 pb-12 z-10">
        <div className="w-full max-w-md glass-panel-custom p-8 rounded-xl shadow-2xl relative overflow-hidden group text-left">
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 blur-[64px] rounded-full group-hover:bg-primary/20 transition-all duration-700 pointer-events-none"></div>

          <div className="relative z-10">
            {/* Заголовок формы */}
            <div className="mb-6">
              <h1 className="font-heading text-2xl font-semibold text-on-surface mb-2 !my-0 !text-left">
                {isLogin ? 'Вход в FinClarity' : 'Регистрация в FinClarity'}
              </h1>
              <p className="text-sm text-on-surface-variant">
                {isLogin ? 'Управляйте вашими активами с точностью' : 'Начните работу с аналитикой нового поколения'}
              </p>
            </div>

            {/* Вывод ошибки от бэкенда */}
            {error && (
              <div className="mb-4 p-3 bg-[#690005]/20 border border-[#ffb4ab]/30 text-[#ffb4ab] text-xs font-mono rounded-lg">
                {error}
              </div>
            )}

            {/* Форма */}
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Поле "Имя" (только при Регистрации) */}
              {!isLogin && (
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-on-surface-variant uppercase tracking-wider ml-1">Полное имя</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">person</span>
                    <input 
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full input-field-custom px-4 py-3 pl-10 rounded-lg text-on-surface placeholder:text-outline/50 text-sm" 
                      placeholder="Ваше имя" 
                    />
                  </div>
                </div>
              )}

              {/* Поле Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-on-surface-variant uppercase tracking-wider" htmlFor="email">Email</label>
                <div className="relative">
                  {!isLogin && <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">mail</span>}
                  <input 
                    id="email" 
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full input-field-custom px-4 py-3 rounded-lg text-on-surface placeholder:text-outline/50 text-sm ${!isLogin ? 'pl-10' : ''}`}
                    placeholder="Введите ваш email" 
                  />
                </div>
              </div>

              {/* Поле Пароль */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-mono text-on-surface-variant uppercase tracking-wider" htmlFor="password">Пароль</label>
                  {isLogin && <a className="text-xs font-mono text-primary hover:underline transition-all" href="#">Забыли пароль?</a>}
                </div>
                <div className="relative">
                  {!isLogin && <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">lock</span>}
                  <input 
                    id="password" 
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full input-field-custom px-4 py-3 rounded-lg text-on-surface placeholder:text-outline/50 text-sm pr-12 ${!isLogin ? 'pl-10' : ''}`}
                    placeholder="Пароль" 
                  />
                  <button 
                    type="button"
                    onClick={() => { setShowPassword(!showPassword); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface bg-transparent border-none p-0 flex items-center"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPassword ? 'visibility' : 'visibility_off'}
                    </span>
                  </button>
                </div>
              </div>

              {/* ВЫБОР ВАЛЮТЫ (Отображается только при Регистрации) */}
              {!isLogin && (
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-on-surface-variant uppercase tracking-wider ml-1">Базовая валюта учета</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">payments</span>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full input-field-custom px-4 py-3 pl-10 rounded-lg text-on-surface text-sm bg-[#181818] border border-outline-variant/30 focus:border-primary outline-none appearance-none cursor-pointer"
                    >
                      <option value="RUB">Российский рубль (₽)</option>
                      <option value="USD">Доллар США ($)</option>
                      <option value="EUR">Евро (€)</option>
                      <option value="CNY">Китайский юань (¥)</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-[20px]">arrow_drop_down</span>
                  </div>
                </div>
              )}

              {/* Чекбокс соглашения (только при Регистрации) */}
              {!isLogin && (
                <div className="flex items-start gap-3 py-1">
                  <div className="flex items-center h-5">
                    <input 
                      id="terms" 
                      type="checkbox"
                      required
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      className="w-4 h-4 rounded border-outline-variant bg-surface-container-highest text-primary-container focus:ring-primary-container transition-all"
                    />
                  </div>
                  <label className="text-sm text-on-surface-variant leading-tight" htmlFor="terms">
                    Я принимаю условия использования сервиса и соглашаюсь на обработку данных.
                  </label>
                </div>
              )}

              {/* Кнопка отправки */}
              <button 
                className="w-full bg-primary-container text-on-primary-container font-semibold py-3.5 rounded-lg hover:bg-secondary-container transition-all duration-300 transform active:scale-[0.98] shadow-lg shadow-primary-container/20 text-sm mt-2" 
                type="submit"
              >
                {isLogin ? 'Войти' : 'Зарегистрироваться'}
              </button>
            </form>

            {/* Ссылка-переключатель режимов */}
            <div className="mt-6 text-center">
              <p className="text-sm text-on-surface-variant">
                {isLogin ? 'Впервые у нас?' : 'Уже есть аккаунт?'} 
                <button 
                  type="button"
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setPassword('');
                    setError('');
                  }}
                  className="text-primary font-bold hover:underline transition-all ml-1 bg-transparent border-none p-0"
                >
                  {isLogin ? 'Зарегистрироваться' : 'Войти'}
                </button>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Фоновый декор */}
      <div className="fixed inset-0 pointer-events-none opacity-20 z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary rounded-full filter blur-[128px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-tertiary rounded-full filter blur-[128px]"></div>
      </div>

      <footer className="w-full py-6 px-4 md:px-10 flex justify-center items-center border-t border-surface-variant mt-auto z-10 bg-[#0a0a0a]">
        <div className="text-xs font-mono text-on-surface-variant">© 2026 FinClarity Precision Analytics</div>
      </footer>
    </div>
  );
}