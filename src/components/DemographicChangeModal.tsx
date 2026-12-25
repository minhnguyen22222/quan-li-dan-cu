import React, { useState, useEffect } from 'react';
import { X, ArrowLeftRight, Calendar, User, FileText, CheckCircle2 } from 'lucide-react';
import type { DemographicChange, Resident, Household, MovementType } from '../types.ts';
import { generateChangeCode, MOVEMENT_TYPE_LABELS } from '../utils/logic.ts';

interface DemographicChangeModalProps {
  isOpen: boolean;
  existingChanges: DemographicChange[];
  residents: Resident[];
  households: Household[];
  preselectedResidentId?: string;
  onSave: (change: DemographicChange) => void;
  onClose: () => void;
}

export const DemographicChangeModal: React.FC<DemographicChangeModalProps> = ({
  isOpen,
  existingChanges,
  residents,
  households,
  preselectedResidentId,
  onSave,
  onClose
}) => {
  const [formData, setFormData] = useState<{
    code: string;
    residentId: string;
    type: MovementType;
    date: string;
    fromHouseholdId: string;
    toHouseholdId: string;
    reason: string;
    approvedBy: string;
    notes: string;
  }>({
    code: '',
    residentId: '',
    type: 'TAM_TRU',
    date: new Date().toISOString().split('T')[0],
    fromHouseholdId: '',
    toHouseholdId: '',
    reason: '',
    approvedBy: 'Trưởng xóm Nguyễn Văn Hùng',
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const nextCode = generateChangeCode(existingChanges);
    const initialResidentId = preselectedResidentId || (residents[0]?.id ?? '');
    const currentResident = residents.find(r => r.id === initialResidentId);

    setFormData({
      code: nextCode,
      residentId: initialResidentId,
      type: 'TAM_TRU',
      date: new Date().toISOString().split('T')[0],
      fromHouseholdId: currentResident?.householdId || '',
      toHouseholdId: '',
      reason: '',
      approvedBy: 'Trưởng xóm Nguyễn Văn Hùng',
      notes: ''
    });
    setErrors({});
  }, [existingChanges, residents, preselectedResidentId, isOpen]);

  if (!isOpen) return null;

  const handleResidentChange = (resId: string) => {
    const res = residents.find(r => r.id === resId);
    setFormData({
      ...formData,
      residentId: resId,
      fromHouseholdId: res?.householdId || ''
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!formData.residentId) {
      newErrors.residentId = 'Vui lòng chọn nhân khẩu';
    }
    if (!formData.reason.trim()) {
      newErrors.reason = 'Vui lòng nêu rõ lý do biến động';
    }
    if (!formData.approvedBy.trim()) {
      newErrors.approvedBy = 'Vui lòng ghi rõ người phê duyệt / ghi nhận';
    }

    if (formData.type === 'DOI_HO' && !formData.toHouseholdId) {
      newErrors.toHouseholdId = 'Vui lòng chọn hộ gia đình mới chuyển đến';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const selectedResident = residents.find(r => r.id === formData.residentId);
    const fromH = households.find(h => h.id === formData.fromHouseholdId);
    const toH = households.find(h => h.id === formData.toHouseholdId);

    const payload: DemographicChange = {
      id: `c-${Date.now()}`,
      code: formData.code.trim().toUpperCase(),
      residentId: formData.residentId,
      residentName: selectedResident?.fullName || 'Không xác định',
      residentCode: selectedResident?.code || 'NK-xxx',
      type: formData.type,
      date: formData.date,
      fromHouseholdId: formData.fromHouseholdId || undefined,
      fromHouseholdName: fromH ? `[${fromH.code}] ${fromH.hostName}` : undefined,
      toHouseholdId: formData.toHouseholdId || undefined,
      toHouseholdName: toH ? `[${toH.code}] ${toH.hostName}` : undefined,
      reason: formData.reason.trim(),
      approvedBy: formData.approvedBy.trim(),
      status: 'DA_DUYET',
      notes: formData.notes.trim() || undefined,
      createdAt: new Date().toISOString()
    };

    onSave(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div 
        className="w-full max-w-xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden my-6"
        role="dialog"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300">
              <ArrowLeftRight className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Ghi Nhận Biến Động Cư Trú
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Mã biến động: <span className="font-semibold text-amber-600 dark:text-amber-400">{formData.code}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Loại biến động */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Hình thức biến động *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {(Object.keys(MOVEMENT_TYPE_LABELS) as MovementType[]).map((type) => {
                const isSelected = formData.type === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFormData({ ...formData, type })}
                    className={`px-2 py-2 text-xs font-semibold rounded-xl border text-center transition-all ${
                      isSelected
                        ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {MOVEMENT_TYPE_LABELS[type].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chọn nhân khẩu */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Nhân khẩu thực hiện biến động *
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <select
                value={formData.residentId}
                onChange={(e) => handleResidentChange(e.target.value)}
                className={`w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border rounded-xl outline-none ${
                  errors.residentId ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-amber-500'
                }`}
                required
              >
                <option value="">-- Chọn nhân khẩu --</option>
                {residents.map((r) => (
                  <option key={r.id} value={r.id}>
                    [{r.code}] {r.fullName} ({r.birthDate ? r.birthDate.substring(0, 4) : 'N/A'}) - Hiện tại: {r.status}
                  </option>
                ))}
              </select>
            </div>
            {errors.residentId && <p className="text-xs text-rose-500 mt-1">{errors.residentId}</p>}
          </div>

          {/* Ngày ghi nhận & Người phê duyệt */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Ngày ghi nhận biến động *
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-amber-500 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Người phê duyệt / Ghi chép *
              </label>
              <input
                type="text"
                placeholder="VD: Nguyễn Văn Hùng (Trưởng xóm)"
                value={formData.approvedBy}
                onChange={(e) => setFormData({ ...formData, approvedBy: e.target.value })}
                className={`w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border rounded-xl outline-none ${
                  errors.approvedBy ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-amber-500'
                }`}
                required
              />
              {errors.approvedBy && <p className="text-xs text-rose-500 mt-1">{errors.approvedBy}</p>}
            </div>
          </div>

          {/* Hộ gia đình đi & đến (nếu đổi hộ) */}
          {formData.type === 'DOI_HO' && (
            <div className="p-3 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-purple-900 dark:text-purple-200 mb-1">
                  Chuyển từ hộ hiện tại
                </label>
                <select
                  value={formData.fromHouseholdId}
                  onChange={(e) => setFormData({ ...formData, fromHouseholdId: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-purple-300 dark:border-purple-700 rounded-xl outline-none"
                >
                  <option value="">-- Không rõ / Không có --</option>
                  {households.map((h) => (
                    <option key={h.id} value={h.id}>[{h.code}] Hộ {h.hostName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-purple-900 dark:text-purple-200 mb-1">
                  Chuyển sang hộ gia đình mới *
                </label>
                <select
                  value={formData.toHouseholdId}
                  onChange={(e) => setFormData({ ...formData, toHouseholdId: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-purple-300 dark:border-purple-700 rounded-xl outline-none font-semibold text-purple-700 dark:text-purple-300"
                  required
                >
                  <option value="">-- Chọn hộ mới --</option>
                  {households.filter(h => !h.isArchived).map((h) => (
                    <option key={h.id} value={h.id}>[{h.code}] Hộ {h.hostName} ({h.area})</option>
                  ))}
                </select>
                {errors.toHouseholdId && <p className="text-xs text-rose-500 mt-1">{errors.toHouseholdId}</p>}
              </div>
            </div>
          )}

          {/* Lý do biến động */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Lý do biến động chi tiết *
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Đi làm ăn xa tại Hà Nội, chuyển nơi cư trú, kết hôn..."
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className={`w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border rounded-xl outline-none ${
                errors.reason ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-amber-500'
              }`}
              required
            />
            {errors.reason && <p className="text-xs text-rose-500 mt-1">{errors.reason}</p>}
          </div>

          {/* Ghi chú hồ sơ */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Giấy tờ đối chiếu / Ghi chú
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <textarea
                rows={2}
                placeholder="Giấy tờ chứng minh tạm trú, biên bản xác nhận của công an xã..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-amber-500 outline-none resize-none"
              />
            </div>
          </div>

          {/* Info note */}
          <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl flex items-start gap-2.5 text-xs text-blue-700 dark:text-blue-300">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Sau khi lưu, hệ thống sẽ tự động cập nhật trạng thái cư trú của nhân khẩu tương ứng theo quy định.
            </span>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-sm font-semibold rounded-full bg-amber-600 text-white hover:bg-amber-700 active:scale-95 shadow-md shadow-amber-500/20 transition-all"
            >
              Lưu biến động
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
