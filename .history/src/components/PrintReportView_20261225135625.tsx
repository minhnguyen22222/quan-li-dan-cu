import React from 'react';
import { Printer, X } from 'lucide-react';
import type { 
  Household, 
  Resident, 
  DemographicChange, 
  Transaction, 
  VillageConfig, 
  DemographicStats, 
  FinanceSummary 
} from '../types.ts';
import { formatCurrencyVND, formatDateVN } from '../utils/logic.ts';

interface PrintReportViewProps {
  isOpen: boolean;
  onClose: () => void;
  villageConfig: VillageConfig;
  households: Household[];
  residents: Resident[];
  changes: DemographicChange[];
  transactions: Transaction[];
  stats: DemographicStats;
  financeSummary: FinanceSummary;
}

export const PrintReportView: React.FC<PrintReportViewProps> = ({
  isOpen,
  onClose,
  villageConfig,
  households,
  residents,
  changes,
  transactions,
  stats,
  financeSummary
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const currentDateStr = new Date().toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      {/* Container */}
      <div className="bg-white text-slate-900 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-6 border border-slate-300">
        {/* Floating print actions */}
        <div className="no-print bg-slate-800 text-white px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-blue-400" />
            <span className="font-semibold text-sm">Xem trước bản in Báo cáo Tổng hợp (PDF / Máy in)</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold flex items-center gap-2 shadow-sm transition-all"
            >
              <Printer className="w-4 h-4" />
              In báo cáo / Lưu PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Paper printable content */}
        <div className="p-8 sm:p-12 font-sans leading-relaxed text-sm bg-white" id="printable-document">
          {/* Official Administrative Header */}
          <div className="flex justify-between items-start border-b pb-4 mb-6 text-center">
            <div className="w-1/2 text-left">
              <p className="font-bold text-xs uppercase tracking-wider">{villageConfig.commune.toUpperCase()}</p>
              <p className="font-bold text-sm uppercase text-blue-900 tracking-wider">
                BAN QUẢN LÝ {villageConfig.villageName.toUpperCase()}
              </p>
              <p className="text-xs text-slate-600 italic">Số: ...... /BC-BQLX</p>
            </div>
            <div className="w-1/2 text-right">
              <p className="font-bold text-xs uppercase tracking-wide">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
              <p className="font-semibold text-xs border-b border-black inline-block pb-0.5">
                Độc lập - Tự do - Hạnh phúc
              </p>
              <p className="text-xs text-slate-600 italic mt-1">
                {villageConfig.commune}, ngày {currentDateStr.split('/')[0]} tháng {currentDateStr.split('/')[1]} năm {currentDateStr.split('/')[2]}
              </p>
            </div>
          </div>

          {/* Title */}
          <div className="text-center my-6">
            <h1 className="text-xl font-bold uppercase tracking-wider text-slate-900">
              BÁO CÁO TỔNG HỢP TÌNH HÌNH DÂN CƯ VÀ THU CHI QUỸ XÓM
            </h1>
            <p className="text-xs text-slate-600 italic mt-1">
              (Kỳ báo cáo: Năm 2026 – Địa bàn {villageConfig.villageName}, {villageConfig.hamlet})
            </p>
          </div>

          {/* Section 1: Dân số và Hộ gia đình */}
          <div className="mb-6">
            <h2 className="text-sm font-bold uppercase text-blue-950 border-b border-slate-300 pb-1 mb-3">
              I. TÌNH HÌNH HỘ GIA ĐÌNH VÀ NHÂN KHẨU
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-3">
              <div className="p-2.5 bg-slate-50 border rounded-lg">
                <p className="text-slate-500">Tổng số hộ gia đình:</p>
                <p className="text-base font-bold text-slate-900">{stats.activeHouseholds} hộ</p>
              </div>
              <div className="p-2.5 bg-slate-50 border rounded-lg">
                <p className="text-slate-500">Tổng nhân khẩu:</p>
                <p className="text-base font-bold text-slate-900">{stats.totalResidents} người</p>
              </div>
              <div className="p-2.5 bg-slate-50 border rounded-lg">
                <p className="text-slate-500">Nam / Nữ / Khác:</p>
                <p className="text-base font-bold text-slate-900">{stats.maleCount} / {stats.femaleCount} / {stats.otherGenderCount}</p>
              </div>
              <div className="p-2.5 bg-slate-50 border rounded-lg">
                <p className="text-slate-500">Thường trú / Tạm trú:</p>
                <p className="text-base font-bold text-slate-900">{stats.permanentCount} / {stats.temporaryStayCount}</p>
              </div>
            </div>

            {/* Age bracket summary */}
            <p className="text-xs text-slate-700 mb-2">
              <strong>Cơ cấu độ tuổi:</strong> Trẻ em dưới 18 tuổi: <strong>{stats.under18Count}</strong> cháu; 
              Độ tuổi lao động (18-60): <strong>{stats.workingAgeCount}</strong> người; 
              Người cao tuổi (trên 60 tuổi): <strong>{stats.elderlyCount}</strong> cụ.
            </p>
          </div>

          {/* Section 2: Biến động cư trú */}
          <div className="mb-6">
            <h2 className="text-sm font-bold uppercase text-blue-950 border-b border-slate-300 pb-1 mb-2">
              II. BIẾN ĐỘNG DÂN CƯ TRONG KỲ
            </h2>
            <p className="text-xs mb-2">
              Tổng số lượt biến động ghi nhận trong kỳ: <strong>{stats.totalMovements}</strong> lượt (Tạm trú: {stats.temporaryStayCount}, Tạm vắng: {stats.temporaryAbsenceCount}, Đã chuyển đi: {stats.movedCount}).
            </p>
            <table className="w-full text-xs border-collapse border border-slate-300 mb-2">
              <thead>
                <tr className="bg-slate-100 font-bold text-slate-800">
                  <th className="border border-slate-300 p-1.5 text-center w-12">Mã</th>
                  <th className="border border-slate-300 p-1.5 text-left">Họ và tên</th>
                  <th className="border border-slate-300 p-1.5 text-center">Hình thức</th>
                  <th className="border border-slate-300 p-1.5 text-center">Ngày ghi</th>
                  <th className="border border-slate-300 p-1.5 text-left">Lý do biến động</th>
                  <th className="border border-slate-300 p-1.5 text-left">Phê duyệt</th>
                </tr>
              </thead>
              <tbody>
                {changes.slice(0, 5).map(c => (
                  <tr key={c.id}>
                    <td className="border border-slate-300 p-1.5 text-center font-mono">{c.code}</td>
                    <td className="border border-slate-300 p-1.5 font-semibold">{c.residentName}</td>
                    <td className="border border-slate-300 p-1.5 text-center">{c.type}</td>
                    <td className="border border-slate-300 p-1.5 text-center">{formatDateVN(c.date)}</td>
                    <td className="border border-slate-300 p-1.5">{c.reason}</td>
                    <td className="border border-slate-300 p-1.5">{c.approvedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Section 3: Thu chi ngân quỹ */}
          <div className="mb-8">
            <h2 className="text-sm font-bold uppercase text-blue-950 border-b border-slate-300 pb-1 mb-2">
              III. CÔNG KHAI THU CHI NGÂN QUỸ XÓM
            </h2>
            <div className="grid grid-cols-3 gap-3 text-xs mb-3">
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg">
                <p className="text-emerald-800 font-medium">Tổng thu:</p>
                <p className="text-base font-bold text-emerald-900">{formatCurrencyVND(financeSummary.totalIncome)}</p>
              </div>
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg">
                <p className="text-rose-800 font-medium">Tổng chi:</p>
                <p className="text-base font-bold text-rose-900">{formatCurrencyVND(financeSummary.totalExpense)}</p>
              </div>
              <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-blue-800 font-medium">Số dư quỹ tồn hiện tại:</p>
                <p className="text-base font-bold text-blue-900">{formatCurrencyVND(financeSummary.balance)}</p>
              </div>
            </div>

            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100 font-bold text-slate-800">
                  <th className="border border-slate-300 p-1.5 text-center w-12">Số phiếu</th>
                  <th className="border border-slate-300 p-1.5 text-center">Ngày</th>
                  <th className="border border-slate-300 p-1.5 text-left">Nội dung thu/chi</th>
                  <th className="border border-slate-300 p-1.5 text-left">Đối tượng</th>
                  <th className="border border-slate-300 p-1.5 text-right">Khoản Thu</th>
                  <th className="border border-slate-300 p-1.5 text-right">Khoản Chi</th>
                </tr>
              </thead>
              <tbody>
                {transactions.slice(0, 8).map(t => (
                  <tr key={t.id}>
                    <td className="border border-slate-300 p-1.5 text-center font-mono">{t.receiptNo || t.code}</td>
                    <td className="border border-slate-300 p-1.5 text-center">{formatDateVN(t.date)}</td>
                    <td className="border border-slate-300 p-1.5 font-medium">{t.description}</td>
                    <td className="border border-slate-300 p-1.5">{t.payerOrReceiver}</td>
                    <td className="border border-slate-300 p-1.5 text-right text-emerald-700 font-semibold">
                      {t.type === 'THU' ? formatCurrencyVND(t.amount) : '-'}
                    </td>
                    <td className="border border-slate-300 p-1.5 text-right text-rose-700 font-semibold">
                      {t.type === 'CHI' ? formatCurrencyVND(t.amount) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Signatures block */}
          <div className="grid grid-cols-3 text-center text-xs mt-10 pt-4">
            <div>
              <p className="font-bold uppercase">NGƯỜI LẬP BIỂU</p>
              <p className="italic text-slate-500">(Ký, họ tên)</p>
              <div className="h-20" />
              <p className="font-bold text-slate-800">{villageConfig.secretary || 'Lê Văn Tuấn'}</p>
            </div>
            <div>
              <p className="font-bold uppercase">THỦ QUỸ XÓM</p>
              <p className="italic text-slate-500">(Ký, họ tên)</p>
              <div className="h-20" />
              <p className="font-bold text-slate-800">{villageConfig.deputyLeader || 'Trần Thị Mai'}</p>
            </div>
            <div>
              <p className="font-bold uppercase">TRƯỞNG XÓM</p>
              <p className="italic text-slate-500">(Ký, đóng dấu nếu có)</p>
              <div className="h-20" />
              <p className="font-bold text-slate-800">{villageConfig.leaderName}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
