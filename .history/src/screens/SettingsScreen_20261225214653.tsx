import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  ShieldCheck, 
  Download, 
  Upload, 
  RotateCcw, 
  Moon, 
  Sun, 
  Building2, 
  Phone, 
  User, 
  Check, 
  Save,
  Lock,
  Unlock,
  UserPlus,
  UserCheck,
  Trash2,
  Users,
  Info
} from 'lucide-react';
import type { VillageConfig, UserRole, CitizenAccount } from '../types.ts';
import { formatDateVN } from '../utils/logic.ts';

interface SettingsScreenProps {
  villageConfig: VillageConfig;
  userRole: UserRole;
  currentCitizen?: CitizenAccount | null;
  isLeaderRoute: boolean;
  citizenAccounts: CitizenAccount[];
  isDarkMode: boolean;
  onUpdateVillageConfig: (config: VillageConfig) => void;
  onRoleChange: (role: UserRole) => void;
  onOpenAuthModal: () => void;
  onOpenCitizenAccountModal: () => void;
  onToggleCitizenAccountStatus: (id: string) => void;
  onDeleteCitizenAccount: (id: string) => void;
  onToggleDarkMode: () => void;
  onExportBackupJson: () => void;
  onImportBackupJson: (file: File) => void;
  onResetData: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  villageConfig,
  userRole,
  currentCitizen,
  isLeaderRoute,
  citizenAccounts,
  isDarkMode,
  onUpdateVillageConfig,
  onRoleChange,
  onOpenAuthModal,
  onOpenCitizenAccountModal,
  onToggleCitizenAccountStatus,
  onDeleteCitizenAccount,
  onToggleDarkMode,
  onExportBackupJson,
  onImportBackupJson,
  onResetData
}) => {
  const [formData, setFormData] = useState<VillageConfig>({ ...villageConfig });
  const [saveSuccess, setSaveSuccess] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const isAdmin = userRole === 'ADMIN';

  useEffect(() => {
    setFormData({ ...villageConfig });
  }, [villageConfig]);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    onUpdateVillageConfig(formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAdmin) return;
    const file = e.target.files?.[0];
    if (file) {
      onImportBackupJson(file);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6 pb-24 max-w-4xl mx-auto">
      {/* Header bar */}
      <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-blue-600" />
          Cài Đặt Hệ Thống & Phân Quyền Xóm
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Quản trị thông tin địa giới, cấp tài khoản hộ dân, sao lưu và giao diện ứng dụng
        </p>
      </div>

      {/* Real Role Authorization Card */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck className="w-5 h-5 text-blue-600" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Phân Quyền Theo Số Thực & Tài Khoản Hộ Dân
          </h2>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
          Theo quy chế quản trị dữ liệu dân cư: <strong>Chỉ Trưởng xóm sở hữu số điện thoại thực tế ({villageConfig.leaderPhone}) mới có quyền thêm, sửa, xóa dữ liệu và đăng ký cấp tài khoản cho từng hộ dân. Hộ dân chỉ có quyền tra cứu và xem công khai, tuyệt đối không được chỉnh sửa.</strong>
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Box 1: Trưởng xóm */}
          <div className={`p-4 rounded-2xl border transition-all ${
            isAdmin 
              ? 'bg-blue-50/70 border-blue-500 dark:bg-blue-950/40 dark:border-blue-700 ring-2 ring-blue-500' 
              : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 opacity-90'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                Trưởng xóm (Toàn quyền)
              </span>
              {isAdmin && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white">
                  Đang kích hoạt
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
              Chủ tài khoản: <strong>{villageConfig.leaderName}</strong> (SĐT thực tế: <strong>{villageConfig.leaderPhone}</strong>). Có quyền thêm, sửa, xóa dữ liệu và cấp tài khoản cho hộ dân.
            </p>
            {isAdmin ? (
              <button
                type="button"
                onClick={() => onRoleChange('VIEWER')}
                className="w-full py-2 text-xs font-bold rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors"
              >
                Đăng xuất về chế độ Chỉ xem
              </button>
            ) : isLeaderRoute ? (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="w-full py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-xs"
              >
                Xác thực đăng nhập Trưởng xóm
              </button>
            ) : (
              <div className="w-full py-2 text-xs font-bold rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 text-center">
                Đăng nhập Trưởng xóm chỉ tại link /leader
              </div>
            )}
          </div>

          {/* Box 2: Hộ dân / Người dân chỉ xem */}
          <div className={`p-4 rounded-2xl border transition-all ${
            !isAdmin 
              ? 'bg-emerald-50/70 border-emerald-500 dark:bg-emerald-950/40 dark:border-emerald-700 ring-2 ring-emerald-500' 
              : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 opacity-90'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                {userRole === 'CITIZEN' ? (
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Lock className="w-4 h-4 text-amber-600" />
                )}
                {userRole === 'CITIZEN' ? 'Tài khoản Hộ dân (Chỉ xem)' : 'Người Dân Xóm (Chỉ xem)'}
              </span>
              {!isAdmin && (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full text-white ${
                  userRole === 'CITIZEN' ? 'bg-emerald-600' : 'bg-amber-600'
                }`}>
                  Đang kích hoạt
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
              {userRole === 'CITIZEN' && currentCitizen ? (
                <>
                  Đang đăng nhập: <strong>{currentCitizen.hostName}</strong> ({currentCitizen.householdCode} – <span className="font-mono">{currentCitizen.username}</span>). Chỉ được xem và tra cứu, không có quyền chỉnh sửa.
                </>
              ) : (
                'Hộ dân không thể tự đăng ký tài khoản. Liên hệ Trưởng xóm để được cấp tài khoản đăng nhập ở chế độ Chỉ xem.'
              )}
            </p>
            {userRole === 'CITIZEN' ? (
              <button
                type="button"
                onClick={() => onRoleChange('VIEWER')}
                className="w-full py-2 text-xs font-bold rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors"
              >
                Đăng xuất tài khoản hộ dân
              </button>
            ) : isAdmin ? (
              <button
                type="button"
                onClick={() => onRoleChange('VIEWER')}
                className="w-full py-2 text-xs font-bold rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors"
              >
                Chuyển sang chế độ Chỉ xem
              </button>
            ) : (
              <div className="w-full py-2 text-xs font-bold rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 text-center">
                Hộ dân không thể đăng nhập hoặc chỉnh sửa
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Citizen Account Registration & Management (ONLY Trưởng xóm can register/manage) */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-700 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" />
              Quản Lý & Cấp Tài Khoản Hộ Dân ({citizenAccounts.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Chỉ Trưởng xóm mới được tạo tài khoản đăng nhập cho hộ dân (mọi tài khoản hộ dân mặc định quyền Chỉ xem)
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenCitizenAccountModal}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              Cấp tài khoản hộ dân mới
            </button>
          )}
        </div>

        {!isAdmin && (
          <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>
              Bạn đang ở chế độ <strong>Chỉ xem</strong>. Hộ dân không thể tự đăng ký, chỉnh sửa hoặc xóa tài khoản. Vui lòng liên hệ Trưởng xóm <strong>{villageConfig.leaderName}</strong> ({villageConfig.leaderPhone}) để được cấp tài khoản.
            </span>
          </div>
        )}

        {citizenAccounts.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-4 text-center">
            Chưa có tài khoản hộ dân nào được cấp.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-3 font-semibold">Mã hộ / Chủ hộ</th>
                  <th className="py-2.5 px-3 font-semibold">CCCD chủ hộ</th>
                  <th className="py-2.5 px-3 font-semibold">Số điện thoại</th>
                  {isAdmin && <th className="py-2.5 px-3 font-semibold">Mật khẩu cấp</th>}
                  <th className="py-2.5 px-3 font-semibold">Trạng thái</th>
                  <th className="py-2.5 px-3 font-semibold">Ngày cấp</th>
                  {isAdmin && <th className="py-2.5 pl-3 pr-1 font-semibold text-right whitespace-nowrap">Thao tác</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {citizenAccounts.map((acc) => {
                  const isActive = acc.status === 'HOAT_DONG';
                  return (
                    <tr key={acc.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors">
                      <td className="py-3 pr-3">
                        <div className="font-bold text-slate-900 dark:text-white">{acc.hostName}</div>
                        <div className="text-[11px] font-mono text-slate-400">{acc.householdCode}</div>
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold text-blue-700 dark:text-blue-400">
                        {acc.username}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                        {acc.phone || '—'}
                      </td>
                      {isAdmin && (
                        <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-200">
                          {acc.password}
                        </td>
                      )}
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}>
                          {isActive ? 'Hoạt động (Chỉ xem)' : 'Đã khóa'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-500 dark:text-slate-400">
                        {formatDateVN(acc.createdAt.split('T')[0])}
                      </td>
                      {isAdmin && (
                        <td className="py-3 pl-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onToggleCitizenAccountStatus(acc.id)}
                              aria-label={isActive ? `Khóa tài khoản ${acc.username}` : `Mở khóa tài khoản ${acc.username}`}
                              title={isActive ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                            >
                              {isActive ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteCitizenAccount(acc.id)}
                              aria-label={`Xóa tài khoản ${acc.username}`}
                              title="Xóa tài khoản"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Village Configuration Form */}
      <form onSubmit={handleSaveConfig} className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Cấu Hình Thông Tin Xóm / Thôn / Tổ Dân Phố
            </h2>
          </div>
          {saveSuccess && (
            <span className="text-xs text-emerald-600 font-bold flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full animate-in fade-in">
              <Check className="w-3.5 h-3.5" /> Đã lưu thành công!
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tên xóm / Tổ dân phố *
            </label>
            <input
              type="text"
              value={formData.villageName}
              disabled={!isAdmin}
              onChange={(e) => setFormData({ ...formData, villageName: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Thôn / Khu phố *
            </label>
            <input
              type="text"
              value={formData.hamlet}
              disabled={!isAdmin}
              onChange={(e) => setFormData({ ...formData, hamlet: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Xã / Phường / Thị trấn *
            </label>
            <input
              type="text"
              value={formData.commune}
              disabled={!isAdmin}
              onChange={(e) => setFormData({ ...formData, commune: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Huyện / Quận / Thị xã *
            </label>
            <input
              type="text"
              value={formData.district}
              disabled={!isAdmin}
              onChange={(e) => setFormData({ ...formData, district: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tỉnh / Thành phố *
            </label>
            <input
              type="text"
              value={formData.province}
              disabled={!isAdmin}
              onChange={(e) => setFormData({ ...formData, province: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Họ và tên Trưởng xóm *
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={formData.leaderName}
                disabled={!isAdmin}
                onChange={(e) => setFormData({ ...formData, leaderName: e.target.value })}
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Số điện thoại thực tế Trưởng xóm *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={formData.leaderPhone}
                disabled={!isAdmin}
                onChange={(e) => setFormData({ ...formData, leaderPhone: e.target.value })}
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 font-semibold disabled:opacity-70 disabled:cursor-not-allowed"
                required
              />
            </div>
            <span className="text-[10px] text-slate-400">Dùng để xác thực quyền quản trị chỉnh sửa</span>
          </div>

          {isAdmin && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mã PIN bảo mật quản trị Trưởng xóm (4 số) *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  maxLength={8}
                  value={formData.leaderPin || '1234'}
                  onChange={(e) => setFormData({ ...formData, leaderPin: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 font-mono font-bold"
                  required
                />
              </div>
              <span className="text-[10px] text-slate-400">Mã PIN xác thực quyền chỉnh sửa (mặc định: 1234)</span>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Ghi chú / Tiêu chí làng văn hóa
          </label>
          <textarea
            rows={2}
            value={formData.notes || ''}
            disabled={!isAdmin}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none resize-none focus:border-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
          />
        </div>

        {isAdmin && (
          <div className="pt-2 text-right">
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-sm transition-all active:scale-95 inline-flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              Lưu cấu hình xóm
            </button>
          </div>
        )}
      </form>

      {/* Backup/Restore & Display Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Backup and Restore */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Download className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Sao Lưu & Khôi Phục Dữ Liệu
            </h2>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Xuất toàn bộ cơ sở dữ liệu (Hộ, Nhân khẩu, Biến động, Thu chi, Thông báo, Tài khoản hộ dân) ra tệp JSON an toàn{isAdmin ? ', hoặc nạp lại bản sao lưu / đặt lại số liệu gốc.' : '.'}
          </p>

          <div className="space-y-2 pt-1">
            <button
              onClick={onExportBackupJson}
              className="w-full py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 font-bold text-xs rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              Tải tệp sao lưu JSON (.json)
            </button>

            {isAdmin && (
              <>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".json"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2.5 px-4 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-bold text-xs rounded-xl border border-blue-200 dark:border-blue-800 flex items-center justify-center gap-2 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  Khôi phục dữ liệu từ tệp JSON
                </button>

                <button
                  onClick={onResetData}
                  className="w-full py-2 px-4 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Đặt lại toàn bộ số liệu về ban đầu
                </button>
              </>
            )}
          </div>
        </div>

        {/* Display Mode */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sun className="w-5 h-5 text-amber-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Giao Diện Hiển Thị
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
              Chuyển đổi giao diện Sáng / Tối phù hợp khi tra cứu ban ngày hoặc buổi tối.
            </p>
          </div>

          <button
            onClick={onToggleDarkMode}
            className="w-full py-3 px-4 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            {isDarkMode ? 'Đang dùng giao diện Tối (Bấm để chuyển Sáng)' : 'Đang dùng giao diện Sáng (Bấm để chuyển Tối)'}
          </button>
        </div>
      </div>
    </div>
  );
};
