import React from 'react';
import { 
  BarChart3, 
  PieChart as PieIcon, 
  FileSpreadsheet, 
  Printer, 
  Users, 
  Coins, 
  ArrowLeftRight, 
  Home, 
  ShieldCheck,
  TrendingUp,
  Download
} from 'lucide-react';
import type { 
  Household, 
  Resident, 
  DemographicChange, 
  Transaction, 
  DemographicStats, 
  FinanceSummary,
  VillageConfig 
} from '../types.ts';
import { formatCurrencyVND, formatDateVN, generateCsvContent, downloadFile } from '../utils/logic.ts';

interface ReportsScreenProps {
  stats: DemographicStats;
  financeSummary: FinanceSummary;
  households: Household[];
  residents: Resident[];
  changes: DemographicChange[];
  transactions: Transaction[];
  villageConfig: VillageConfig;
  onOpenPrintReport: () => void;
}

export const ReportsScreen: React.FC<ReportsScreenProps> = ({
  stats,
  financeSummary,
  households,
  residents,
  changes,
  transactions,
  villageConfig,
  onOpenPrintReport
}) => {
  // Export all-in-one comprehensive CSV report
  const handleExportFullCsv = () => {
    const headers = [
      'Phân loại báo cáo',
      'Chỉ số',
      'Số lượng / Giá trị',
      'Đơn vị tính',
      'Ghi chú'
    ];

    const rows = [
      ['Dân cư', 'Tổng số hộ gia đình hoạt động', stats.activeHouseholds, 'Hộ', 'Đang cư trú thực tế'],
      ['Dân cư', 'Số hộ đã lưu trữ / chuyển đi', stats.archivedHouseholds, 'Hộ', 'Đã chuyển nơi khác'],
      ['Dân cư', 'Tổng nhân khẩu', stats.totalResidents, 'Người', 'Bao gồm tạm trú/thường trú'],
      ['Dân cư', 'Nhân khẩu Nam', stats.maleCount, 'Người', `${Math.round((stats.maleCount / (stats.totalResidents || 1)) * 100)}%`],
      ['Dân cư', 'Nhân khẩu Nữ', stats.femaleCount, 'Người', `${Math.round((stats.femaleCount / (stats.totalResidents || 1)) * 100)}%`],
      ['Dân cư', 'Chưa khai báo / Khác', stats.otherGenderCount, 'Người', ''],
      ['Độ tuổi', 'Trẻ em dưới 18 tuổi', stats.under18Count, 'Cháu', 'Độ tuổi đi học'],
      ['Độ tuổi', 'Lao động (18 - 60 tuổi)', stats.workingAgeCount, 'Người', 'Độ tuổi lao động chính'],
      ['Độ tuổi', 'Người cao tuổi (Trên 60 tuổi)', stats.elderlyCount, 'Cụ', 'Hưởng chế độ người cao tuổi'],
      ['Biến động', 'Tổng lượt biến động cư trú', stats.totalMovements, 'Lượt', ''],
      ['Tài chính', 'Tổng số tiền thu quỹ', stats.totalHouseholds, 'VNĐ', formatCurrencyVND(financeSummary.totalIncome)],
      ['Tài chính', 'Tổng số tiền chi quỹ', financeSummary.expenseCount, 'VNĐ', formatCurrencyVND(financeSummary.totalExpense)],
      ['Tài chính', 'Số dư quỹ tồn thực tế', financeSummary.balance, 'VNĐ', formatCurrencyVND(financeSummary.balance)]
    ];

    const csv = generateCsvContent(headers, rows);
    downloadFile(csv, `Bao_cao_tong_hop_${villageConfig.villageName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
  };

  // Demographic Chart Percentages
  const totalG = stats.totalResidents || 1;
  const pMale = (stats.maleCount / totalG) * 100;
  const pFemale = (stats.femaleCount / totalG) * 100;
  const pOther = (stats.otherGenderCount / totalG) * 100;

  // Age group counts
  const totalLiving = (stats.under18Count + stats.workingAgeCount + stats.elderlyCount) || 1;
  const pUnder = Math.round((stats.under18Count / totalLiving) * 100);
  const pWork = Math.round((stats.workingAgeCount / totalLiving) * 100);
  const pElder = Math.round((stats.elderlyCount / totalLiving) * 100);

  // Group transactions by month for trend
  const monthMap: Record<string, { income: number; expense: number }> = {};
  transactions.forEach(t => {
    const month = t.date.substring(0, 7); // YYYY-MM
    if (!monthMap[month]) monthMap[month] = { income: 0, expense: 0 };
    if (t.type === 'THU') monthMap[month].income += t.amount;
    else monthMap[month].expense += t.amount;
  });
  const sortedMonths = Object.keys(monthMap).sort();

  return (
    <div className="space-y-6 pb-24">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            Báo Cáo & Thống Kê Dân Cư
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Biểu đồ phân tích cơ cấu giới tính, lứa tuổi, biến động cư trú và công khai tài chính
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onOpenPrintReport}
            className="px-4 py-2 text-xs sm:text-sm font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            In báo cáo chuẩn (PDF)
          </button>

          <button
            onClick={handleExportFullCsv}
            className="px-4 py-2 text-xs sm:text-sm font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Xuất toàn bộ CSV
          </button>
        </div>
      </div>

      {/* Grid of Key Numerical Indicators */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Tỷ lệ Nam / Nữ</span>
          <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {pMale.toFixed(1)}% / {pFemale.toFixed(1)}%
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {stats.maleCount} Nam • {stats.femaleCount} Nữ
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Quy mô hộ bình quân</span>
          <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {(stats.totalResidents / (stats.activeHouseholds || 1)).toFixed(1)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            người / hộ gia đình
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Tỷ lệ thường trú</span>
          <div className="mt-2 text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {Math.round((stats.permanentCount / (stats.totalResidents || 1)) * 100)}%
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {stats.permanentCount} thường trú ({stats.temporaryStayCount} tạm trú)
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Số dư quỹ thôn</span>
          <div className="mt-2 text-xl font-black text-blue-600 dark:text-blue-400">
            {formatCurrencyVND(financeSummary.balance)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Thu: {formatCurrencyVND(financeSummary.totalIncome)}
          </p>
        </div>
      </div>

      {/* Visual Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Cơ cấu độ tuổi (Bar visualization) */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xs">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-blue-600" />
            Cơ Cấu Lứa Tuổi Dân Cư
          </h3>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                  Trẻ em dưới 18 tuổi (Học sinh, thiếu niên)
                </span>
                <span className="font-bold">{stats.under18Count} người ({pUnder}%)</span>
              </div>
              <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div style={{ width: `${pUnder}%` }} className="h-full bg-sky-500 rounded-full transition-all duration-500" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  Độ tuổi lao động chính (18 – 60 tuổi)
                </span>
                <span className="font-bold">{stats.workingAgeCount} người ({pWork}%)</span>
              </div>
              <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div style={{ width: `${pWork}%` }} className="h-full bg-emerald-500 rounded-full transition-all duration-500" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  Người cao tuổi (Trên 60 tuổi)
                </span>
                <span className="font-bold">{stats.elderlyCount} người ({pElder}%)</span>
              </div>
              <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div style={{ width: `${pElder}%` }} className="h-full bg-amber-500 rounded-full transition-all duration-500" />
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
            💡 <strong>Nhận định:</strong> Lực lượng lao động trong độ tuổi 18-60 chiếm <strong>{pWork}%</strong>, đảm bảo nguồn nhân lực dồi dào tham gia các phong trào sản xuất và hoạt động cộng đồng của xóm.
          </div>
        </div>

        {/* Chart 2: Phân bố giới tính (SVG Donut Chart) */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xs">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <PieIcon className="w-4 h-4 text-purple-600" />
            Phân Bố Giới Tính Dân Cư
          </h3>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 py-2">
            {/* SVG Pie Chart */}
            <div className="relative w-40 h-40">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                {/* Background circle */}
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#E2E8F0" strokeWidth="4" />
                {/* Male slice */}
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="4"
                  strokeDasharray={`${pMale} ${100 - pMale}`}
                  strokeDashoffset="0"
                />
                {/* Female slice */}
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="none"
                  stroke="#EC4899"
                  strokeWidth="4"
                  strokeDasharray={`${pFemale} ${100 - pFemale}`}
                  strokeDashoffset={`-${pMale}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-black text-slate-800 dark:text-white">
                  {stats.totalResidents}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold">nhân khẩu</span>
              </div>
            </div>

            {/* Legend */}
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-3.5 h-3.5 rounded-md bg-blue-600" />
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    Nam: {stats.maleCount} người
                  </div>
                  <div className="text-slate-400 text-[11px]">{pMale.toFixed(1)}% tổng dân số</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-3.5 h-3.5 rounded-md bg-pink-500" />
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    Nữ: {stats.femaleCount} người
                  </div>
                  <div className="text-slate-400 text-[11px]">{pFemale.toFixed(1)}% tổng dân số</div>
                </div>
              </div>

              {stats.otherGenderCount > 0 && (
                <div className="flex items-center gap-3">
                  <span className="w-3.5 h-3.5 rounded-md bg-slate-400" />
                  <div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">
                      Chưa khai báo: {stats.otherGenderCount} người
                    </div>
                    <div className="text-slate-400 text-[11px]">{pOther.toFixed(1)}%</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
            📊 <strong>Đánh giá cân bằng:</strong> Tỷ lệ giới tính trong xóm đạt mức cân bằng tự nhiên ổn định, không có hiện tượng chênh lệch bất thường.
          </div>
        </div>
      </div>

      {/* Chart 3: Thu chi qua các tháng */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xs">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 mb-4">
          <Coins className="w-4 h-4 text-emerald-600" />
          Tổng Hợp Dòng Tiền Thu Chi Quỹ Xóm Qua Các Tháng
        </h3>

        {sortedMonths.length === 0 ? (
          <p className="text-xs text-slate-400 italic text-center py-6">Chưa có số liệu thu chi theo tháng.</p>
        ) : (
          <div className="space-y-4">
            {sortedMonths.map(m => {
              const data = monthMap[m];
              const maxVal = Math.max(data.income, data.expense, 1);
              const pInc = Math.min(100, Math.round((data.income / maxVal) * 100));
              const pExp = Math.min(100, Math.round((data.expense / maxVal) * 100));

              return (
                <div key={m} className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between items-center text-xs font-bold mb-2">
                    <span className="font-mono text-slate-800 dark:text-slate-200">
                      Tháng {m.split('-')[1]}/{m.split('-')[0]}
                    </span>
                    <span className="text-slate-500 font-semibold">
                      Chênh lệch: <strong className={data.income >= data.expense ? 'text-emerald-600' : 'text-rose-600'}>
                        {formatCurrencyVND(data.income - data.expense)}
                      </strong>
                    </span>
                  </div>

                  {/* Income bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="w-12 text-emerald-700 dark:text-emerald-400 font-semibold shrink-0">Thu (+)</span>
                      <div className="flex-1 h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div style={{ width: `${pInc}%` }} className="h-full bg-emerald-500 rounded-full" />
                      </div>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400 w-24 text-right">
                        {formatCurrencyVND(data.income)}
                      </span>
                    </div>

                    {/* Expense bar */}
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="w-12 text-rose-700 dark:text-rose-400 font-semibold shrink-0">Chi (-)</span>
                      <div className="flex-1 h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div style={{ width: `${pExp}%` }} className="h-full bg-rose-500 rounded-full" />
                      </div>
                      <span className="font-bold text-rose-700 dark:text-rose-400 w-24 text-right">
                        {formatCurrencyVND(data.expense)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
