import type {
  Household,
  Resident,
  DemographicChange,
  Transaction,
  DemographicStats,
  FinanceSummary,
  Gender,
  RelationshipToHost,
  ResidentStatus,
  MovementType
} from '../types.ts';

/**
 * Generate unique Household internal code: HG-001, HG-002, ...
 */
export function generateHouseholdCode(existingHouseholds: { code: string }[]): string {
  let maxNum = 0;
  for (const h of existingHouseholds) {
    if (!h.code) continue;
    const match = h.code.match(/HG-(\d+)/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }
  const nextNum = maxNum + 1;
  return `HG-${nextNum.toString().padStart(3, '0')}`;
}

/**
 * Generate unique Resident internal code: NK-001, NK-002, ...
 */
export function generateResidentCode(existingResidents: { code: string }[]): string {
  let maxNum = 0;
  for (const r of existingResidents) {
    if (!r.code) continue;
    const match = r.code.match(/NK-(\d+)/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }
  const nextNum = maxNum + 1;
  return `NK-${nextNum.toString().padStart(3, '0')}`;
}

/**
 * Generate unique Demographic movement code: BD-001, BD-002, ...
 */
export function generateChangeCode(existingChanges: { code: string }[]): string {
  let maxNum = 0;
  for (const c of existingChanges) {
    if (!c.code) continue;
    const match = c.code.match(/BD-(\d+)/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }
  const nextNum = maxNum + 1;
  return `BD-${nextNum.toString().padStart(3, '0')}`;
}

/**
 * Generate unique Transaction code: TC-001, TC-002, ...
 */
export function generateTransactionCode(existingTx: { code: string }[]): string {
  let maxNum = 0;
  for (const t of existingTx) {
    if (!t.code) continue;
    const match = t.code.match(/TC-(\d+)/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }
  const nextNum = maxNum + 1;
  return `TC-${nextNum.toString().padStart(3, '0')}`;
}

/**
 * Calculate age based on birth date (YYYY-MM-DD or YYYY)
 */
export function calculateAge(birthDateStr: string, referenceDateStr?: string): number {
  if (!birthDateStr) return 0;
  const refDate = referenceDateStr ? new Date(referenceDateStr) : new Date();
  const birthDate = new Date(birthDateStr);
  if (isNaN(birthDate.getTime())) return 0;

  let age = refDate.getFullYear() - birthDate.getFullYear();
  const m = refDate.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && refDate.getDate() < birthDate.getDate())) {
    age--;
  }
  return Math.max(0, age);
}

/**
 * Calculate demographic metrics and age distribution
 */
export function calculateDemographicStats(
  residents: Resident[],
  households: Household[],
  changes: DemographicChange[] = []
): DemographicStats {
  const activeHouseholds = households.filter(h => !h.isArchived).length;
  const archivedHouseholds = households.filter(h => h.isArchived).length;

  let maleCount = 0;
  let femaleCount = 0;
  let otherGenderCount = 0;

  let permanentCount = 0;
  let temporaryStayCount = 0;
  let temporaryAbsenceCount = 0;
  let movedCount = 0;
  let deceasedCount = 0;

  let under18Count = 0;
  let workingAgeCount = 0;
  let elderlyCount = 0;

  for (const r of residents) {
    // Gender
    if (r.gender === 'NAM') maleCount++;
    else if (r.gender === 'NU') femaleCount++;
    else otherGenderCount++;

    // Residence status
    if (r.status === 'THUONG_TRU') permanentCount++;
    else if (r.status === 'TAM_TRU') temporaryStayCount++;
    else if (r.status === 'TAM_VANG') temporaryAbsenceCount++;
    else if (r.status === 'DA_CHUYEN_DI') movedCount++;
    else if (r.status === 'QUA_DOI') deceasedCount++;

    // Age distribution (only for living / current residents)
    if (r.status !== 'QUA_DOI' && r.status !== 'DA_CHUYEN_DI') {
      const age = calculateAge(r.birthDate);
      if (age < 18) under18Count++;
      else if (age <= 60) workingAgeCount++;
      else elderlyCount++;
    }
  }

  return {
    totalHouseholds: households.length,
    activeHouseholds,
    archivedHouseholds,
    totalResidents: residents.length,
    maleCount,
    femaleCount,
    otherGenderCount,
    permanentCount,
    temporaryStayCount,
    temporaryAbsenceCount,
    movedCount,
    deceasedCount,
    under18Count,
    workingAgeCount,
    elderlyCount,
    totalMovements: changes.length
  };
}

/**
 * Calculate finance metrics (income, expenses, and net balance)
 */
export function calculateFinanceSummary(transactions: Transaction[]): FinanceSummary {
  let totalIncome = 0;
  let totalExpense = 0;
  let incomeCount = 0;
  let expenseCount = 0;

  for (const t of transactions) {
    const amount = Number(t.amount) || 0;
    if (t.type === 'THU') {
      totalIncome += amount;
      incomeCount++;
    } else if (t.type === 'CHI') {
      totalExpense += amount;
      expenseCount++;
    }
  }

  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    incomeCount,
    expenseCount
  };
}

/**
 * Validate household input fields
 */
export function validateHouseholdInput(data: {
  hostName?: string;
  address?: string;
  area?: string;
  hostPhone?: string;
}): { isValid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!data.hostName || !data.hostName.trim()) {
    errors.hostName = 'Họ và tên chủ hộ không được để trống';
  } else if (data.hostName.trim().length < 3) {
    errors.hostName = 'Tên chủ hộ phải có ít nhất 3 ký tự';
  }

  if (!data.address || !data.address.trim()) {
    errors.address = 'Địa chỉ (số nhà, ngõ) không được để trống';
  }

  if (!data.area || !data.area.trim()) {
    errors.area = 'Vui lòng chọn hoặc nhập khu vực / xóm';
  }

  if (data.hostPhone && data.hostPhone.trim()) {
    const phoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/;
    if (!phoneRegex.test(data.hostPhone.trim().replace(/\s/g, ''))) {
      errors.hostPhone = 'Số điện thoại không hợp lệ (gồm 10 số, bắt đầu bằng 03, 05, 07, 08, 09)';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * Validate resident input fields
 */
export function validateResidentInput(data: {
  fullName?: string;
  birthDate?: string;
  householdId?: string;
  citizenId?: string;
  phone?: string;
}): { isValid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!data.fullName || !data.fullName.trim()) {
    errors.fullName = 'Họ và tên nhân khẩu không được để trống';
  } else if (data.fullName.trim().length < 2) {
    errors.fullName = 'Họ tên quá ngắn';
  }

  if (!data.birthDate) {
    errors.birthDate = 'Ngày tháng năm sinh là bắt buộc';
  } else {
    const date = new Date(data.birthDate);
    const now = new Date();
    if (isNaN(date.getTime()) || date > now) {
      errors.birthDate = 'Ngày sinh không hợp lệ hoặc vượt quá hiện tại';
    }
  }

  if (!data.householdId || !data.householdId.trim()) {
    errors.householdId = 'Vui lòng chọn hộ gia đình';
  }

  if (data.citizenId && data.citizenId.trim()) {
    const cccdRegex = /^\d{9}$|^\d{12}$/;
    if (!cccdRegex.test(data.citizenId.trim())) {
      errors.citizenId = 'Số CCCD/CMND phải gồm 9 hoặc 12 chữ số';
    }
  }

  if (data.phone && data.phone.trim()) {
    const phoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/;
    if (!phoneRegex.test(data.phone.trim().replace(/\s/g, ''))) {
      errors.phone = 'Số điện thoại không hợp lệ';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * Format currency in VND (e.g., 1.500.000 ₫)
 */
export function formatCurrencyVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Format date in Vietnamese format (DD/MM/YYYY)
 */
export function formatDateVN(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Helper to translate enums to human readable Vietnamese labels
 */
export const GENDER_LABELS: Record<Gender, string> = {
  NAM: 'Nam',
  NU: 'Nữ',
  KHAC: 'Chưa khai báo / Khác'
};

export const RELATIONSHIP_LABELS: Record<RelationshipToHost, string> = {
  CHU_HO: 'Chủ hộ',
  VO: 'Vợ',
  CHONG: 'Chồng',
  CON: 'Con',
  BO_ME: 'Bố/Mẹ',
  ONG_BA: 'Ông/Bà',
  ANH_CHI_EM: 'Anh/Chị/Em',
  CHAU: 'Cháu',
  KHAC: 'Khác'
};

export const RESIDENT_STATUS_LABELS: Record<ResidentStatus, { label: string; color: string; bg: string }> = {
  THUONG_TRU: { label: 'Thường trú', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
  TAM_TRU: { label: 'Tạm trú', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
  TAM_VANG: { label: 'Tạm vắng', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
  DA_CHUYEN_DI: { label: 'Đã chuyển đi', color: 'text-slate-600', bg: 'bg-slate-100 border-slate-200' },
  QUA_DOI: { label: 'Đã qua đời', color: 'text-rose-700', bg: 'bg-rose-50 border-rose-200' }
};

export const MOVEMENT_TYPE_LABELS: Record<MovementType, { label: string; badge: string }> = {
  CHUYEN_DEN: { label: 'Chuyển đến', badge: 'bg-emerald-100 text-emerald-800' },
  CHUYEN_DI: { label: 'Chuyển đi', badge: 'bg-rose-100 text-rose-800' },
  TAM_TRU: { label: 'Tạm trú', badge: 'bg-blue-100 text-blue-800' },
  TAM_VANG: { label: 'Tạm vắng', badge: 'bg-amber-100 text-amber-800' },
  DOI_HO: { label: 'Thay đổi hộ', badge: 'bg-purple-100 text-purple-800' }
};

/**
 * Generate CSV with UTF-8 BOM so Vietnamese text displays perfectly in Microsoft Excel
 */
export function generateCsvContent(headers: string[], rows: (string | number)[][]): string {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerLine = headers.map(escapeCell).join(',');
  const rowLines = rows.map(row => row.map(escapeCell).join(','));
  
  // \uFEFF is the UTF-8 Byte Order Mark (BOM)
  return '\uFEFF' + [headerLine, ...rowLines].join('\r\n');
}

/**
 * Verify Leader (Trưởng xóm) credentials based on real phone number and PIN
 */
export function verifyLeaderCredentials(
  inputPhone: string,
  inputPin: string,
  config: { leaderPhone: string; leaderPin?: string }
): { success: boolean; error?: string } {
  const cleanInputPhone = (inputPhone || '').trim().replace(/[\s.-]/g, '');
  const cleanLeaderPhone = (config.leaderPhone || '').trim().replace(/[\s.-]/g, '');
  const targetPin = config.leaderPin || '1234';

  if (!cleanInputPhone) {
    return { success: false, error: 'Vui lòng nhập số điện thoại Trưởng xóm' };
  }

  // Compare phone numbers (supports +84 or 0 prefix)
  const normInput = cleanInputPhone.startsWith('+84') ? '0' + cleanInputPhone.substring(3) : cleanInputPhone;
  const normLeader = cleanLeaderPhone.startsWith('+84') ? '0' + cleanLeaderPhone.substring(3) : cleanLeaderPhone;

  if (normInput !== normLeader) {
    return { 
      success: false, 
      error: `Số điện thoại không đúng với số thực tế của Trưởng xóm (${config.leaderPhone}). Bạn chỉ có quyền Người dân (Chỉ xem).` 
    };
  }

  if ((inputPin || '').trim() !== targetPin) {
    return { success: false, error: 'Mã PIN xác thực Trưởng xóm không chính xác' };
  }

  return { success: true };
}

/**
 * Verify Citizen Account credentials issued by Village Chief
 */
export function verifyCitizenCredentials(
  inputUsername: string,
  inputPassword: string,
  accounts: { username: string; password: string; phone: string; hostCitizenId?: string; status: string; hostName: string; householdCode: string }[]
): { success: boolean; account?: any; error?: string } {
  const cleanUser = (inputUsername || '').trim().toLowerCase();
  const cleanPass = (inputPassword || '').trim();
  const inputDigits = cleanUser.replace(/\D/g, '');

  if (!cleanUser) {
    return { success: false,     error: 'Vui lòng nhập mã số CCCD chủ hộ' };
  }
  if (!cleanPass) {
    return { success: false, error: 'Vui lòng nhập mật khẩu tài khoản' };
  }

  // Find by CCCD chủ hộ (or legacy username/phone)
  const acc = accounts.find(a => 
    a.username.toLowerCase() === cleanUser ||
    (inputDigits !== '' && (a.hostCitizenId || '').replace(/\D/g, '') === inputDigits) ||
    (inputDigits !== '' && a.phone.replace(/\D/g, '') === inputDigits)
  );

  if (!acc) {
    return { 
      success: false, 
      error: 'Tài khoản chưa được Trưởng xóm đăng ký cấp quyền. Vui lòng liên hệ Trưởng xóm để được cấp tài khoản.' 
    };
  }

  if (acc.status === 'KHOA') {
    return {
      success: false,
      error: 'Tài khoản hộ dân này hiện đang bị khóa bởi Trưởng xóm. Vui lòng liên hệ Trưởng xóm để mở lại.'
    };
  }

  if (acc.password !== cleanPass) {
    return { success: false, error: 'Mật khẩu không chính xác.' };
  }

  return { success: true, account: acc };
}

/**
 * Trigger browser file download
 */
export function downloadFile(content: string, filename: string, mimeType: string = 'text/csv;charset=utf-8;'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
