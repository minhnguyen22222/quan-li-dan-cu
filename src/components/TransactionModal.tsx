import React, { useState, useEffect } from 'react';
import { X, Coins, ArrowUpRight, ArrowDownLeft, Calendar, FileText, User } from 'lucide-react';
import type { Transaction, TransactionType } from '../types.ts';
import { generateTransactionCode, formatCurrencyVND } from '../utils/logic.ts';

interface TransactionModalProps {
  isOpen: boolean;
  existingTransactions: Transaction[];
  onSave: (tx: Transaction) => void;
  onClose: () => void;
}

const COMMON_CATEGORIES = {
  THU: [
    'Quỹ an ninh trật tự',
    'Quỹ khuyến học & Tuyên dương',
    'Đóng góp xây dựng ngõ xóm',
    'Quỹ vì người nghèo & Từ thiện',
    'Ủng hộ lễ hội làng / Ngày hội đại đoàn kết',
    'Khoản thu khác'
  ],
  CHI: [
    'Sửa chữa điện chiếu sáng đường xóm',
    'Vệ sinh môi trường & Khơi thông cống',
    'Thăm hỏi ốm đau & phúng viếng',
    'Tổ chức Tết Trung thu / Thiếu nhi 1/6',
    'Khen thưởng học sinh giỏi đầu năm học',
    'Chi phí hội nghị & Họp xóm',
    'Khoản chi khác'
  ]
};

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  existingTransactions,
  onSave,
  onClose
}) => {
  const [formData, setFormData] = useState<{
    code: string;
    type: TransactionType;
    category: string;
    amount: string;
    date: string;
    payerOrReceiver: string;
    description: string;
    recorder: string;
    receiptNo: string;
  }>({
    code: '',
    type: 'THU',
    category: COMMON_CATEGORIES.THU[0],
    amount: '',
    date: new Date().toISOString().split('T')[0],
    payerOrReceiver: '',
    description: '',
    recorder: 'Thủ quỹ Trần Thị Mai',
    receiptNo: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const nextCode = generateTransactionCode(existingTransactions);
    setFormData({
      code: nextCode,
      type: 'THU',
      category: COMMON_CATEGORIES.THU[0],
      amount: '',
      date: new Date().toISOString().split('T')[0],
      payerOrReceiver: '',
      description: '',
      recorder: 'Thủ quỹ Trần Thị Mai',
      receiptNo: `PT-${existingTransactions.length + 1}/2026`
    });
    setErrors({});
  }, [existingTransactions, isOpen]);

  if (!isOpen) return null;

  const handleTypeChange = (newType: TransactionType) => {
    setFormData({
      ...formData,
      type: newType,
      category: COMMON_CATEGORIES[newType][0],
      receiptNo: newType === 'THU' 
        ? `PT-${existingTransactions.length + 1}/2026` 
        : `PC-${existingTransactions.length + 1}/2026`
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    const numAmount = parseFloat(formData.amount.replace(/[^0-9]/g, ''));
    if (isNaN(numAmount) || numAmount <= 0) {
      newErrors.amount = 'Vui lòng nhập số tiền hợp lệ lớn hơn 0';
    }

    if (!formData.payerOrReceiver.trim()) {
      newErrors.payerOrReceiver = formData.type === 'THU' ? 'Vui lòng nhập người/hộ nộp' : 'Vui lòng nhập người nhận tiền';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Vui lòng nhập nội dung diễn giải thu/chi';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload: Transaction = {
      id: `t-${Date.now()}`,
      code: formData.code.trim().toUpperCase(),
      type: formData.type,
      category: formData.category,
      amount: numAmount,
      date: formData.date,
      payerOrReceiver: formData.payerOrReceiver.trim(),
      description: formData.description.trim(),
      recorder: formData.recorder.trim(),
      receiptNo: formData.receiptNo.trim() || undefined,
      createdAt: new Date().toISOString()
    };

    onSave(payload);
    onClose();
  };

  const parsedAmount = parseFloat(formData.amount.replace(/[^0-9]/g, '')) || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div 
        className="w-full max-w-lg bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden my-6"
        role="dialog"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl ${
              formData.type === 'THU' 
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300' 
                : 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300'
            }`}>
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {formData.type === 'THU' ? 'Ghi Nhận Khoản Thu Quỹ' : 'Ghi Nhận Khoản Chi Quỹ'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Mã phiếu: <span className="font-semibold text-blue-600 dark:text-blue-400">{formData.code}</span>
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
          {/* Chọn Loại Thu / Chi */}
          <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl">
            <button
              type="button"
              onClick={() => handleTypeChange('THU')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                formData.type === 'THU'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              Khoản Thu (+)
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('CHI')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                formData.type === 'CHI'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              Khoản Chi (-)
            </button>
          </div>

          {/* Số tiền */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Số tiền (VNĐ) *
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Ví dụ: 500,000"
                value={formData.amount}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, '');
                  if (!raw) {
                    setFormData({ ...formData, amount: '' });
                  } else {
                    const formatted = new Intl.NumberFormat('vi-VN').format(parseInt(raw, 10));
                    setFormData({ ...formData, amount: formatted });
                  }
                }}
                className={`w-full px-4 py-3 text-lg font-bold bg-white dark:bg-slate-900 border rounded-xl outline-none ${
                  errors.amount ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-blue-500'
                }`}
                required
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                ₫
              </span>
            </div>
            {parsedAmount > 0 && (
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 font-medium">
                Bằng số: {formatCurrencyVND(parsedAmount)}
              </p>
            )}
            {errors.amount && <p className="text-xs text-rose-500 mt-1">{errors.amount}</p>}
          </div>

          {/* Danh mục thu chi */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Danh mục thu/chi *
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none"
            >
              {COMMON_CATEGORIES[formData.type].map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Người nộp/nhận & Số phiếu */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {formData.type === 'THU' ? 'Người nộp / Hộ nộp *' : 'Người nhận tiền *'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder={formData.type === 'THU' ? 'Hộ ông An, bà Lan...' : 'Thợ điện, cửa hàng...'}
                  value={formData.payerOrReceiver}
                  onChange={(e) => setFormData({ ...formData, payerOrReceiver: e.target.value })}
                  className={`w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border rounded-xl outline-none ${
                    errors.payerOrReceiver ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-blue-500'
                  }`}
                  required
                />
              </div>
              {errors.payerOrReceiver && <p className="text-xs text-rose-500 mt-1">{errors.payerOrReceiver}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Số chứng từ / Phiếu
              </label>
              <input
                type="text"
                value={formData.receiptNo}
                onChange={(e) => setFormData({ ...formData, receiptNo: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none font-mono"
              />
            </div>
          </div>

          {/* Ngày giao dịch & Người ghi sổ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Ngày thực hiện *
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Người ghi chép / Thủ quỹ *
              </label>
              <input
                type="text"
                value={formData.recorder}
                onChange={(e) => setFormData({ ...formData, recorder: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none"
                required
              />
            </div>
          </div>

          {/* Nội dung diễn giải */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Diễn giải chi tiết *
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <textarea
                rows={2}
                placeholder="Mô tả mục đích thu chi, địa điểm thi công, số lượng..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className={`w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border rounded-xl outline-none resize-none ${
                  errors.description ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700 focus:border-blue-500'
                }`}
                required
              />
            </div>
            {errors.description && <p className="text-xs text-rose-500 mt-1">{errors.description}</p>}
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
              className={`px-6 py-2.5 text-sm font-semibold rounded-full text-white shadow-md active:scale-95 transition-all ${
                formData.type === 'THU'
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
                  : 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/20'
              }`}
            >
              Lưu phiếu giao dịch
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
