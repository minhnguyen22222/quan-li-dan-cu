import React, { useState } from 'react';
import { 
  Coins, 
  Plus, 
  Search, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Filter, 
  FileSpreadsheet, 
  Printer, 
  Calendar, 
  User, 
  FileText,
  Trash2,
  Wallet
} from 'lucide-react';
import type { Transaction, UserRole, FinanceSummary } from '../types.ts';
import { formatCurrencyVND, formatDateVN, generateCsvContent, downloadFile } from '../utils/logic.ts';

interface FinancesScreenProps {
  transactions: Transaction[];
  financeSummary: FinanceSummary;
  userRole: UserRole;
  onAddTransaction: () => void;
  onDeleteTransaction: (id: string) => void;
  onPrintReport: () => void;
}

export const FinancesScreen: React.FC<FinancesScreenProps> = ({
  transactions,
  financeSummary,
  userRole,
  onAddTransaction,
  onDeleteTransaction,
  onPrintReport
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'THU' | 'CHI'>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');

  // Collect distinct months (YYYY-MM)
  const months = Array.from(new Set(transactions.map(t => t.date.substring(0, 7)))).sort().reverse();

  const filtered = transactions.filter(t => {
    if (typeFilter !== 'ALL' && t.type !== typeFilter) return false;
    if (selectedMonth !== 'ALL' && !t.date.startsWith(selectedMonth)) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchDesc = t.description.toLowerCase().includes(q);
      const matchCat = t.category.toLowerCase().includes(q);
      const matchPayer = t.payerOrReceiver.toLowerCase().includes(q);
      const matchCode = t.code.toLowerCase().includes(q);
      const matchReceipt = t.receiptNo?.toLowerCase().includes(q);
      if (!matchDesc && !matchCat && !matchPayer && !matchCode && !matchReceipt) {
        return false;
      }
    }

    return true;
  });

  const handleExportCsv = () => {
    const headers = ['Mã phiếu', 'Số chứng từ', 'Loại', 'Danh mục', 'Số tiền (VNĐ)', 'Ngày ghi sổ', 'Đối tượng nộp/nhận', 'Nội dung diễn giải', 'Người ghi chép'];
    const rows = filtered.map(t => [
      t.code,
      t.receiptNo || '',
      t.type === 'THU' ? 'Thu (+)' : 'Chi (-)',
      t.category,
      t.amount,
      formatDateVN(t.date),
      t.payerOrReceiver,
      t.description,
      t.recorder
    ]);

    const csv = generateCsvContent(headers, rows);
    downloadFile(csv, `So_quy_thu_chi_${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Top Fund Balance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Số dư hiện tại */}
        <div className="p-6 rounded-3xl bg-linear-to-br from-blue-600 to-indigo-700 text-white shadow-lg flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-blue-100 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-blue-200" />
              Số dư quỹ tồn thực tế
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2 tracking-tight">
              {formatCurrencyVND(financeSummary.balance)}
            </h2>
            <p className="text-xs text-blue-200 mt-1">
              Tính đến ngày hôm nay
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
            <Coins className="w-6 h-6 text-amber-300" />
          </div>
        </div>

        {/* Tổng thu */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <ArrowDownLeft className="w-4 h-4" />
              Tổng các khoản thu ({financeSummary.incomeCount} phiếu)
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-2">
              +{formatCurrencyVND(financeSummary.totalIncome)}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Quỹ an ninh, khuyến học, đóng góp...
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        </div>

        {/* Tổng chi */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
              <ArrowUpRight className="w-4 h-4" />
              Tổng các khoản chi ({financeSummary.expenseCount} phiếu)
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-2">
              -{formatCurrencyVND(financeSummary.totalExpense)}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Sửa đèn đường, đổ bê tông, thăm hỏi...
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Control Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Sổ Quỹ Thu Chi Thôn Xóm
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Minh bạch, công khai ngân quỹ phục vụ toàn dân
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onPrintReport}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5"
            title="In sổ quỹ thu chi / Lưu PDF"
          >
            <Printer className="w-4 h-4" />
            In sổ quỹ
          </button>

          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5"
            title="Xuất Excel CSV có dấu tiếng Việt"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Xuất CSV
          </button>

          {userRole === 'ADMIN' && (
            <button
              onClick={onAddTransaction}
              className="px-4 py-2 text-xs sm:text-sm font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Ghi khoản thu / chi
            </button>
          )}
        </div>
      </div>

      {/* Citizen Read-Only Notice */}
      {userRole !== 'ADMIN' && (
        <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-800 dark:text-emerald-300">
          <Wallet className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>
            <strong>Chế độ Hộ dân tra cứu (Chỉ xem):</strong> Sổ quỹ xóm được công khai minh bạch cho toàn thể nhân dân tra cứu và giám sát. Việc lập phiếu thu/chi quỹ do <strong>Trưởng xóm</strong> và ban cán sự quản lý.
          </span>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-xs flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo nội dung thu chi, danh mục, người nộp/nhận, số phiếu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
          />
        </div>

        {/* Type selector */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setTypeFilter('ALL')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
              typeFilter === 'ALL'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            Tất cả ({transactions.length})
          </button>
          <button
            onClick={() => setTypeFilter('THU')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
              typeFilter === 'THU'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            Khoản Thu ({financeSummary.incomeCount})
          </button>
          <button
            onClick={() => setTypeFilter('CHI')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
              typeFilter === 'CHI'
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            Khoản Chi ({financeSummary.expenseCount})
          </button>
        </div>

        {/* Month selector */}
        {months.length > 0 && (
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-700 dark:text-slate-300"
          >
            <option value="ALL">Tất cả các tháng</option>
            {months.map(m => (
              <option key={m} value={m}>Tháng {m.split('-')[1]}/{m.split('-')[0]}</option>
            ))}
          </select>
        )}
      </div>

      {/* Transactions Table */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-700">
          <Coins className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">
            Không có giao dịch thu chi nào phù hợp
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Hãy đổi điều kiện tìm kiếm hoặc ghi nhận khoản thu/chi mới.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-xs uppercase font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Mã / Phiếu</th>
                  <th className="py-3 px-4">Ngày</th>
                  <th className="py-3 px-4">Nội dung diễn giải</th>
                  <th className="py-3 px-4">Danh mục</th>
                  <th className="py-3 px-4">Đối tượng nộp/nhận</th>
                  <th className="py-3 px-4 text-right">Số tiền</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((tx) => {
                  const isIncome = tx.type === 'THU';

                  return (
                    <tr 
                      key={tx.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-750 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-xs text-slate-800 dark:text-slate-200 block">
                          {tx.receiptNo || tx.code}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {tx.code}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {formatDateVN(tx.date)}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 dark:text-white line-clamp-1">
                          {tx.description}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Người ghi: {tx.recorder}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium">
                          {tx.category}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-300">
                        {tx.payerOrReceiver}
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span className={`text-sm font-extrabold ${
                          isIncome 
                            ? 'text-emerald-600 dark:text-emerald-400' 
                            : 'text-rose-600 dark:text-rose-400'
                        }`}>
                          {isIncome ? '+' : '-'}{formatCurrencyVND(tx.amount)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {userRole === 'ADMIN' && (
                          <button
                            onClick={() => onDeleteTransaction(tx.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                            title="Xóa phiếu thu chi"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
