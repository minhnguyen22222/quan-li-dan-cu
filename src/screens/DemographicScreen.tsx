import React, { useState } from 'react';
import { 
  ArrowLeftRight, 
  Plus, 
  Search, 
  Calendar, 
  User, 
  CheckCircle2, 
  Clock, 
  FileSpreadsheet, 
  Trash2, 
  Filter,
  Home
} from 'lucide-react';
import type { DemographicChange, UserRole, MovementType } from '../types.ts';
import { formatDateVN, generateCsvContent, downloadFile, MOVEMENT_TYPE_LABELS } from '../utils/logic.ts';

interface DemographicScreenProps {
  changes: DemographicChange[];
  userRole: UserRole;
  onAddChange: () => void;
  onDeleteChange: (id: string) => void;
}

export const DemographicScreen: React.FC<DemographicScreenProps> = ({
  changes,
  userRole,
  onAddChange,
  onDeleteChange
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');

  const filtered = changes.filter(c => {
    if (typeFilter !== 'ALL' && c.type !== typeFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = c.residentName.toLowerCase().includes(q);
      const matchCode = c.code.toLowerCase().includes(q);
      const matchResCode = c.residentCode.toLowerCase().includes(q);
      const matchReason = c.reason.toLowerCase().includes(q);
      const matchApprover = c.approvedBy.toLowerCase().includes(q);
      if (!matchName && !matchCode && !matchResCode && !matchReason && !matchApprover) {
        return false;
      }
    }

    return true;
  });

  const handleExportCsv = () => {
    const headers = ['Mã biến động', 'Họ tên nhân khẩu', 'Mã NK', 'Hình thức biến động', 'Ngày ghi nhận', 'Lý do', 'Người phê duyệt', 'Trạng thái', 'Từ hộ', 'Đến hộ', 'Ghi chú'];
    const rows = filtered.map(c => [
      c.code,
      c.residentName,
      c.residentCode,
      MOVEMENT_TYPE_LABELS[c.type].label,
      formatDateVN(c.date),
      c.reason,
      c.approvedBy,
      c.status === 'DA_DUYET' ? 'Đã duyệt' : 'Chờ duyệt',
      c.fromHouseholdName || '',
      c.toHouseholdName || '',
      c.notes || ''
    ]);

    const csv = generateCsvContent(headers, rows);
    downloadFile(csv, `Bien_dong_cu_tru_${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Quản Lý Biến Động Cư Trú
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
              {filtered.length} lượt
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Ghi nhận chuyển đến, chuyển đi, đăng ký tạm trú, tạm vắng và thay đổi hộ gia đình
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5"
            title="Xuất bảng thống kê biến động ra file Excel CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Xuất CSV
          </button>

          {userRole === 'ADMIN' && (
            <button
              onClick={onAddChange}
              className="px-4 py-2 text-xs sm:text-sm font-bold rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Ghi biến động mới
            </button>
          )}
        </div>
      </div>

      {/* Citizen Read-Only Notice */}
      {userRole !== 'ADMIN' && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs text-amber-800 dark:text-amber-300">
          <User className="w-4 h-4 shrink-0 text-amber-600" />
          <span>
            <strong>Chế độ Hộ dân tra cứu (Chỉ xem):</strong> Quý cư dân có quyền theo dõi biến động cư trú của xóm. Quyền khai báo, duyệt hoặc xóa biến động do <strong>Trưởng xóm</strong> quản lý và cập nhật.
          </span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-xs flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo họ tên nhân khẩu, mã BD, lý do, người phê duyệt..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-amber-500"
          />
        </div>

        {/* Type pills filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setTypeFilter('ALL')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all shrink-0 ${
              typeFilter === 'ALL'
                ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            Tất cả ({changes.length})
          </button>
          {(Object.keys(MOVEMENT_TYPE_LABELS) as MovementType[]).map(t => {
            const count = changes.filter(c => c.type === t).length;
            const isSelected = typeFilter === t;
            return (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all shrink-0 ${
                  isSelected
                    ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {MOVEMENT_TYPE_LABELS[t].label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Movement List */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-700">
          <ArrowLeftRight className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">
            Chưa có ghi nhận biến động nào
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Bấm nút "Ghi biến động mới" để lưu trữ chuyển đến, tạm trú, tạm vắng hoặc chuyển đi.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const labelInfo = MOVEMENT_TYPE_LABELS[item.type];

            return (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700/80 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                      {item.code}
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${labelInfo.badge}`}>
                      {labelInfo.label}
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.residentName}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      ({item.residentCode})
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 font-medium mt-1.5">
                    Lý do: <span className="font-normal text-slate-600 dark:text-slate-400">{item.reason}</span>
                  </p>

                  {(item.fromHouseholdName || item.toHouseholdName) && (
                    <div className="flex items-center gap-2 mt-1 text-xs text-purple-700 dark:text-purple-300">
                      <Home className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {item.fromHouseholdName ? `Từ: ${item.fromHouseholdName}` : ''}
                        {item.fromHouseholdName && item.toHouseholdName ? ' → ' : ''}
                        {item.toHouseholdName ? `Sang: ${item.toHouseholdName}` : ''}
                      </span>
                    </div>
                  )}

                  {item.notes && (
                    <p className="text-[11px] text-slate-400 mt-1 italic">
                      Ghi chú: {item.notes}
                    </p>
                  )}

                  <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Ngày ghi: <strong>{formatDateVN(item.date)}</strong>
                    </span>
                    <span>• Người phê duyệt: <strong>{item.approvedBy}</strong></span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-700 shrink-0">
                  <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Đã ghi sổ</span>
                  </div>

                  {userRole === 'ADMIN' && (
                    <button
                      onClick={() => onDeleteChange(item.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                      title="Xóa biến động"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
