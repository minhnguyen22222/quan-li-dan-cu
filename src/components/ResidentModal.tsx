import React, { useState, useEffect } from 'react';
import { X, UserCheck, Calendar, Phone, Briefcase, FileBadge2, Home } from 'lucide-react';
import type { Resident, Household, Gender, RelationshipToHost, ResidentStatus } from '../types.ts';
import { 
  generateResidentCode, 
  validateResidentInput, 
  GENDER_LABELS, 
  RELATIONSHIP_LABELS, 
  RESIDENT_STATUS_LABELS 
} from '../utils/logic.ts';

interface ResidentModalProps {
  isOpen: boolean;
  residentToEdit?: Resident | null;
  existingResidents: Resident[];
  households: Household[];
  preselectedHouseholdId?: string;
  onSave: (resident: Resident) => void;
  onClose: () => void;
}

export const ResidentModal: React.FC<ResidentModalProps> = ({
  isOpen,
  residentToEdit,
  existingResidents,
  households,
  preselectedHouseholdId,
  onSave,
  onClose
}) => {
  const [formData, setFormData] = useState<{
    code: string;
    fullName: string;
    birthDate: string;
    gender: Gender;
    citizenId: string;
    phone: string;
    occupation: string;
    householdId: string;
    relationshipToHost: RelationshipToHost;
    status: ResidentStatus;
    temporaryFrom: string;
    temporaryUntil: string;
    note: string;
  }>({
    code: '',
    fullName: '',
    birthDate: '',
    gender: 'NAM',
    citizenId: '',
    phone: '',
    occupation: '',
    householdId: '',
    relationshipToHost: 'CON',
    status: 'THUONG_TRU',
    temporaryFrom: '',
    temporaryUntil: '',
    note: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const activeHouseholds = households.filter(h => !h.isArchived);

  useEffect(() => {
    if (residentToEdit) {
      setFormData({
        code: residentToEdit.code,
        fullName: residentToEdit.fullName,
        birthDate: residentToEdit.birthDate,
        gender: residentToEdit.gender,
        citizenId: residentToEdit.citizenId || '',
        phone: residentToEdit.phone || '',
        occupation: residentToEdit.occupation || '',
        householdId: residentToEdit.householdId,
        relationshipToHost: residentToEdit.relationshipToHost,
        status: residentToEdit.status,
        temporaryFrom: residentToEdit.temporaryFrom || '',
        temporaryUntil: residentToEdit.temporaryUntil || '',
        note: residentToEdit.note || ''
      });
    } else {
      const defaultHouseholdId = preselectedHouseholdId || (activeHouseholds[0]?.id ?? '');
      setFormData({
        code: generateResidentCode(existingResidents),
        fullName: '',
        birthDate: '1995-01-01',
        gender: 'NAM',
        citizenId: '',
        phone: '',
        occupation: '',
        householdId: defaultHouseholdId,
        relationshipToHost: 'CON',
        status: 'THUONG_TRU',
        temporaryFrom: '',
        temporaryUntil: '',
        note: ''
      });
    }
    setErrors({});
  }, [residentToEdit, existingResidents, households, preselectedHouseholdId, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateResidentInput({
      fullName: formData.fullName,
      birthDate: formData.birthDate,
      householdId: formData.householdId,
      citizenId: formData.citizenId,
      phone: formData.phone
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const payload: Resident = {
      id: residentToEdit ? residentToEdit.id : `r-${Date.now()}`,
      code: formData.code.trim().toUpperCase(),
      fullName: formData.fullName.trim(),
      birthDate: formData.birthDate,
      gender: formData.gender,
      citizenId: formData.citizenId.trim() || undefined,
      phone: formData.phone.trim() || undefined,
      occupation: formData.occupation.trim() || undefined,
      householdId: formData.householdId,
      relationshipToHost: formData.relationshipToHost,
      status: formData.status,
      temporaryFrom: (formData.status === 'TAM_TRU' || formData.status === 'TAM_VANG') ? (formData.temporaryFrom || undefined) : undefined,
      temporaryUntil: (formData.status === 'TAM_TRU' || formData.status === 'TAM_VANG') ? (formData.temporaryUntil || undefined) : undefined,
      note: formData.note.trim() || undefined,
      createdAt: residentToEdit ? residentToEdit.createdAt : new Date().toISOString()
    };

    onSave(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div 
        className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden my-6"
        role="dialog"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {residentToEdit ? 'Chỉnh Sửa Hồ Sơ Nhân Khẩu' : 'Thêm Nhân Khẩu Mới'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Mã nhân khẩu: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formData.code}</span>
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Mã nội bộ & Họ tên */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mã nhân khẩu *
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-emerald-500 outline-none font-mono font-semibold"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Họ và tên đầy đủ *
              </label>
              <input
                type="text"
                placeholder="Ví dụ: Nguyễn Văn An"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className={`w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border rounded-xl outline-none ${
                  errors.fullName ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-emerald-500'
                }`}
                required
              />
              {errors.fullName && <p className="text-xs text-rose-500 mt-1">{errors.fullName}</p>}
            </div>
          </div>

          {/* Ngày sinh, Giới tính */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Ngày, tháng, năm sinh *
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                  className={`w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border rounded-xl outline-none ${
                    errors.birthDate ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-emerald-500'
                  }`}
                  required
                />
              </div>
              {errors.birthDate && <p className="text-xs text-rose-500 mt-1">{errors.birthDate}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Giới tính *
              </label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value as Gender })}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-emerald-500 outline-none"
              >
                {(Object.keys(GENDER_LABELS) as Gender[]).map((g) => (
                  <option key={g} value={g}>{GENDER_LABELS[g]}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Hộ gia đình & Quan hệ với chủ hộ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Hộ gia đình hiện tại *
              </label>
              <div className="relative">
                <Home className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select
                  value={formData.householdId}
                  onChange={(e) => setFormData({ ...formData, householdId: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-emerald-500 outline-none"
                  required
                >
                  <option value="">-- Chọn hộ gia đình --</option>
                  {households.map((h) => (
                    <option key={h.id} value={h.id}>
                      [{h.code}] Hộ {h.hostName} - {h.area} {h.isArchived ? '(Đã lưu trữ)' : ''}
                    </option>
                  ))}
                </select>
              </div>
              {errors.householdId && <p className="text-xs text-rose-500 mt-1">{errors.householdId}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Quan hệ với chủ hộ *
              </label>
              <select
                value={formData.relationshipToHost}
                onChange={(e) => setFormData({ ...formData, relationshipToHost: e.target.value as RelationshipToHost })}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-emerald-500 outline-none"
              >
                {(Object.keys(RELATIONSHIP_LABELS) as RelationshipToHost[]).map((r) => (
                  <option key={r} value={r}>{RELATIONSHIP_LABELS[r]}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Trạng thái cư trú */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Trạng thái hồ sơ cư trú *
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as ResidentStatus })}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-emerald-500 outline-none font-medium"
            >
              {(Object.keys(RESIDENT_STATUS_LABELS) as ResidentStatus[]).map((st) => (
                <option key={st} value={st}>{RESIDENT_STATUS_LABELS[st].label}</option>
              ))}
            </select>
          </div>

          {/* Thời hạn tạm trú / tạm vắng (nếu áp dụng) */}
          {(formData.status === 'TAM_TRU' || formData.status === 'TAM_VANG') && (
            <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-amber-900 dark:text-amber-200 mb-1">
                  Từ ngày
                </label>
                <input
                  type="date"
                  value={formData.temporaryFrom}
                  onChange={(e) => setFormData({ ...formData, temporaryFrom: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-amber-900 dark:text-amber-200 mb-1">
                  Đến ngày (Dự kiến)
                </label>
                <input
                  type="date"
                  value={formData.temporaryUntil}
                  onChange={(e) => setFormData({ ...formData, temporaryUntil: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded-xl outline-none"
                />
              </div>
            </div>
          )}

          {/* CCCD, Số điện thoại, Nghề nghiệp */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Số CCCD / CMND
              </label>
              <div className="relative">
                <FileBadge2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="12 chữ số"
                  maxLength={12}
                  value={formData.citizenId}
                  onChange={(e) => setFormData({ ...formData, citizenId: e.target.value })}
                  className={`w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border rounded-xl outline-none ${
                    errors.citizenId ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-emerald-500'
                  }`}
                />
              </div>
              {errors.citizenId && <p className="text-xs text-rose-500 mt-1">{errors.citizenId}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Số điện thoại
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  placeholder="09xx..."
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={`w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border rounded-xl outline-none ${
                    errors.phone ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-emerald-500'
                  }`}
                />
              </div>
              {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Nghề nghiệp / Học tập
              </label>
              <div className="relative">
                <Briefcase className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Kỹ sư, học sinh..."
                  value={formData.occupation}
                  onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-emerald-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Ghi chú */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Ghi chú thêm
            </label>
            <textarea
              rows={2}
              placeholder="Thông tin bằng cấp, trợ cấp xã hội, thông tin liên hệ khẩn cấp..."
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-emerald-500 outline-none resize-none"
            />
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
              className="px-6 py-2.5 text-sm font-semibold rounded-full bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 shadow-md shadow-emerald-500/20 transition-all"
            >
              {residentToEdit ? 'Lưu hồ sơ' : 'Thêm nhân khẩu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
