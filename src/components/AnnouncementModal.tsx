import React, { useState } from 'react';
import { X, Bell, Calendar, Tag, AlertCircle, MapPin, User } from 'lucide-react';
import type { Announcement, AnnouncementCategory, Priority } from '../types.ts';

interface AnnouncementModalProps {
  isOpen: boolean;
  onSave: (announcement: Announcement) => void;
  onClose: () => void;
}

const CATEGORY_OPTIONS: { id: AnnouncementCategory; label: string }[] = [
  { id: 'HOP_XOM', label: 'Họp xóm / Họp thôn' },
  { id: 'VE_SINH', label: 'Vệ sinh môi trường' },
  { id: 'AN_NINH', label: 'An ninh trật tự' },
  { id: 'HOAT_DONG', label: 'Hoạt động cộng đồng / Lễ hội' },
  { id: 'TIEM_CHUNG', label: 'Y tế & Tiêm chủng' },
  { id: 'KHAC', label: 'Thông báo khác' }
];

export const AnnouncementModal: React.FC<AnnouncementModalProps> = ({
  isOpen,
  onSave,
  onClose
}) => {
  const [formData, setFormData] = useState<{
    title: string;
    content: string;
    category: AnnouncementCategory;
    priority: Priority;
    publishDate: string;
    author: string;
    targetArea: string;
  }>({
    title: '',
    content: '',
    category: 'HOP_XOM',
    priority: 'BINH_THUONG',
    publishDate: new Date().toISOString().split('T')[0],
    author: 'Trưởng xóm Nguyễn Văn Hùng',
    targetArea: 'Tất cả'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Vui lòng nhập tiêu đề thông báo';
    }
    if (!formData.content.trim()) {
      newErrors.content = 'Vui lòng nhập nội dung thông báo';
    }
    if (!formData.author.trim()) {
      newErrors.author = 'Vui lòng nhập người/đơn vị phát hành thông báo';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload: Announcement = {
      id: `a-${Date.now()}`,
      title: formData.title.trim(),
      content: formData.content.trim(),
      category: formData.category,
      priority: formData.priority,
      publishDate: formData.publishDate,
      author: formData.author.trim(),
      isRead: false,
      targetArea: formData.targetArea.trim() || 'Tất cả'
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
            <div className="p-2 rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Tạo Thông Báo Mới Trong Xóm
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Phổ biến tới toàn thể bà con nhân dân trong thôn xóm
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
          {/* Tiêu đề */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tiêu đề thông báo *
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Lịch họp xóm định kỳ Quý 4/2026..."
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className={`w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border rounded-xl outline-none font-semibold ${
                errors.title ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-blue-500'
              }`}
              required
            />
            {errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title}</p>}
          </div>

          {/* Danh mục & Mức độ ưu tiên */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Danh mục thông báo *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as AnnouncementCategory })}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mức độ quan trọng *
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'BINH_THUONG', label: 'Bình thường', color: 'border-slate-300' },
                  { id: 'QUAN_TRONG', label: 'Quan trọng', color: 'border-amber-400 text-amber-700' },
                  { id: 'KHAN_CAP', label: 'Khẩn cấp', color: 'border-rose-400 text-rose-700 font-bold' }
                ].map((p) => {
                  const isSelected = formData.priority === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, priority: p.id as Priority })}
                      className={`py-2 text-[11px] font-semibold rounded-xl border text-center transition-all ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Nội dung chi tiết */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Nội dung thông báo chi tiết *
            </label>
            <textarea
              rows={4}
              placeholder="Thời gian, địa điểm, thành phần tham dự, nội dung triển khai..."
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className={`w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border rounded-xl outline-none resize-none ${
                errors.content ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-blue-500'
              }`}
              required
            />
            {errors.content && <p className="text-xs text-rose-500 mt-1">{errors.content}</p>}
          </div>

          {/* Ngày đăng, Người đăng, Phạm vi áp dụng */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Ngày phát hành
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  value={formData.publishDate}
                  onChange={(e) => setFormData({ ...formData, publishDate: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Người / Đơn vị ký phát
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Phạm vi thông báo
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Tất cả hoặc Khu Đông..."
                  value={formData.targetArea}
                  onChange={(e) => setFormData({ ...formData, targetArea: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none"
                />
              </div>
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
              Phát hành thông báo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
