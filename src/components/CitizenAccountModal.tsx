import React, { useState, useEffect } from 'react';
import { X, UserPlus, Home, Phone, KeyRound, User, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import type { Household, CitizenAccount } from '../types.ts';

interface CitizenAccountModalProps {
  isOpen: boolean;
  households: Household[];
  existingAccounts: CitizenAccount[];
  leaderName: string;
  onSave: (account: CitizenAccount) => void;
  onClose: () => void;
}

export const CitizenAccountModal: React.FC<CitizenAccountModalProps> = ({
  isOpen,
  households,
  existingAccounts,
  leaderName,
  onSave,
  onClose
}) => {
  const [selectedHouseholdId, setSelectedHouseholdId] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('123456');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Set default household when opened
  useEffect(() => {
    if (isOpen) {
      // Find first household that doesn't have an account, or just first household
      const existingHouseholdIds = new Set(existingAccounts.map(a => a.householdId));
      const firstAvailable = households.find(h => !existingHouseholdIds.has(h.id)) || households[0];
      
      if (firstAvailable) {
        setSelectedHouseholdId(firstAvailable.id);
          setUsername(firstAvailable.hostCitizenId || '');
        setPhone(firstAvailable.hostPhone || '');
      } else {
        setSelectedHouseholdId('');
        setUsername('');
        setPhone('');
      }
      setPassword('123456');
      setNote('Tài khoản tra cứu công khai được Trưởng xóm cấp');
      setError(null);
    }
  }, [isOpen, households, existingAccounts]);

  // When selected household changes, update username and phone
  const handleHouseholdChange = (hId: string) => {
    setSelectedHouseholdId(hId);
    const targetH = households.find(h => h.id === hId);
    if (targetH) {
      setUsername(targetH.hostCitizenId || '');
      setPhone(targetH.hostPhone || '');
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetHousehold = households.find(h => h.id === selectedHouseholdId);
    if (!targetHousehold) {
      setError('Vui lòng chọn hộ gia đình hợp lệ.');
      return;
    }

    const cleanUser = username.trim();
    if (!cleanUser) {
      setError('Tên đăng nhập không được để trống.');
      return;
    }

    // Check if username already exists
    const duplicateUser = existingAccounts.find(a =>
      a.username.replace(/\D/g, '') === cleanUser.replace(/\D/g, '') ||
      a.hostCitizenId?.replace(/\D/g, '') === cleanUser.replace(/\D/g, '')
    );
    if (duplicateUser) {
      setError(`Tên đăng nhập "${cleanUser}" đã tồn tại cho hộ ${duplicateUser.householdCode}. Vui lòng chọn tên khác.`);
      return;
    }

    if (!password.trim()) {
      setError('Mật khẩu không được để trống.');
      return;
    }

    const newAccount: CitizenAccount = {
      id: `acc-${Date.now()}`,
      username: cleanUser,
      hostCitizenId: cleanUser,
      password: password.trim(),
      householdId: targetHousehold.id,
      householdCode: targetHousehold.code,
      hostName: targetHousehold.hostName,
      phone: phone.trim() || targetHousehold.hostPhone || '',
      createdAt: new Date().toISOString(),
      createdBy: `Trưởng xóm ${leaderName}`,
      status: 'HOAT_DONG',
      note: note.trim()
    };

    onSave(newAccount);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div 
        className="w-full max-w-lg bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden my-6"
        role="dialog"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-blue-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/20">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                Cấp Tài Khoản Cho Hộ Dân
              </h2>
              <p className="text-xs text-blue-100">
                Chỉ Trưởng xóm mới có quyền tạo và cấp tài khoản cho người dân
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ cấp tài khoản"
            className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notice rule */}
        <div className="p-4 mx-6 mt-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
          <strong>Quy chế phân quyền:</strong> Hộ dân không thể tự đăng ký tài khoản. Sau khi Trưởng xóm cấp tài khoản, hộ dân sẽ dùng tên đăng nhập và mật khẩu này để đăng nhập vào hệ thống ở <strong>chế độ Chỉ Xem</strong> (không có quyền chỉnh sửa dữ liệu).
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Select Household */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Chọn Hộ gia đình được cấp tài khoản *
            </label>
            <div className="relative">
              <Home className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <select
                value={selectedHouseholdId}
                onChange={(e) => handleHouseholdChange(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
                required
              >
                {households.map(h => {
                  const hasAcc = existingAccounts.some(a => a.householdId === h.id);
                  return (
                    <option key={h.id} value={h.id}>
                      {h.code} – {h.hostName} ({h.area}) {hasAcc ? '✓ Đã có tài khoản' : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Username */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mã CCCD chủ hộ dùng làm tài khoản *
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError(null);
                  }}
                  placeholder="Nhập 12 số CCCD chủ hộ"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 font-mono font-medium"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mật khẩu ban đầu *
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="Mật khẩu (VD: 123456)"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 font-mono font-semibold"
                  required
                />
              </div>
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Số điện thoại người nhận tài khoản
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Số điện thoại nhận tin"
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Hộ dân dùng mã CCCD chủ hộ và mật khẩu do Trưởng xóm cấp để đăng nhập tra cứu.
            </p>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Ghi chú cấp tài khoản
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ghi chú người đại diện nhận tài khoản..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 resize-none"
              />
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100 dark:border-slate-700">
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
              <CheckCircle2 className="w-4 h-4" />
              Xác nhận cấp tài khoản
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
