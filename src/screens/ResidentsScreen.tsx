import React, { useState } from 'react';
import { 
  UserCheck, 
  Plus, 
  Search, 
  Filter, 
  Edit3, 
  Trash2, 
  Phone, 
  FileBadge2, 
  Calendar, 
  Briefcase, 
  ArrowLeftRight,
  FileSpreadsheet,
  Users,
  Eye
} from 'lucide-react';
import type { Resident, Household, UserRole, ResidentStatus, Gender } from '../types.ts';
import { 
  formatDateVN, 
  calculateAge, 
  generateCsvContent, 
  downloadFile,
  GENDER_LABELS, 
  RELATIONSHIP_LABELS, 
  RESIDENT_STATUS_LABELS 
} from '../utils/logic.ts';

interface ResidentsScreenProps {
  residents: Resident[];
  households: Household[];
  userRole: UserRole;
  visibleHouseholdId?: string | null;
  onAddResident: () => void;
  onEditResident: (resident: Resident) => void;
  onDeleteResident: (id: string) => void;
  onRecordMovement: (residentId: string) => void;
}

export const ResidentsScreen: React.FC<ResidentsScreenProps> = ({
  residents,
  households,
  userRole,
  visibleHouseholdId,
  onAddResident,
  onEditResident,
  onDeleteResident,
  onRecordMovement
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [genderFilter, setGenderFilter] = useState<string>('ALL');
  const [householdFilter, setHouseholdFilter] = useState<string>('ALL');
  const [selectedResidentDetail, setSelectedResidentDetail] = useState<Resident | null>(null);

  const accessibleHouseholds = visibleHouseholdId === undefined
    ? households
    : visibleHouseholdId
      ? households.filter(h => h.id === visibleHouseholdId)
      : [];

  const getHouseholdInfo = (hId: string) => {
    return accessibleHouseholds.find(h => h.id === hId);
  };

  const accessibleResidents = visibleHouseholdId === undefined
    ? residents
    : visibleHouseholdId
      ? residents.filter(r => r.householdId === visibleHouseholdId)
      : [];

  const filtered = accessibleResidents.filter(r => {
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    if (genderFilter !== 'ALL' && r.gender !== genderFilter) return false;
    if (householdFilter !== 'ALL' && r.householdId !== householdFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = r.fullName.toLowerCase().includes(q);
      const matchCode = r.code.toLowerCase().includes(q);
      const matchCitizen = r.citizenId?.toLowerCase().includes(q);
      const matchPhone = r.phone?.toLowerCase().includes(q);
      const h = getHouseholdInfo(r.householdId);
      const matchHousehold = h?.hostName.toLowerCase().includes(q) || h?.code.toLowerCase().includes(q);

      if (!matchName && !matchCode && !matchCitizen && !matchPhone && !matchHousehold) {
        return false;
      }
    }

    return true;
  });

  const handleExportCsv = () => {
    const headers = ['Mã NK', 'Họ và tên', 'Ngày sinh', 'Tuổi', 'Giới tính', 'Số CCCD', 'Số ĐT', 'Mã hộ', 'Chủ hộ', 'Quan hệ', 'Trạng thái', 'Nghề nghiệp'];
    const rows = filtered.map(r => {
      const h = getHouseholdInfo(r.householdId);
      return [
        r.code,
        r.fullName,
        formatDateVN(r.birthDate),
        calculateAge(r.birthDate),
        GENDER_LABELS[r.gender],
        r.citizenId || '',
        r.phone || '',
        h?.code || '',
        h?.hostName || '',
        RELATIONSHIP_LABELS[r.relationshipToHost],
        RESIDENT_STATUS_LABELS[r.status].label,
        r.occupation || ''
      ];
    });

    const csv = generateCsvContent(headers, rows);
    downloadFile(csv, `Danh_sach_nhan_khau_${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Quản Lý Hồ Sơ Nhân Khẩu
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
              {filtered.length} nhân khẩu
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Tra cứu thông tin cá nhân, quan hệ chủ hộ, CCCD và tình trạng cư trú
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5"
            title="Xuất danh sách nhân khẩu ra file Excel CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Xuất CSV
          </button>

          {userRole === 'ADMIN' && (
            <button
              onClick={onAddResident}
              className="px-4 py-2 text-xs sm:text-sm font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Thêm nhân khẩu
            </button>
          )}
        </div>
      </div>

      {/* Citizen Read-Only Notice */}
      {userRole !== 'ADMIN' && (
        <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-800 dark:text-emerald-300">
          <UserCheck className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>
            <strong>Chế độ Hộ dân tra cứu (Chỉ xem):</strong> Quý cư dân có quyền xem hồ sơ nhân khẩu trong xóm. Thao tác thêm nhân khẩu, chỉnh sửa hồ sơ hoặc khai báo biến động cư trú chỉ do <strong>Trưởng xóm</strong> thực hiện.
          </span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-xs space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo họ tên, mã NK (NK-xxx), CCCD, SĐT, tên chủ hộ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-emerald-500"
          />
        </div>

        {/* Filter dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Trạng thái cư trú:
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-emerald-500 text-slate-700 dark:text-slate-300"
            >
              <option value="ALL">Tất cả trạng thái</option>
              {(Object.keys(RESIDENT_STATUS_LABELS) as ResidentStatus[]).map(st => (
                <option key={st} value={st}>{RESIDENT_STATUS_LABELS[st].label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Giới tính:
            </label>
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-emerald-500 text-slate-700 dark:text-slate-300"
            >
              <option value="ALL">Tất cả giới tính</option>
              <option value="NAM">Nam</option>
              <option value="NU">Nữ</option>
              <option value="KHAC">Chưa khai báo / Khác</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Hộ gia đình:
            </label>
            <select
              value={householdFilter}
              onChange={(e) => setHouseholdFilter(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-emerald-500 text-slate-700 dark:text-slate-300 truncate"
            >
              <option value="ALL">Tất cả hộ gia đình ({accessibleHouseholds.length})</option>
              {accessibleHouseholds.map(h => (
                <option key={h.id} value={h.id}>[{h.code}] Hộ {h.hostName}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Residents Table / Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-700">
          <UserCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">
            Không tìm thấy nhân khẩu phù hợp
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Hãy kiểm tra lại bộ lọc hoặc thêm hồ sơ nhân khẩu mới.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-xs uppercase font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Mã NK</th>
                  <th className="py-3 px-4">Họ và tên</th>
                  <th className="py-3 px-4">Ngày sinh (Tuổi)</th>
                  <th className="py-3 px-4">Giới tính</th>
                  <th className="py-3 px-4">Hộ gia đình & Quan hệ</th>
                  <th className="py-3 px-4">CCCD / SĐT</th>
                  <th className="py-3 px-4">Trạng thái cư trú</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((resident) => {
                  const h = getHouseholdInfo(resident.householdId);
                  const statusInfo = RESIDENT_STATUS_LABELS[resident.status];
                  const age = calculateAge(resident.birthDate);

                  return (
                    <tr 
                      key={resident.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-750 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400">
                        {resident.code}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {resident.fullName}
                        </div>
                        {resident.occupation && (
                          <div className="text-[11px] text-slate-400">
                            {resident.occupation}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                        <div>{formatDateVN(resident.birthDate)}</div>
                        <span className="text-[11px] text-slate-400">({age} tuổi)</span>
                      </td>

                      <td className="py-3.5 px-4 text-xs font-semibold">
                        <span className={`inline-block px-2 py-0.5 rounded-full ${
                          resident.gender === 'NAM' 
                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300' 
                            : resident.gender === 'NU' 
                            ? 'bg-pink-50 text-pink-700 dark:bg-pink-950/40 dark:text-pink-300' 
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {GENDER_LABELS[resident.gender]}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-xs">
                        {h ? (
                          <div>
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              Hộ {h.hostName}
                            </span>
                            <span className="text-slate-400 ml-1">({h.code})</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Chưa gán hộ</span>
                        )}
                        <div className="text-[11px] text-blue-600 dark:text-blue-400 font-medium">
                          {RELATIONSHIP_LABELS[resident.relationshipToHost]}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                        {resident.citizenId ? (
                          <div className="font-mono">{resident.citizenId}</div>
                        ) : (
                          <span className="text-slate-400 italic">Chưa có CCCD</span>
                        )}
                        {resident.phone && (
                          <div className="text-[11px] text-slate-400">{resident.phone}</div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${statusInfo.bg} ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                        {(resident.status === 'TAM_TRU' || resident.status === 'TAM_VANG') && resident.temporaryUntil && (
                          <div className="text-[10px] text-slate-400 mt-1">
                            Hạn: {formatDateVN(resident.temporaryUntil)}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setSelectedResidentDetail(resident)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            title="Xem chi tiết hồ sơ"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {userRole === 'ADMIN' && (
                            <>
                              <button
                                onClick={() => onRecordMovement(resident.id)}
                                className="p-1.5 text-amber-500 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition-colors"
                                title="Khai báo biến động (Chuyển đi, tạm trú, tạm vắng)"
                              >
                                <ArrowLeftRight className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => onEditResident(resident)}
                                className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                title="Chỉnh sửa thông tin"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => onDeleteResident(resident.id)}
                                className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                                title="Xóa nhân khẩu"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Resident Detail Modal */}
      {selectedResidentDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden my-6">
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-emerald-600">
                  {selectedResidentDetail.code}
                </span>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {selectedResidentDetail.fullName}
                </h2>
              </div>
              <button
                onClick={() => setSelectedResidentDetail(null)}
                className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-3 text-sm">
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Giới tính:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{GENDER_LABELS[selectedResidentDetail.gender]}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Ngày sinh & Tuổi:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {formatDateVN(selectedResidentDetail.birthDate)} ({calculateAge(selectedResidentDetail.birthDate)} tuổi)
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Số CCCD / CMND:</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{selectedResidentDetail.citizenId || 'Chưa khai báo'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Số điện thoại:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedResidentDetail.phone || 'Chưa có'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Nghề nghiệp:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedResidentDetail.occupation || 'Tự do'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Hộ gia đình:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Hộ {getHouseholdInfo(selectedResidentDetail.householdId)?.hostName} ({getHouseholdInfo(selectedResidentDetail.householdId)?.code})
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Quan hệ với chủ hộ:</span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">{RELATIONSHIP_LABELS[selectedResidentDetail.relationshipToHost]}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-700">
                <span className="text-slate-500">Trạng thái cư trú:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{RESIDENT_STATUS_LABELS[selectedResidentDetail.status].label}</span>
              </div>
              {selectedResidentDetail.note && (
                <div className="py-2">
                  <span className="text-xs text-slate-400 block mb-1">Ghi chú thêm:</span>
                  <p className="text-xs italic bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    "{selectedResidentDetail.note}"
                  </p>
                </div>
              )}
            </div>

            <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 text-right">
              <button
                onClick={() => setSelectedResidentDetail(null)}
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
