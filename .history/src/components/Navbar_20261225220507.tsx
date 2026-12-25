import React from 'react';
import { 
  Building2, 
  Search, 
  Plus, 
  ShieldCheck, 
  Moon, 
  Sun, 
  Printer, 
  Lock,
  RotateCcw,
  UserCheck
} from 'lucide-react';
import type { UserRole, VillageConfig, CitizenAccount } from '../types.ts';

interface NavbarProps {
  villageConfig: VillageConfig;
  userRole: UserRole;
  currentCitizen?: CitizenAccount | null;
  isLeaderRoute: boolean;
  onRoleChange: (role: UserRole) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onQuickAction: (action: 'household' | 'resident' | 'change' | 'transaction' | 'announcement' | 'auth') => void;
  onPrintReport: () => void;
  onResetData: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  villageConfig,
  userRole,
  currentCitizen,
  isLeaderRoute,
  onRoleChange,
  isDarkMode,
  onToggleDarkMode,
  onQuickAction,
  onPrintReport,
  onResetData,
  searchQuery,
  onSearchChange
}) => {
  const [showQuickMenu, setShowQuickMenu] = React.useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors shadow-xs no-print">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-3">
          {/* Brand & Village Name */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
              <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-bold text-base sm:text-lg text-slate-900 dark:text-white tracking-tight truncate">
                  Xóm Chuông
                </span>
                <span className="hidden sm:inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 shrink-0">
                  Material 3
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate max-w-[125px] sm:max-w-xs">
                XÓM cHUÔNG, XÃ PHÚ XUYÊN, TỈNH THÁI NGUYÊN
              </p>
            </div>
          </div>

          {/* Search Input */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                aria-label="Tìm nhanh hộ gia đình, nhân khẩu, số CCCD"
                placeholder="Tìm nhanh hộ gia đình, nhân khẩu, số CCCD..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-full border border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Action buttons & Real Role Status */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Quick reset to original initial data (ADMIN only) */}
            {userRole === 'ADMIN' && (
              <button
                onClick={onResetData}
                aria-label="Đặt lại toàn bộ số liệu về ban đầu"
                className="p-1.5 sm:p-2 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                title="Đặt lại toàn bộ số liệu về ban đầu"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}

            {/* Print preview button (hidden on narrow mobile to keep header clean) */}
            <button
              onClick={onPrintReport}
              aria-label="In báo cáo dân cư và thu chi"
              className="hidden sm:inline-flex p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title="In báo cáo dân cư & thu chi"
            >
              <Printer className="w-4 h-4" />
            </button>

            {/* Dark mode toggle */}
            <button
              onClick={onToggleDarkMode}
              aria-label={isDarkMode ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
              className="p-1.5 sm:p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title={isDarkMode ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Quick Action dropdown (Only visible / accessible for Leader) */}
            {userRole === 'ADMIN' && (
              <div className="relative">
                <button
                  onClick={() => setShowQuickMenu(!showQuickMenu)}
                  aria-label="Thêm mới"
                  className="flex items-center gap-1 px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-bold rounded-lg bg-blue-600 text-white hover:bg-blue-700 active:scale-95 transition-all shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Thêm mới</span>
                </button>

                {showQuickMenu && (
                  <div 
                    className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 py-1.5 z-50 text-sm animate-in fade-in zoom-in-95 duration-100"
                    onClick={() => setShowQuickMenu(false)}
                  >
                    <button
                      onClick={() => onQuickAction('household')}
                      className="w-full text-left px-4 py-2 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-2"
                    >
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      Thêm hộ gia đình
                    </button>
                    <button
                      onClick={() => onQuickAction('resident')}
                      className="w-full text-left px-4 py-2 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-2"
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Thêm nhân khẩu mới
                    </button>
                    <button
                      onClick={() => onQuickAction('change')}
                      className="w-full text-left px-4 py-2 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-2"
                    >
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      Ghi biến động cư trú
                    </button>
                    <button
                      onClick={() => onQuickAction('transaction')}
                      className="w-full text-left px-4 py-2 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-2"
                    >
                      <span className="w-2 h-2 rounded-full bg-purple-500" />
                      Ghi khoản thu / chi
                    </button>
                    <button
                      onClick={() => onQuickAction('announcement')}
                      className="w-full text-left px-4 py-2 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-2"
                    >
                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                      Đăng thông báo xóm
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Role Authentication Badge & Switcher */}
            {userRole === 'ADMIN' ? (
              <div className="flex items-center gap-1 sm:gap-1.5">
                <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span className="hidden md:inline">Trưởng xóm: {villageConfig.leaderName}</span>
                  <span className="md:hidden">Trưởng xóm</span>
                </div>
                <button
                  onClick={() => onRoleChange('VIEWER')}
                  className="px-2 py-1.5 sm:py-1 text-[11px] font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors whitespace-nowrap"
                  title="Đăng xuất quyền Trưởng xóm"
                >
                  Thoát
                </button>
              </div>
            ) : userRole === 'CITIZEN' ? (
              <div className="flex items-center gap-1 sm:gap-1.5">
                <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="hidden md:inline">Hộ dân: {currentCitizen?.hostName || currentCitizen?.householdCode} (Chỉ xem)</span>
                  <span className="md:hidden">Hộ dân</span>
                </div>
                <button
                  onClick={() => onRoleChange('VIEWER')}
                  className="px-2 py-1.5 sm:py-1 text-[11px] font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors whitespace-nowrap"
                  title="Đăng xuất tài khoản hộ dân"
                >
                  Thoát
                </button>
              </div>
            ) : isLeaderRoute ? (
              <button
                onClick={() => onQuickAction('auth')}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800 transition-all active:scale-95 shadow-2xs whitespace-nowrap"
                title="Đăng nhập Trưởng xóm (để chỉnh sửa) hoặc Hộ dân (để tra cứu)"
              >
                <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span className="hidden sm:inline">Dân chỉ xem (Bấm đăng nhập)</span>
                <span className="sm:hidden">Đăng nhập</span>
              </button>
            ) : (
              <button
                onClick={() => onQuickAction('auth')}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800 transition-all active:scale-95 shadow-2xs whitespace-nowrap"
                title="Đăng nhập bằng CCCD chủ hộ và mật khẩu do Trưởng xóm cấp"
              >
                <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span className="hidden sm:inline">Đăng nhập hộ gia đình</span>
                <span className="sm:hidden">Đăng nhập</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
