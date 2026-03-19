import { createBrowserRouter } from 'react-router';
import { RootLayout } from './layouts/RootLayout';
import { Dashboard } from './pages/Dashboard';
import { Transactions } from './pages/Transactions';
import { Statistics } from './pages/Statistics';
import { Categories } from './pages/Categories';
import { SettingsExtended } from './pages/SettingsExtended';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    children: [
      { index: true, Component: Dashboard },
      { path: 'transactions', Component: Transactions },
      { path: 'statistics', Component: Statistics },
      { path: 'categories', Component: Categories },
      { path: 'settings', Component: SettingsExtended },
    ],
  },
]);