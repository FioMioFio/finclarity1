import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions'; 
import Budget from './pages/Budget';
import Analytics from './pages/Analytics';
import SecurityLog from './pages/SecurityLog'; // ИНТЕГРАЦИЯ: импортировали новую страницу аудита

// Временная заглушка только для ОСТАВШИХСЯ двух страниц
function PagePlaceholder({ name }: { name: string }) {
  return (
    <div className="text-left">
      <h2 className="text-3xl font-heading font-bold text-[#e5e2e1] mb-2">{name}</h2>
      <p className="text-[#9ca3af]">Экран в разработке. Скоро мы перенесем сюда твой HTML код.</p>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Публичный роут авторизации */}
        <Route path="/auth" element={<AuthPage />} />
        
        {/* Внутренние роуты Личного Кабинета (под защитой MainLayout) */}
        <Route element={<MainLayout />}>
          {/* Главная страница */}
          <Route path="/dashboard" element={<Dashboard />} />
          
          {/* Страница транзакций */}
          <Route path="/transactions" element={<Transactions />} />
          
          {/* Страницы аналитики и бюджета */}
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/budget" element={<Budget />} />
          
          {/* ИНТЕГРАЦИЯ: Роут для журнала безопасности */}
          <Route path="/security" element={<SecurityLog />} />
        </Route>
        
        {/* Редирект по умолчанию */}
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </Router>
  );
}