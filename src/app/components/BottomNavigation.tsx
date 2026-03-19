import React from 'react';
import { Link, useLocation } from 'react-router';
import { Home, Receipt, PieChart, FolderOpen, Settings } from 'lucide-react';
import { motion } from 'motion/react';

const navItems = [
  { path: '/', icon: Home, label: 'Accueil' },
  { path: '/transactions', icon: Receipt, label: 'Transactions' },
  { path: '/statistics', icon: PieChart, label: 'Stats' },
  { path: '/categories', icon: FolderOpen, label: 'Catégories' },
  { path: '/settings', icon: Settings, label: 'Paramètres' },
];

export function BottomNavigation() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#FFB6D9]/20 shadow-lg z-50">
      <div className="max-w-md mx-auto px-4 py-2">
        <div className="flex justify-around items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className="flex flex-col items-center justify-center min-w-0 flex-1 py-2 relative"
              >
                <motion.div
                  className={`p-2 rounded-2xl transition-colors ${
                    isActive
                      ? 'bg-gradient-to-br from-[#FFB6D9] to-[#D4ADFC]'
                      : 'bg-transparent'
                  }`}
                  whileTap={{ scale: 0.9 }}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? 'text-white' : 'text-[#9B9BAF]'
                    }`}
                  />
                </motion.div>
                <span
                  className={`text-xs mt-1 ${
                    isActive ? 'text-[#FFB6D9]' : 'text-[#9B9BAF]'
                  }`}
                >
                  {item.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-gradient-to-r from-[#FFB6D9] to-[#D4ADFC] rounded-full"
                  />
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
