import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  UserCheck, 
  Phone, 
  KeyRound, 
  Lock, 
  AlertCircle, 
  Info, 
  User, 
  HelpCircle,
  CheckCircle2
} from 'lucide-react';
import type { VillageConfig, CitizenAccount } from '../types.ts';
import { verifyLeaderCredentials, verifyCitizenCredentials } from '../utils/logic.ts';
import { LEADER_PHONE, LEADER_PIN } from '../data/initialData.ts';

interface AuthModalProps {
  isOpen: boolean;
  villageConfig: VillageConfig;
  citizenAccounts: CitizenAccount[];
  authMode: 'leader' | 'citizen';
  onLeaderSuccess: (leaderPin: string) => void;
  onCitizenSuccess: (account: CitizenAccount) => void;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  villageConfig,
  citizenAccounts,
  authMode,
  onLeaderSuccess,
  onCitizenSuccess,
  onClose
}) => {
  const [activeTab] = useState<'leader' | 'citizen'>(authMode);

  // Leader credentials
  const [leaderPhone, setLeaderPhone] = useState('');
  const [leaderPin, setLeaderPin] = useState('');

  // Citizen credentials
  const [citizenUsername, setCitizenUsername] = useState('');
  const [citizenPassword, setCitizenPassword] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [showSelfRegisterNotice, setShowSelfRegisterNotice] = useState(false);

  if (!isOpen) return null;

  const handleLeaderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = verifyLeaderCredentials(leaderPhone, leaderPin, {
      leaderPhone: LEADER_PHONE,
      leaderPin: LEADER_PIN
    });

    if (!result.success) {
      setError(result.error || 'Xác thực Trưởng xóm không thành công.');
      return;
    }

    setError(null);
    onLeaderSuccess(leaderPin);
    onClose();
  };

  const handleCitizenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = verifyCitizenCredentials(citizenUsername, citizenPassword, citizenAccounts);

    if (!result.success) {
      setError(result.error || 'Đăng nhập hộ dân không thành công.');
      return;
    }

    setError(null);
    onCitizenSuccess(result.account);
    onClose();
  };

  const handleFillDemoLeader = () => {
    setLeaderPhone(villageConfig.leaderPhone);
    setLeaderPin(villageConfig.leaderPin || '');
    setError(null);
  };

  const handleFillDemoCitizen = (account: CitizenAccount) => {
    setCitizenUsername(account.username);
    setCitizenPassword(account.password);
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div 
        className="w-full max-w-lg bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden my-6"
        role="dialog"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-linear-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/20">
              <Lock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                Cổng Đăng Nhập & Phân Quyền
              </h2>
              <p className="text-xs text-blue-100">
                Xóm Số – Quản lý dân cư {villageConfig.villageName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ đăng nhập"
            className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notice of permission rules */}
        <div className="p-4 mx-6 mt-4 bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-2xl text-xs text-blue-900 dark:text-blue-200 leading-relaxed flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 text-blue-600 mt-0.5" />
          <div>
            <strong>Quy định quản lý dân cư:</strong>
            <p className="mt-0.5">
              • <strong>Chỉ Trưởng xóm mới có quyền đăng ký và cấp tài khoản cho từng hộ dân</strong>.
            </p>
            <p>
              • <strong>Hộ dân chỉ được tra cứu xem thông tin, tuyệt đối không được chỉnh sửa dữ liệu</strong>.
            </p>
          </div>
        </div>

        {/* Tab 1: Citizen Login (Chỉ xem) */}
        {activeTab === 'citizen' && (
          <form onSubmit={handleCitizenSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mã số CCCD chủ hộ do Trưởng xóm cấp *
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Nhập 12 số CCCD chủ hộ"
                  value={citizenUsername}
                  onChange={(e) => {
                    setCitizenUsername(e.target.value);
                    setError(null);
                  }}
                  className="w-full pl-10 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 font-medium"
                  required
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mật khẩu tài khoản hộ dân *
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  placeholder="Mật khẩu do Trưởng xóm cấp"
                  value={citizenPassword}
                  onChange={(e) => {
                    setCitizenPassword(e.target.value);
                    setError(null);
                  }}
                  className="w-full pl-10 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 font-mono"
                  required
                />
              </div>
            </div>

            {/* Notice about self-registration */}
            <div className="pt-1 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                Chưa có tài khoản hộ dân?
              </span>
              <button
                type="button"
                onClick={() => setShowSelfRegisterNotice(true)}
                className="text-blue-600 dark:text-blue-400 hover:underline font-bold"
              >
                Đăng ký tài khoản mới?
              </button>
            </div>

            {showSelfRegisterNotice && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 rounded-xl text-xs text-amber-900 dark:text-amber-200 animate-in fade-in">
                <p className="font-bold mb-1">⚠️ Hộ dân không thể tự đăng ký tài khoản!</p>
                <p>
                  Để đảm bảo tính xác thực và an toàn thông tin dân cư, chỉ Trưởng xóm <strong>{villageConfig.leaderName}</strong> (SĐT: <strong>{villageConfig.leaderPhone}</strong>) mới có quyền tạo và cấp tài khoản cho hộ dân. Vui lòng liên hệ trực tiếp Trưởng xóm để được cấp CCCD tài khoản và mật khẩu.
                </p>
                <button
                  type="button"
                  onClick={() => setShowSelfRegisterNotice(false)}
                  className="mt-2 text-[11px] font-bold text-amber-800 dark:text-amber-300 underline"
                >
                  Đã hiểu
                </button>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Action buttons */}
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold rounded-full text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-bold rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/20 active:scale-95 transition-all flex items-center gap-1.5"
              >
                <UserCheck className="w-4 h-4" />
                Đăng nhập Hộ dân (Chỉ xem)
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Leader Login (Toàn quyền) */}
        {activeTab === 'leader' && (
          <form onSubmit={handleLeaderSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Số điện thoại thực tế của Trưởng xóm *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  placeholder="Ví dụ: 0988 123 456"
                  value={leaderPhone}
                  onChange={(e) => {
                    setLeaderPhone(e.target.value);
                    setError(null);
                  }}
                  className="w-full pl-10 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 font-medium"
                  required
                  autoFocus
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                SĐT đăng ký Trưởng xóm: <strong className="text-slate-700 dark:text-slate-300">{LEADER_PHONE}</strong>
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mã PIN bảo mật quản trị *
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  placeholder="Mã PIN 4 số"
                  maxLength={8}
                  value={leaderPin}
                  onChange={(e) => {
                    setLeaderPin(e.target.value);
                    setError(null);
                  }}
                  className="w-full pl-10 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 font-mono"
                  required
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Chỉ Trưởng xóm được biết mã PIN này.</p>
            </div>

            {/* Error display */}
            {error && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Action buttons */}
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold rounded-full text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-bold rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 active:scale-95 transition-all flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                Xác nhận quyền Trưởng xóm
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
