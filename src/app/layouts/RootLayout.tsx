import React from 'react';
import { Outlet } from 'react-router';
import { BudgetProvider } from '../context/BudgetContext';
import { BottomNavigation } from '../components/BottomNavigation';
import { Toaster } from '../components/ui/sonner';

export function RootLayout() {
  return (
    <BudgetProvider>
      <div className="min-h-screen bg-background">
        <Outlet />
        <BottomNavigation />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: 'white',
              color: '#4A4A5E',
              border: '1px solid #FFB6D9',
              borderRadius: '20px',
            },
          }}
        />
      </div>
    </BudgetProvider>
  );
}
