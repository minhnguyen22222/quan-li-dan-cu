import React, { useState, useEffect } from 'react';
import { X, Home, User, Phone, MapPin, Tag, FileText } from 'lucide-react';
import type { Household } from '../types.ts';
import { generateHouseholdCode, validateHouseholdInput } from '../utils/logic.ts';

interface HouseholdModalProps {
  isOpen: boolean;
  householdToEdit?: Household | null;
  existingHouseholds: Household[];
  onSave: (household: Household) => void;
  onClose: () => void;
}

const DEFAULT_AREAS = ['Xóm Chuông'];

export const HouseholdModal: React.FC<HouseholdModalProps> = ({
  isOpen,
  householdToEdit,
  existingHouseholds,
  onSave,
  onClose
}) => {
  const [formData, setFormData] = useState({
    code: '',
    hostName: '',
    hostCitizenId: '',
    hostPhone: '',
    address: '',
    area: DEFAULT_AREAS[0],
    customArea: '',
    note: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (householdToEdit) {
      setFormData({
        code: householdToEdit.code,
        hostName: householdToEdit.hostName,
        hostCitizenId: householdToEdit.hostCitizenId || '',
        hostPhone: householdToEdit.hostPhone || '',
        address: householdToEdit.address,
        area: DEFAULT_AREAS[0],
        customArea: '',
        note: householdToEdit.note || ''
      });
    } else {
      const newCode = generateHouseholdCode(existingHouseholds);
      setFormData({
        code: newCode,
        hostName: '',
        hostCitizenId: '',
        hostPhone: '',
        address: '',
        area: DEFAULT_AREAS[0],
        customArea: '',
        note: ''
      });
    }
    setErrors({});
  }, [householdToEdit, existingHouseholds, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalArea = formData.area;

    const validation = validateHouseholdInput({
      hostName: formData.hostName,
      address: formData.address,
      area: finalArea,
      hostPhone: formData.hostPhone
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const payload: Household = {
      id: householdToEdit ? householdToEdit.id : `h-${Date.now()}`,
      code: formData.code.trim().toUpperCase(),
      hostName: formData.hostName.trim(),
      hostCitizenId: formData.hostCitizenId.trim() || undefined,
      hostPhone: formData.hostPhone.trim() || undefined,
      address: formData.address.trim(),
      area: finalArea,
      note: formData.note.trim() || undefined,
      createdAt: householdToEdit ? householdToEdit.createdAt : new Date().toISOString(),
      isArchived: householdToEdit ? householdToEdit.isArchived : false
    };

    onSave(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div 
        className="w-full max-w-lg bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden my-8"
        role="dialog"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {householdToEdit ? 'Chỉnh Sửa Hộ Gia Đình' : 'Thêm Hộ Gia Đình Mới'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Mã hộ nội bộ tự động tạo: <span className="font-semibold text-blue-600 dark:text-blue-400">{formData.code}</span>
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
          {/* Mã hộ & Tên chủ hộ */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mã hộ nội bộ *
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none font-mono font-semibold"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Họ và tên chủ hộ *
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Ví dụ: Nguyễn Văn Hùng"
                  value={formData.hostName}
                  onChange={(e) => setFormData({ ...formData, hostName: e.target.value })}
                  className={`w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border rounded-xl outline-none transition-all ${
                    errors.hostName ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-blue-500'
                  }`}
                  required
                />
              </div>
              {errors.hostName && <p className="text-xs text-rose-500 mt-1">{errors.hostName}</p>}
            </div>
          </div>

          {/* CCCD và Số điện thoại */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Số CCCD / Định danh chủ hộ
              </label>
              <input
                type="text"
                placeholder="12 chữ số"
                maxLength={12}
                value={formData.hostCitizenId}
                onChange={(e) => setFormData({ ...formData, hostCitizenId: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Số điện thoại liên hệ
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  placeholder="0988 123 456"
                  value={formData.hostPhone}
                  onChange={(e) => setFormData({ ...formData, hostPhone: e.target.value })}
                  className={`w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border rounded-xl outline-none ${
                    errors.hostPhone ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-blue-500'
                  }`}
                />
              </div>
              {errors.hostPhone && <p className="text-xs text-rose-500 mt-1">{errors.hostPhone}</p>}
            </div>
          </div>

          {/* Địa chỉ và Khu vực */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Địa chỉ (Số nhà, ngõ/ngách) *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Ví dụ: Số 12, Ngõ 1"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className={`w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border rounded-xl outline-none ${
                    errors.address ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-blue-500'
                  }`}
                  required
                />
              </div>
              {errors.address && <p className="text-xs text-rose-500 mt-1">{errors.address}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Khu vực / Cụm dân cư *
              </label>
              <div className="relative">
                <Tag className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none"
                >
                  {DEFAULT_AREAS.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Ghi chú */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Ghi chú thêm
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <textarea
                rows={2}
                placeholder="Ghi chú về hoàn cảnh, gia đình chính sách, diện ưu tiên..."
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none resize-none"
              />
            </div>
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
              className="px-6 py-2.5 text-sm font-semibold rounded-full bg-blue-600 text-white hover:bg-blue-700 active:scale-95 shadow-md shadow-blue-500/20 transition-all"
            >
              {householdToEdit ? 'Lưu thay đổi' : 'Thêm hộ gia đình'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
