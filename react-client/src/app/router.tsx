import React, { lazy, Suspense } from 'react';
import { createBrowserRouter, Link, NavLink, Outlet } from 'react-router';
import { useSelector } from 'react-redux';
import { selectFavoritesCount } from './favoritesSlice';
import { CatalogPage } from '../catalog/CatalogPage';
import { ResourceDetailPage } from '../catalog/ResourceDetailPage';
import { NewBookingWizardPage } from '../requests/NewBookingWizardPage';
import { StatusPanel } from '../shared/components/StatusPanel';

const AdminEditorPage = lazy(() =>
  import('../admin/AdminEditorPage').then((m) => ({ default: m.AdminEditorPage }))
);

const RootLayout: React.FC = () => {
  const favCount = useSelector(selectFavoritesCount);
  return (
    <div className="app-shell">
      <header className="top-nav">
        <nav aria-label="Головна навігація">
          <NavLink to="/">Огляд</NavLink>
          <NavLink to="/workshops">Каталог занять</NavLink>
          <NavLink to="/bookings/new">Нове бронювання</NavLink>
          <NavLink to="/admin/workshops/new">Створити заняття</NavLink>
          <span className="fav-badge">Добірка: {favCount}</span>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <CatalogPage /> },
      { path: 'workshops', element: <CatalogPage /> },
      { path: 'workshops/:id', element: <ResourceDetailPage /> },
      { path: 'bookings/new', element: <NewBookingWizardPage /> },
      {
        path: 'admin/workshops/new',
        element: (
          <Suspense fallback={<StatusPanel kind="loading" title="Завантаження редактора..." />}>
            <AdminEditorPage />
          </Suspense>
        ),
      },
      {
        path: 'admin/workshops/:id/edit',
        element: (
          <Suspense fallback={<StatusPanel kind="loading" title="Завантаження редактора..." />}>
            <AdminEditorPage />
          </Suspense>
        ),
      },
      {
        path: '*',
        element: (
          <div>
            <StatusPanel kind="error" title="Сторінку не знайдено (404)" />
            <Link to="/workshops">На головну</Link>
          </div>
        ),
      },
    ],
  },
]);
