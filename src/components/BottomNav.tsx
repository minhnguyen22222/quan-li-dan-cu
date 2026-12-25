import React from 'react';
import { 
  Home, 
  Users, 
  UserCheck, 
  ArrowLeftRight, 
  Coins, 
  Bell, 
  BarChart3, 
  Settings
} from 'lucide-react';
import type { UserRole } from '../types.ts';

export type NavTab = 
  | 'home' 
  | 'households' 
  | 'residents' 
  | 'movements' 
  | 'finances' 
  | 'announcements' 
  | 'reports' 
  | 'settings';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  unreadAnnouncementsCount: number;
  userRole: UserRole;
  isLeaderRoute: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  unreadAnnouncementsCount,
  userRole,
  isLeaderRoute
}) => {
  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: 'Trang chủ', icon: <Home className="w-5 h-5" /> },
    { id: 'households', label: 'Hộ gia đình', icon: <Users className="w-5 h-5" /> },
    { id: 'residents', label: 'Nhân khẩu', icon: <UserCheck className="w-5 h-5" /> },
    { id: 'movements', label: 'Biến động', icon: <ArrowLeftRight className="w-5 h-5" /> },
    { id: 'finances', label: 'Thu chi', icon: <Coins className="w-5 h-5" /> },
    { 
      id: 'announcements', 
      label: 'Thông báo', 
      icon: <Bell className="w-5 h-5" />, 
      badge: unreadAnnouncementsCount > 0 ? unreadAnnouncementsCount : undefined 
    },
    { id: 'reports', label: 'Báo cáo', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'settings', label: 'Cài đặt', icon: <Settings className="w-5 h-5" /> },
  ];

  const visibleNavItems: typeof navItems = navItems.filter(item => {
    if (isLeaderRoute) return true;
    if (userRole === 'CITIZEN') {
      return ['home', 'households', 'residents', 'finances', 'announcements'].includes(item.id);
    }
    if (userRole === 'VIEWER') {
      return ['home', 'finances', 'announcements'].includes(item.id);
    }
    return true;
  });

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 shadow-lg no-print transition-colors">
      <div className="max-w-7xl mx-auto px-2 sm:px-4">
        <div className="flex items-center justify-around sm:justify-center sm:gap-2 md:gap-4 py-1.5 overflow-x-auto no-scrollbar">
          {visibleNavItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center min-w-[56px] sm:min-w-[72px] py-1 px-2 rounded-2xl transition-all duration-200 relative group cursor-pointer ${
                  isActive 
                    ? 'text-blue-700 dark:text-blue-400 font-semibold' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
                title={item.label}
              >
                {/* Material 3 active pill background */}
                <div
                  className={`w-12 h-7 rounded-full flex items-center justify-center transition-all duration-200 relative ${
                    isActive
                      ? 'bg-blue-100 dark:bg-blue-900/50 scale-100'
                      : 'bg-transparent group-hover:bg-slate-100 dark:group-hover:bg-slate-800/60'
                  }`}
                >
                  {item.icon}
                  {item.badge !== undefined && (
                    <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center shadow-xs">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] sm:text-xs mt-0.5 tracking-tight truncate max-w-[68px]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
