import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-[#131313]">
      <Sidebar />
      <Header />
      {/* Отступ слева под ширину сайдбара и сверху под высоту шапки */}
      <main className="md:ml-64 pt-16 min-h-screen">
        <div className="px-4 md:px-10 py-8 max-w-[1440px] mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}