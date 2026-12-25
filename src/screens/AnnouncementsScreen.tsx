import React, { useState } from 'react';
import { 
  Bell, 
  Plus, 
  Calendar, 
  User, 
  MapPin, 
  Check, 
  Trash2, 
  AlertTriangle,
  Megaphone,
  CheckCircle2
} from 'lucide-react';
import type { Announcement, UserRole, AnnouncementCategory } from '../types.ts';
import { formatDateVN } from '../utils/logic.ts';

interface AnnouncementsScreenProps {
  announcements: Announcement[];
  userRole: UserRole;
  onAddAnnouncement: () => void;
  onMarkRead: (id: string) => void;
  onDeleteAnnouncement: (id: string) => void;
}

export const AnnouncementsScreen: React.FC<AnnouncementsScreenProps> = ({
  announcements,
  userRole,
  onAddAnnouncement,
  onMarkRead,
  onDeleteAnnouncement
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const filtered = announcements.filter(a => {
    if (selectedCategory !== 'ALL' && a.category !== selectedCategory) return false;
    return true;
  });

  const unreadCount = announcements.filter(a => !a.isRead).length;

  return (
    <div className="space-y-6 pb-24">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Bảng Tin & Thông Báo Xóm
            </h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 animate-pulse">
                {unreadCount} tin mới
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Phổ biến chủ trương, lịch sinh hoạt, vệ sinh môi trường và an ninh trật tự
          </p>
        </div>

        {userRole === 'ADMIN' && (
          <button
            onClick={onAddAnnouncement}
            className="px-4 py-2 text-xs sm:text-sm font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all active:scale-95 flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Đăng thông báo mới
          </button>
        )}
      </div>

      {/* Citizen Read-Only Notice */}
      {userRole !== 'ADMIN' && (
        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs text-blue-800 dark:text-blue-300">
          <Megaphone className="w-4 h-4 shrink-0 text-blue-600" />
          <span>
            <strong>Chế độ Hộ dân theo dõi (Chỉ xem):</strong> Quý cư dân có thể theo dõi và đánh dấu đã đọc các thông báo sinh hoạt xóm. Thao tác đăng tải thông báo mới do <strong>Trưởng xóm</strong> quản lý phát hành.
          </span>
        </div>
      )}

      {/* Category filter pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'ALL', label: 'Tất cả' },
          { id: 'HOP_XOM', label: 'Họp xóm / Họp thôn' },
          { id: 'VE_SINH', label: 'Vệ sinh môi trường' },
          { id: 'AN_NINH', label: 'An ninh trật tự' },
          { id: 'HOAT_DONG', label: 'Hoạt động cộng đồng' },
          { id: 'TIEM_CHUNG', label: 'Y tế & Tiêm chủng' }
        ].map((tab) => {
          const isSelected = selectedCategory === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id)}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-all shrink-0 ${
                isSelected
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Announcements List */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-700">
          <Megaphone className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">
            Không có thông báo nào trong danh mục này
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Bấm "Đăng thông báo mới" để tạo nội dung truyền thanh, họp xóm cho bà con.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const isUrgent = item.priority === 'KHAN_CAP';
            const isImportant = item.priority === 'QUAN_TRONG';

            return (
              <div
                key={item.id}
                className={`p-5 sm:p-6 rounded-3xl border transition-all ${
                  !item.isRead
                    ? 'bg-white dark:bg-slate-800 border-blue-300 dark:border-blue-800 shadow-md ring-1 ring-blue-500/10'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700/80 shadow-xs opacity-95'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      {isUrgent && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-600 text-white flex items-center gap-1 shadow-xs animate-pulse">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Khẩn cấp
                        </span>
                      )}
                      {isImportant && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500 text-white">
                          Quan trọng
                        </span>
                      )}
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        {item.category === 'HOP_XOM' ? 'Họp xóm' : item.category === 'VE_SINH' ? 'Vệ sinh' : item.category === 'AN_NINH' ? 'An ninh' : item.category === 'TIEM_CHUNG' ? 'Y tế' : 'Cộng đồng'}
                      </span>
                      {item.targetArea && (
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {item.targetArea}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                      {item.content}
                    </p>

                    <div className="flex items-center gap-4 mt-4 text-xs text-slate-400 border-t border-slate-100 dark:border-slate-700 pt-3">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Đăng ngày: <strong>{formatDateVN(item.publishDate)}</strong>
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        Người đăng: <strong>{item.author}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-start shrink-0">
                    {!item.isRead ? (
                      <button
                        onClick={() => onMarkRead(item.id)}
                        className="px-3 py-1.5 text-xs font-bold rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 transition-colors flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Đánh dấu đã đọc
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 flex items-center gap-1 py-1 px-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        Đã đọc
                      </span>
                    )}

                    {userRole === 'ADMIN' && (
                      <button
                        onClick={() => onDeleteAnnouncement(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                        title="Xóa thông báo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
