import React, { useState } from 'react';
import { 
  Home, 
  Plus, 
  Search, 
  Filter, 
  Archive, 
  Edit3, 
  Trash2, 
  Users, 
  Phone, 
  MapPin, 
  ChevronRight,
  RotateCcw,
  UserCheck,
  CheckCircle2,
  FileSpreadsheet
} from 'lucide-react';
import type { Household, Resident, UserRole } from '../types.ts';
import { formatDateVN, generateCsvContent, downloadFile, RELATIONSHIP_LABELS, RESIDENT_STATUS_LABELS } from '../utils/logic.ts';

interface HouseholdsScreenProps {
  households: Household[];
  residents: Resident[];
  userRole: UserRole;
  visibleHouseholdId?: string | null;
  onAddHousehold: () => void;
  onEditHousehold: (household: Household) => void;
  onArchiveHousehold: (id: string, isArchived: boolean) => void;
  onDeleteHousehold: (id: string) => void;
  onAddResidentForHousehold: (householdId: string) => void;
}

export const HouseholdsScreen: React.FC<HouseholdsScreenProps> = ({
  households,
  residents,
  userRole,
  visibleHouseholdId,
  onAddHousehold,
  onEditHousehold,
  onArchiveHousehold,
  onDeleteHousehold,
  onAddResidentForHousehold
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState<string>('ALL');
  const [showArchived, setShowArchived] = useState(false);
  const [selectedHouseholdDetail, setSelectedHouseholdDetail] = useState<Household | null>(null);

  const accessibleHouseholds = visibleHouseholdId === undefined
    ? households
    : visibleHouseholdId
      ? households.filter(h => h.id === visibleHouseholdId)
      : [];

  // Unique areas
  const areas = Array.from(new Set(accessibleHouseholds.map(h => h.area))).filter(Boolean);

  // Filtered households
  const filtered = accessibleHouseholds.filter(h => {
    // Archived filter
    if (!showArchived && h.isArchived) return false;
    if (showArchived && !h.isArchived) return false;

    // Area filter
    if (selectedArea !== 'ALL' && h.area !== selectedArea) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = h.hostName.toLowerCase().includes(q);
      const matchCode = h.code.toLowerCase().includes(q);
      const matchAddress = h.address.toLowerCase().includes(q);
      const matchPhone = h.hostPhone?.toLowerCase().includes(q);
      if (!matchName && !matchCode && !matchAddress && !matchPhone) return false;
    }

    return true;
  });

  const getHouseholdMembers = (householdId: string) => {
    return residents.filter(r => r.householdId === householdId);
  };

  const handleExportCsv = () => {
    const headers = ['Mã hộ', 'Tên chủ hộ', 'Số CCCD', 'Số điện thoại', 'Địa chỉ', 'Khu vực', 'Số thành viên', 'Trạng thái', 'Ghi chú'];
    const rows = filtered.map(h => {
      const memberCount = getHouseholdMembers(h.id).length;
      return [
        h.code,
        h.hostName,
        h.hostCitizenId || '',
        h.hostPhone || '',
        h.address,
        h.area,
        memberCount,
        h.isArchived ? 'Đã lưu trữ' : 'Đang hoạt động',
        h.note || ''
      ];
    });

    const csv = generateCsvContent(headers, rows);
    downloadFile(csv, `Danh_sach_ho_gia_dinh_${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Quản Lý Hộ Gia Đình
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
              {filtered.length} hộ
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Theo dõi sổ hộ gia đình, mã hộ nội bộ, địa chỉ và thành viên cư trú
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5"
            title="Xuất bảng Excel CSV có dấu tiếng Việt"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Xuất CSV
          </button>

          {userRole === 'ADMIN' && (
            <button
              onClick={onAddHousehold}
              className="px-4 py-2 text-xs sm:text-sm font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Thêm hộ gia đình
            </button>
          )}
        </div>
      </div>

      {/* Citizen Read-Only Notice */}
      {userRole !== 'ADMIN' && (
        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs text-blue-800 dark:text-blue-300">
          <UserCheck className="w-4 h-4 shrink-0 text-blue-600" />
          <span>
            <strong>Chế độ Hộ dân tra cứu (Chỉ xem):</strong> Quý cư dân có quyền xem danh sách hộ và thông tin công khai. Quyền thêm mới, sửa hoặc lưu trữ hộ do <strong>Trưởng xóm</strong> quản lý trực tiếp.
          </span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-xs flex flex-col md:flex-row gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo tên chủ hộ, mã hộ (HG-xxx), địa chỉ, SĐT..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
          />
        </div>

        {/* Area filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 text-slate-700 dark:text-slate-300"
          >
            <option value="ALL">Tất cả khu vực ({areas.length})</option>
            {areas.map(a => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>

          {/* Toggle Archived */}
          <button
            onClick={() => setShowArchived(!showArchived)}
            className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1.5 shrink-0 ${
              showArchived
                ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300'
                : 'bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-400 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            {showArchived ? 'Đang xem hộ lưu trữ' : 'Xem hộ đã lưu trữ'}
          </button>
        </div>
      </div>

      {/* Household Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-700">
          <Home className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">
            Không tìm thấy hộ gia đình nào
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Hãy thử tìm kiếm với từ khóa khác hoặc thêm hộ gia đình mới vào hệ thống.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((household) => {
            const members = getHouseholdMembers(household.id);
            return (
              <div
                key={household.id}
                className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-slate-200 dark:border-slate-700/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top: Code & Area */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                      {household.code}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                      {household.area}
                    </span>
                  </div>

                  {/* Host Name */}
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-2">
                    Hộ {household.hostName}
                  </h3>

                  {/* Address & Phone */}
                  <div className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{household.address}</span>
                    </p>
                    {household.hostPhone && (
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{household.hostPhone}</span>
                      </p>
                    )}
                  </div>

                  {/* Members pill */}
                  <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                    <Users className="w-3.5 h-3.5" />
                    <span>{members.length} nhân khẩu</span>
                  </div>

                  {/* Note */}
                  {household.note && (
                    <p className="text-[11px] text-slate-400 mt-2 italic line-clamp-1">
                      "{household.note}"
                    </p>
                  )}
                </div>

                {/* Footer buttons */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSelectedHouseholdDetail(household)}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 dark:text-blue-400 flex items-center gap-1"
                  >
                    Xem thành viên ({members.length}) <ChevronRight className="w-3 h-3" />
                  </button>

                  {userRole === 'ADMIN' && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEditHousehold(household)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                        title="Chỉnh sửa thông tin hộ"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onArchiveHousehold(household.id, !household.isArchived)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          household.isArchived
                            ? 'text-emerald-600 hover:bg-emerald-50'
                            : 'text-amber-500 hover:bg-amber-50'
                        }`}
                        title={household.isArchived ? 'Khôi phục hộ hoạt động' : 'Lưu trữ hộ này'}
                      >
                        {household.isArchived ? <RotateCcw className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                      </button>

                      <button
                        onClick={() => onDeleteHousehold(household.id)}
                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                        title="Xóa vĩnh viễn hộ gia đình"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Household Detail Modal showing all family members */}
      {selectedHouseholdDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden my-6">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                  {selectedHouseholdDetail.code}
                </span>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Chi Tiết Sổ Hộ: {selectedHouseholdDetail.hostName}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedHouseholdDetail.address} – {selectedHouseholdDetail.area}
                </p>
              </div>
              <button
                onClick={() => setSelectedHouseholdDetail(null)}
                className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
              >
                ✕
              </button>
            </div>

            {/* Members List */}
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-600" />
                  Danh Sách Nhân Khẩu Trong Hộ ({getHouseholdMembers(selectedHouseholdDetail.id).length})
                </h4>

                {userRole === 'ADMIN' && (
                  <button
                    onClick={() => {
                      const hId = selectedHouseholdDetail.id;
                      setSelectedHouseholdDetail(null);
                      onAddResidentForHousehold(hId);
                    }}
                    className="px-3 py-1 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-all"
                  >
                    + Thêm thành viên
                  </button>
                )}
              </div>

              {getHouseholdMembers(selectedHouseholdDetail.id).length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 italic bg-slate-50 dark:bg-slate-900 rounded-2xl">
                  Chưa có nhân khẩu nào được gán vào hộ này.
                </div>
              ) : (
                <div className="space-y-2">
                  {getHouseholdMembers(selectedHouseholdDetail.id).map((member) => {
                    const statusInfo = RESIDENT_STATUS_LABELS[member.status];
                    return (
                      <div
                        key={member.id}
                        className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900 dark:text-white">
                              {member.fullName}
                            </span>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-semibold">
                              {RELATIONSHIP_LABELS[member.relationshipToHost]}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            Mã: <span className="font-mono">{member.code}</span> • Ngày sinh: {formatDateVN(member.birthDate)} • Giới tính: {member.gender === 'NAM' ? 'Nam' : member.gender === 'NU' ? 'Nữ' : 'Khác'}
                          </p>
                          {member.occupation && (
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Nghề nghiệp: {member.occupation} {member.phone ? `• SĐT: ${member.phone}` : ''}
                            </p>
                          )}
                        </div>

                        <div className="text-right">
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${statusInfo.bg} ${statusInfo.color}`}>
                            {statusInfo.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 text-right">
              <button
                onClick={() => setSelectedHouseholdDetail(null)}
                className="px-5 py-2 text-xs font-bold bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-full text-slate-700 dark:text-slate-200"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
