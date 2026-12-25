/**
 * Types definition for Xóm Số - Quản lý dân cư trong xóm
 */

export type Gender = 'NAM' | 'NU' | 'KHAC';

export type RelationshipToHost = 
  | 'CHU_HO' 
  | 'VO' 
  | 'CHONG' 
  | 'CON' 
  | 'BO_ME' 
  | 'ONG_BA' 
  | 'ANH_CHI_EM' 
  | 'CHAU' 
  | 'KHAC';

export type ResidentStatus = 
  | 'THUONG_TRU' 
  | 'TAM_TRU' 
  | 'TAM_VANG' 
  | 'DA_CHUYEN_DI' 
  | 'QUA_DOI';

export type MovementType = 
  | 'CHUYEN_DEN' 
  | 'CHUYEN_DI' 
  | 'TAM_TRU' 
  | 'TAM_VANG' 
  | 'DOI_HO';

export type AnnouncementCategory = 
  | 'HOP_XOM' 
  | 'VE_SINH' 
  | 'AN_NINH' 
  | 'HOAT_DONG' 
  | 'TIEM_CHUNG' 
  | 'KHAC';

export type Priority = 'BINH_THUONG' | 'QUAN_TRONG' | 'KHAN_CAP';

export type TransactionType = 'THU' | 'CHI';

export type UserRole = 'ADMIN' | 'CITIZEN' | 'VIEWER';

export interface CitizenAccount {
  id: string;
  username: string; // Tên đăng nhập
  password: string; // Mật khẩu do Trưởng xóm cấp
  householdId: string;
  householdCode: string; // e.g. HG-001
  hostName: string; // Tên chủ hộ
  hostCitizenId?: string; // CCCD chủ hộ dùng làm tài khoản
  phone: string;
  createdAt: string;
  createdBy: string; // Trưởng xóm cấp
  status: 'HOAT_DONG' | 'KHOA';
  note?: string;
}

export interface Household {
  id: string;
  code: string; // e.g. HG-001
  hostName: string;
  hostCitizenId?: string;
  hostPhone?: string;
  address: string; // Số nhà, ngõ/ngách
  area: string; // Xóm 1, Xóm 2, Khu Đông, Khu Tây...
  note?: string;
  createdAt: string;
  isArchived?: boolean;
}

export interface Resident {
  id: string;
  code: string; // e.g. NK-001
  fullName: string;
  birthDate: string; // YYYY-MM-DD
  gender: Gender;
  citizenId?: string; // CCCD
  phone?: string;
  occupation?: string; // Nghề nghiệp
  householdId: string;
  relationshipToHost: RelationshipToHost;
  status: ResidentStatus;
  temporaryFrom?: string;
  temporaryUntil?: string;
  note?: string;
  createdAt: string;
}

export interface DemographicChange {
  id: string;
  code: string; // e.g. BD-001
  residentId: string;
  residentName: string;
  residentCode: string;
  type: MovementType;
  date: string; // YYYY-MM-DD
  fromHouseholdId?: string;
  fromHouseholdName?: string;
  toHouseholdId?: string;
  toHouseholdName?: string;
  reason: string;
  approvedBy: string;
  status: 'DA_DUYET' | 'CHO_DUYET';
  notes?: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  priority: Priority;
  publishDate: string; // YYYY-MM-DD
  author: string;
  isRead: boolean;
  targetArea?: string; // 'Tất cả' hoặc tên khu vực cụ thể
}

export interface Transaction {
  id: string;
  code: string; // e.g. TC-001
  type: TransactionType;
  category: string; // VD: Quỹ an ninh, Quỹ khuyến học, Sửa đường xóm...
  amount: number;
  date: string; // YYYY-MM-DD
  payerOrReceiver: string; // Người nộp / Người nhận
  description: string;
  recorder: string; // Người ghi chép
  receiptNo?: string; // Số phiếu thu/chi
  createdAt: string;
}

export interface VillageConfig {
  villageName: string; // Tên xóm/tổ: Xóm 3
  hamlet: string; // Thôn/khu phố: Thôn Thượng
  commune: string; // Xã/phường: Xã An Bình
  district: string; // Huyện/quận: Huyện Hoài Đức
  province: string; // Tỉnh/TP: TP. Hà Nội
  leaderName: string; // Trưởng xóm
  leaderPhone: string; // SĐT thực tế của Trưởng xóm
  leaderPin?: string; // Mã PIN bảo mật xác thực Trưởng xóm (mặc định 1234)
  deputyLeader?: string;
  secretary?: string;
  notes?: string;
}

export interface DemographicStats {
  totalHouseholds: number;
  activeHouseholds: number;
  archivedHouseholds: number;
  totalResidents: number;
  maleCount: number;
  femaleCount: number;
  otherGenderCount: number;
  permanentCount: number;
  temporaryStayCount: number;
  temporaryAbsenceCount: number;
  movedCount: number;
  deceasedCount: number;
  under18Count: number;
  workingAgeCount: number;
  elderlyCount: number;
  totalMovements: number;
}

export interface FinanceSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  incomeCount: number;
  expenseCount: number;
}
