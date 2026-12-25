import React from 'react';
import { 
  Users, 
  Home, 
  UserCheck, 
  ArrowLeftRight, 
  Coins, 
  Bell, 
  Plus, 
  Sparkles, 
  ChevronRight, 
  Clock, 
  AlertCircle,
  FileSpreadsheet,
  CheckCircle,
  TrendingUp,
  MapPin,
  Calendar,
  Lock,
  ShieldCheck
} from 'lucide-react';
import type { 
  Household, 
  Resident, 
  DemographicChange, 
  Announcement, 
  Transaction, 
  DemographicStats, 
  FinanceSummary,
  VillageConfig,
  UserRole,
  CitizenAccount
} from '../types.ts';
import { formatCurrencyVND, formatDateVN, MOVEMENT_TYPE_LABELS } from '../utils/logic.ts';
import type { NavTab } from '../components/BottomNav.tsx';

interface HomeScreenProps {
  stats: DemographicStats;
  financeSummary: FinanceSummary;
  households: Household[];
  residents: Resident[];
  changes: DemographicChange[];
  announcements: Announcement[];
  villageConfig: VillageConfig;
  userRole: UserRole;
  currentCitizen?: CitizenAccount | null;
  onNavigateTab: (tab: NavTab) => void;
  onQuickAction: (action: 'household' | 'resident' | 'change' | 'transaction' | 'announcement' | 'auth') => void;
  onMarkAnnouncementRead: (id: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  stats,
  financeSummary,
  households,
  residents,
  changes,
  announcements,
  villageConfig,
  userRole,
  currentCitizen,
  onNavigateTab,
  onQuickAction,
  onMarkAnnouncementRead
}) => {
  const recentChanges = changes.slice(0, 4);
  const unreadAnnouncements = announcements.filter(a => !a.isRead);

  // Age percentages
  const livingCount = stats.totalResidents - stats.deceasedCount - stats.movedCount || 1;
  const pUnder18 = Math.round((stats.under18Count / livingCount) * 100);
  const pWorking = Math.round((stats.workingAgeCount / livingCount) * 100);
  const pElderly = Math.round((stats.elderlyCount / livingCount) * 100);

  return (
    <div className="space-y-6 pb-24">
      {/* Village Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-blue-700 via-blue-600 to-indigo-700 text-white p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            {userRole === 'ADMIN' ? (
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                Đang quản trị: Trưởng xóm {villageConfig.leaderName}
              </span>
            ) : userRole === 'CITIZEN' ? (
              <span className="flex items-center gap-1 text-emerald-200">
                <UserCheck className="w-3.5 h-3.5 text-emerald-300" />
                {currentCitizen
                  ? `Hộ dân: ${currentCitizen.hostName} – ${currentCitizen.householdCode} (Chỉ xem)`
                  : 'Tài khoản Hộ dân (Chế độ Chỉ xem công khai)'}
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-amber-300" />
                Chế độ Dân xóm (Chỉ xem công khai)
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Chào mừng đến với {villageConfig.villageName}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-blue-100 leading-relaxed">
            Xóm Chuông, Xã Phú Xuyên, Tỉnh Thái Nguyên. 
            Trưởng xóm: <strong>{villageConfig.leaderName}</strong> (SĐT thực tế: {villageConfig.leaderPhone}).
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {userRole === 'ADMIN' ? (
              <>
                <button
                  onClick={() => onQuickAction('household')}
                  className="px-4 py-2 bg-white text-blue-700 hover:bg-blue-50 text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Thêm hộ gia đình
                </button>
                <button
                  onClick={() => onQuickAction('resident')}
                  className="px-4 py-2 bg-blue-800/80 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold rounded-xl transition-all border border-blue-400/30 flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Thêm nhân khẩu
                </button>
                <button
                  onClick={() => onQuickAction('change')}
                  className="px-4 py-2 bg-blue-800/80 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold rounded-xl transition-all border border-blue-400/30 flex items-center gap-1.5"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                  Ghi biến động
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => onNavigateTab('households')}
                  className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white text-xs sm:text-sm font-bold rounded-xl transition-all border border-white/30 flex items-center gap-1.5"
                >
                  <Home className="w-4 h-4" />
                  Tra cứu hộ gia đình
                </button>
              </>
            )}
          </div>
        </div>

        {/* Decorative background circle */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute right-12 top-6 opacity-15 pointer-events-none hidden sm:block">
          <Users className="w-48 h-48" />
        </div>
      </div>

      {/* Primary Metrics Grid (Material 3 Cards) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Số liệu Dân cư & Hộ gia đình
          </h2>
          <button
            onClick={() => onNavigateTab('reports')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5"
          >
            Xem báo cáo chi tiết <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Card 1: Hộ gia đình */}
          <div 
            onClick={() => onNavigateTab('households')}
            className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-xs hover:shadow-md hover:border-blue-400 dark:hover:border-blue-500 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Tổng số hộ
              </span>
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 group-hover:scale-110 transition-transform">
                <Home className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {stats.activeHouseholds}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">hộ</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Đang hoạt động ({stats.archivedHouseholds} hộ lưu trữ)
            </p>
          </div>

          {/* Card 2: Nhân khẩu */}
          <div 
            onClick={() => onNavigateTab('residents')}
            className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-xs hover:shadow-md hover:border-emerald-400 dark:hover:border-emerald-500 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Tổng nhân khẩu
              </span>
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                <UserCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {stats.totalResidents}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">người</span>
            </div>
            <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              {stats.permanentCount} thường trú • {stats.temporaryStayCount} tạm trú
            </p>
          </div>

          {/* Card 3: Phân bố Giới tính */}
          <div 
            onClick={() => onNavigateTab('residents')}
            className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-xs hover:shadow-md hover:border-purple-400 dark:hover:border-purple-500 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Nam / Nữ / Khác
              </span>
              <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400 group-hover:scale-110 transition-transform">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                {stats.maleCount}
              </span>
              <span className="text-xs text-slate-400">/</span>
              <span className="text-xl sm:text-2xl font-extrabold text-pink-600 dark:text-pink-400">
                {stats.femaleCount}
              </span>
              <span className="text-xs text-slate-400">/</span>
              <span className="text-sm font-semibold text-slate-500">
                {stats.otherGenderCount}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {Math.round((stats.maleCount / (stats.totalResidents || 1)) * 100)}% Nam • {Math.round((stats.femaleCount / (stats.totalResidents || 1)) * 100)}% Nữ
            </p>
          </div>

          {/* Card 4: Quỹ tiền & Thu chi */}
          <div 
            onClick={() => onNavigateTab('finances')}
            className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-xs hover:shadow-md hover:border-amber-400 dark:hover:border-amber-500 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Quỹ xóm hiện có
              </span>
              <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 group-hover:scale-110 transition-transform">
                <Coins className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-lg sm:text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {formatCurrencyVND(financeSummary.balance)}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Thu: {formatCurrencyVND(financeSummary.totalIncome)}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Action Grid (Trưởng xóm only) */}
      {userRole === 'ADMIN' && (
      <div>
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          Truy Cập Nhanh & Tác Vụ
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          <button
            onClick={() => onQuickAction('household')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 text-left transition-all active:scale-95 group shadow-2xs"
          >
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <Home className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              Thêm hộ mới
            </span>
            <span className="text-[10px] text-slate-400">Tự tạo mã HG</span>
          </button>

          <button
            onClick={() => onQuickAction('resident')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-400 text-left transition-all active:scale-95 group shadow-2xs"
          >
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <UserCheck className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              Thêm nhân khẩu
            </span>
            <span className="text-[10px] text-slate-400">Hồ sơ công dân</span>
          </button>

          <button
            onClick={() => onQuickAction('change')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-amber-500 dark:hover:border-amber-400 text-left transition-all active:scale-95 group shadow-2xs"
          >
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              Ghi biến động
            </span>
            <span className="text-[10px] text-slate-400">Tạm trú / Chuyển</span>
          </button>

          <button
            onClick={() => onQuickAction('transaction')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-purple-500 dark:hover:border-purple-400 text-left transition-all active:scale-95 group shadow-2xs"
          >
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <Coins className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              Ghi thu / chi
            </span>
            <span className="text-[10px] text-slate-400">Biên lai quỹ</span>
          </button>

          <button
            onClick={() => onQuickAction('announcement')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-rose-500 dark:hover:border-rose-400 text-left transition-all active:scale-95 group shadow-2xs"
          >
            <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <Bell className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              Đăng thông báo
            </span>
            <span className="text-[10px] text-slate-400">Họp & vệ sinh</span>
          </button>

          <button
            onClick={() => onNavigateTab('reports')}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 text-left transition-all active:scale-95 group shadow-2xs"
          >
            <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              Xuất báo cáo
            </span>
            <span className="text-[10px] text-slate-400">CSV & In ấn</span>
          </button>
        </div>
      </div>
      )}

      {/* Two-column layout: Biến động gần đây & Thông báo mới */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Biến động dân cư gần đây */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-slate-200 dark:border-slate-700/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-amber-500" />
              Biến Động Dân Cư Gần Đây
            </h3>
            <button
              onClick={() => onNavigateTab('movements')}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center"
            >
              Xem tất cả ({stats.totalMovements}) <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentChanges.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-4 text-center">
              Chưa có biến động cư trú nào được ghi nhận.
            </p>
          ) : (
            <div className="space-y-3">
              {recentChanges.map((change) => {
                const labelInfo = MOVEMENT_TYPE_LABELS[change.type];
                return (
                  <div
                    key={change.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${labelInfo.badge}`}>
                          {labelInfo.label}
                        </span>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {change.residentName}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          ({change.residentCode})
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-1">
                        {change.reason}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Ngày: {formatDateVN(change.date)} • Phê duyệt: {change.approvedBy}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-1 rounded-md shrink-0">
                      {change.code}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Age Demographics mini bar */}
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-center text-xs mb-1.5 font-semibold text-slate-700 dark:text-slate-300">
              <span>Cơ cấu độ tuổi dân cư</span>
              <span className="text-slate-400 font-normal">Trẻ em: {pUnder18}% | Lao động: {pWorking}% | Cao tuổi: {pElderly}%</span>
            </div>
            <div className="h-3 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden flex">
              <div style={{ width: `${pUnder18}%` }} className="bg-sky-400 h-full" title={`Dưới 18 tuổi: ${stats.under18Count}`} />
              <div style={{ width: `${pWorking}%` }} className="bg-emerald-500 h-full" title={`18 - 60 tuổi: ${stats.workingAgeCount}`} />
              <div style={{ width: `${pElderly}%` }} className="bg-amber-500 h-full" title={`Trên 60 tuổi: ${stats.elderlyCount}`} />
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-sky-400" /> Trẻ em &lt;18 ({stats.under18Count})</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Lao động 18-60 ({stats.workingAgeCount})</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Cao tuổi &gt;60 ({stats.elderlyCount})</span>
            </div>
          </div>
        </div>

        {/* Right: Bảng tin thông báo xóm */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-slate-200 dark:border-slate-700/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Thông Báo & Họp Xóm
              </h3>
              {unreadAnnouncements.length > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                  {unreadAnnouncements.length} mới
                </span>
              )}
            </div>
            <button
              onClick={() => onNavigateTab('announcements')}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center"
            >
              Bảng tin xóm <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {announcements.slice(0, 3).map((ann) => {
              const isUrgent = ann.priority === 'KHAN_CAP';
              const isImportant = ann.priority === 'QUAN_TRONG';

              return (
                <div
                  key={ann.id}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    !ann.isRead 
                      ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900/60' 
                      : 'bg-slate-50 dark:bg-slate-900/50 border-slate-100 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {isUrgent && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white animate-pulse">
                            Khẩn cấp
                          </span>
                        )}
                        {isImportant && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white">
                            Quan trọng
                          </span>
                        )}
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                          {ann.title}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                        {ann.content}
                      </p>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDateVN(ann.publishDate)}
                        </span>
                        <span>• Tác giả: {ann.author}</span>
                      </div>
                    </div>

                    {!ann.isRead && (
                      <button
                        onClick={() => onMarkAnnouncementRead(ann.id)}
                        className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 shrink-0 px-2 py-1 bg-white dark:bg-slate-800 rounded-lg border border-blue-200 dark:border-blue-800 shadow-2xs"
                        title="Đánh dấu đã đọc"
                      >
                        Đã đọc
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
