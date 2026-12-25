import type {
  Household,
  Resident,
  DemographicChange,
  Announcement,
  Transaction,
  VillageConfig,
  CitizenAccount
} from '../types.ts';

export const LEADER_PHONE = '0326228382';
export const LEADER_PIN = '2102';

export const VILLAGE_NAME = 'Xóm Chuông Phú Xuyên Thái Nguyên';

export const INITIAL_VILLAGE_CONFIG: VillageConfig = {
  villageName: VILLAGE_NAME,
  hamlet: 'XÓM CHUÔNG',
  commune: 'Xã Phú XUYÊN',
  district: 'Huyện Hoài Đức',
  province: 'TP. Hà Nội',
  leaderName: 'Nguyễn Triệu Minh',
  leaderPhone: LEADER_PHONE,
  leaderPin: LEADER_PIN,
  deputyLeader: 'Trần Thị Mai',
  secretary: 'Lê Văn Tuấn',
  notes: 'Khu dân cư văn hóa kiểu mẫu, 120 hộ dân, an ninh trật tự ổn định.'
};

export const INITIAL_HOUSEHOLDS: Household[] = [
  {
    id: 'h-1',
    code: 'HG-001',
    hostName: 'Nguyễn Văn Hùng',
    hostCitizenId: '001072001123',
    hostPhone: '0988123456',
    address: 'Số 12, Ngõ 1 Cây Đa',
    area: 'Khu Trung Tâm',
    note: 'Gia đình văn hóa tiêu biểu 5 năm liền',
    createdAt: '2025-01-10T08:00:00Z',
    isArchived: false
  },
  {
    id: 'h-2',
    code: 'HG-002',
    hostName: 'Trần Văn Mạnh',
    hostCitizenId: '001075002234',
    hostPhone: '0912345678',
    address: 'Số 18, Ngõ 2 Giếng Nước',
    area: 'Khu Đông',
    note: 'Kinh doanh tạp hóa đầu xóm',
    createdAt: '2025-01-11T09:00:00Z',
    isArchived: false
  },
  {
    id: 'h-3',
    code: 'HG-003',
    hostName: 'Phạm Thị Lan',
    hostCitizenId: '001180003345',
    hostPhone: '0903456789',
    address: 'Số 25, Đường Trục Xóm',
    area: 'Khu Tây',
    note: 'Nhà có người cao tuổi 85 tuổi',
    createdAt: '2025-01-12T10:00:00Z',
    isArchived: false
  },
  {
    id: 'h-4',
    code: 'HG-004',
    hostName: 'Hoàng Văn Thái',
    hostCitizenId: '001088004456',
    hostPhone: '0977890123',
    address: 'Số 06, Ngách 3/2',
    area: 'Khu Nam',
    note: 'Hộ làm nghề mộc gia truyền',
    createdAt: '2025-01-15T08:30:00Z',
    isArchived: false
  },
  {
    id: 'h-5',
    code: 'HG-005',
    hostName: 'Vũ Đức Thịnh',
    hostCitizenId: '001092005567',
    hostPhone: '0936112233',
    address: 'Số 40, Ngõ Đồng Mương',
    area: 'Khu Bắc',
    note: 'Gia đình trẻ, mới mua đất làm nhà',
    createdAt: '2025-02-01T14:00:00Z',
    isArchived: false
  },
  {
    id: 'h-6',
    code: 'HG-006',
    hostName: 'Đặng Đình Long',
    hostCitizenId: '001065006678',
    hostPhone: '0945998877',
    address: 'Số 03, Bờ Hồ Sen',
    area: 'Khu Trung Tâm',
    note: 'Hộ đã chuyển đi khu đô thị mới, nhà đang cho thuê',
    createdAt: '2025-01-05T09:00:00Z',
    isArchived: true
  }
];

export const INITIAL_RESIDENTS: Resident[] = [];

/*
export const LEGACY_INITIAL_RESIDENTS: Resident[] = [
  // Hộ 1: Nguyễn Văn Hùng
  {
    id: 'r-1',
    code: 'NK-001',
    fullName: 'Nguyễn Văn Hùng',
    birthDate: '1972-04-15',
    gender: 'NAM',
    citizenId: '001072001123',
    phone: '0988123456',
    occupation: 'Cán bộ hưu trí / Trưởng xóm',
    householdId: 'h-1',
    relationshipToHost: 'CHU_HO',
    status: 'THUONG_TRU',
    note: 'Đảng viên 30 năm tuổi Đảng',
    createdAt: '2025-01-10T08:00:00Z'
  },
  {
    id: 'r-2',
    code: 'NK-002',
    fullName: 'Nguyễn Thị Tuyết',
    birthDate: '1974-09-22',
    gender: 'NU',
    citizenId: '001174001124',
    phone: '0988123789',
    occupation: 'Giáo viên THCS An Bình',
    householdId: 'h-1',
    relationshipToHost: 'VO',
    status: 'THUONG_TRU',
    createdAt: '2025-01-10T08:00:00Z'
  },
  {
    id: 'r-3',
    code: 'NK-003',
    fullName: 'Nguyễn Văn Nam',
    birthDate: '2001-11-05',
    gender: 'NAM',
    citizenId: '001201001125',
    phone: '0988654321',
    occupation: 'Kỹ sư phần mềm',
    householdId: 'h-1',
    relationshipToHost: 'CON',
    status: 'TAM_VANG',
    temporaryUntil: '2026-12-31',
    note: 'Đi làm tại quận Cầu Giấy, cuối tuần về',
    createdAt: '2025-01-10T08:00:00Z'
  },
  {
    id: 'r-4',
    code: 'NK-004',
    fullName: 'Nguyễn Thùy Linh',
    birthDate: '2008-06-18',
    gender: 'NU',
    citizenId: '001208001126',
    occupation: 'Học sinh THPT Hoài Đức A',
    householdId: 'h-1',
    relationshipToHost: 'CON',
    status: 'THUONG_TRU',
    createdAt: '2025-01-10T08:00:00Z'
  },

  // Hộ 2: Trần Văn Mạnh
  {
    id: 'r-5',
    code: 'NK-005',
    fullName: 'Trần Văn Mạnh',
    birthDate: '1975-02-10',
    gender: 'NAM',
    citizenId: '001075002234',
    phone: '0912345678',
    occupation: 'Tiểu thương kinh doanh',
    householdId: 'h-2',
    relationshipToHost: 'CHU_HO',
    status: 'THUONG_TRU',
    createdAt: '2025-01-11T09:00:00Z'
  },
  {
    id: 'r-6',
    code: 'NK-006',
    fullName: 'Bùi Thị Hà',
    birthDate: '1978-08-14',
    gender: 'NU',
    citizenId: '001178002235',
    phone: '0912345999',
    occupation: 'Kinh doanh gia đình',
    householdId: 'h-2',
    relationshipToHost: 'VO',
    status: 'THUONG_TRU',
    createdAt: '2025-01-11T09:00:00Z'
  },
  {
    id: 'r-7',
    code: 'NK-007',
    fullName: 'Trần Tuấn Kiệt',
    birthDate: '2004-12-01',
    gender: 'NAM',
    citizenId: '001204002236',
    occupation: 'Sinh viên Đại học Bách Khoa',
    householdId: 'h-2',
    relationshipToHost: 'CON',
    status: 'THUONG_TRU',
    createdAt: '2025-01-11T09:00:00Z'
  },

  // Hộ 3: Phạm Thị Lan
  {
    id: 'r-8',
    code: 'NK-008',
    fullName: 'Phạm Thị Lan',
    birthDate: '1980-03-30',
    gender: 'NU',
    citizenId: '001180003345',
    phone: '0903456789',
    occupation: 'Kế toán công ty may',
    householdId: 'h-3',
    relationshipToHost: 'CHU_HO',
    status: 'THUONG_TRU',
    createdAt: '2025-01-12T10:00:00Z'
  },
  {
    id: 'r-9',
    code: 'NK-009',
    fullName: 'Phạm Thị Mùi',
    birthDate: '1941-05-12',
    gender: 'NU',
    citizenId: '001141003346',
    occupation: 'Người cao tuổi hưởng thọ',
    householdId: 'h-3',
    relationshipToHost: 'BO_ME',
    status: 'THUONG_TRU',
    note: 'Hưởng trợ cấp người cao tuổi trên 80 tuổi',
    createdAt: '2025-01-12T10:00:00Z'
  },
  {
    id: 'r-10',
    code: 'NK-010',
    fullName: 'Đỗ Hoàng Long',
    birthDate: '2012-07-25',
    gender: 'NAM',
    occupation: 'Học sinh THCS An Bình',
    householdId: 'h-3',
    relationshipToHost: 'CON',
    status: 'THUONG_TRU',
    createdAt: '2025-01-12T10:00:00Z'
  },

  // Hộ 4: Hoàng Văn Thái
  {
    id: 'r-11',
    code: 'NK-011',
    fullName: 'Hoàng Văn Thái',
    birthDate: '1988-10-10',
    gender: 'NAM',
    citizenId: '001088004456',
    phone: '0977890123',
    occupation: 'Thợ mộc kỹ thuật cao',
    householdId: 'h-4',
    relationshipToHost: 'CHU_HO',
    status: 'THUONG_TRU',
    createdAt: '2025-01-15T08:30:00Z'
  },
  {
    id: 'r-12',
    code: 'NK-012',
    fullName: 'Đỗ Thị Ngọc',
    birthDate: '1990-01-05',
    gender: 'NU',
    citizenId: '001190004457',
    occupation: 'Y tá trạm y tế xã',
    householdId: 'h-4',
    relationshipToHost: 'VO',
    status: 'THUONG_TRU',
    createdAt: '2025-01-15T08:30:00Z'
  },
  {
    id: 'r-13',
    code: 'NK-013',
    fullName: 'Hoàng Gia Bảo',
    birthDate: '2018-09-15',
    gender: 'NAM',
    occupation: 'Học sinh Tiểu học An Bình',
    householdId: 'h-4',
    relationshipToHost: 'CON',
    status: 'THUONG_TRU',
    createdAt: '2025-01-15T08:30:00Z'
  },

  // Hộ 5: Vũ Đức Thịnh
  {
    id: 'r-14',
    code: 'NK-014',
    fullName: 'Vũ Đức Thịnh',
    birthDate: '1992-05-20',
    gender: 'NAM',
    citizenId: '001092005567',
    phone: '0936112233',
    occupation: 'Kiến trúc sư',
    householdId: 'h-5',
    relationshipToHost: 'CHU_HO',
    status: 'THUONG_TRU',
    createdAt: '2025-02-01T14:00:00Z'
  },
  {
    id: 'r-15',
    code: 'NK-015',
    fullName: 'Đoàn Thanh Hương',
    birthDate: '1995-11-28',
    gender: 'NU',
    citizenId: '001195005568',
    occupation: 'Chuyên viên ngân hàng',
    householdId: 'h-5',
    relationshipToHost: 'VO',
    status: 'THUONG_TRU',
    createdAt: '2025-02-01T14:00:00Z'
  },
  {
    id: 'r-16',
    code: 'NK-016',
    fullName: 'Trương Quốc Anh',
    birthDate: '1999-04-12',
    gender: 'NAM',
    citizenId: '038099008899',
    phone: '0966554433',
    occupation: 'Nhân viên kỹ thuật khu công nghiệp',
    householdId: 'h-5',
    relationshipToHost: 'KHAC',
    status: 'TAM_TRU',
    temporaryFrom: '2026-01-01',
    temporaryUntil: '2026-12-31',
    note: 'Đăng ký tạm trú 1 năm (thuê phòng bên cạnh)',
    createdAt: '2026-01-02T10:00:00Z'
  },

  // Người chuyển đi từ hộ 6
  {
    id: 'r-17',
    code: 'NK-017',
    fullName: 'Đặng Đình Long',
    birthDate: '1965-07-08',
    gender: 'NAM',
    citizenId: '001065006678',
    phone: '0945998877',
    occupation: 'Nghỉ hưu',
    householdId: 'h-6',
    relationshipToHost: 'CHU_HO',
    status: 'DA_CHUYEN_DI',
    note: 'Chuyển hộ khẩu về KĐT Vinhomes Smart City',
    createdAt: '2025-01-05T09:00:00Z'
  }
];
*/

export const INITIAL_CHANGES: DemographicChange[] = [
  {
    id: 'c-1',
    code: 'BD-001',
    residentId: 'r-16',
    residentName: 'Trương Quốc Anh',
    residentCode: 'NK-016',
    type: 'TAM_TRU',
    date: '2026-01-02',
    toHouseholdId: 'h-5',
    toHouseholdName: 'Hộ Vũ Đức Thịnh (HG-005)',
    reason: 'Đến thuê trọ làm việc tại CCN An Khánh',
    approvedBy: 'Nguyễn Văn Hùng (Trưởng xóm)',
    status: 'DA_DUYET',
    notes: 'Đã nộp giấy tờ tùy thân và CCCD xác thực',
    createdAt: '2026-01-02T10:30:00Z'
  },
  {
    id: 'c-2',
    code: 'BD-002',
    residentId: 'r-3',
    residentName: 'Nguyễn Văn Nam',
    residentCode: 'NK-003',
    type: 'TAM_VANG',
    date: '2026-02-15',
    fromHouseholdId: 'h-1',
    fromHouseholdName: 'Hộ Nguyễn Văn Hùng (HG-001)',
    reason: 'Đi làm ăn xa, thuê trọ nội thành',
    approvedBy: 'Trần Thị Mai (Phó xóm)',
    status: 'DA_DUYET',
    notes: 'Khai báo tạm vắng định kỳ',
    createdAt: '2026-02-15T09:00:00Z'
  },
  {
    id: 'c-3',
    code: 'BD-003',
    residentId: 'r-17',
    residentName: 'Đặng Đình Long',
    residentCode: 'NK-017',
    type: 'CHUYEN_DI',
    date: '2026-03-01',
    fromHouseholdId: 'h-6',
    fromHouseholdName: 'Hộ Đặng Đình Long (HG-006)',
    reason: 'Chuyển nơi cư trú về khu đô thị mới',
    approvedBy: 'Nguyễn Văn Hùng (Trưởng xóm)',
    status: 'DA_DUYET',
    notes: 'Đã hoàn tất thủ tục bàn giao quỹ và hộ khẩu',
    createdAt: '2026-03-01T14:20:00Z'
  }
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'a-1',
    title: 'Họp xóm định kỳ đầu Quý & Triển khai làm rãnh thoát nước',
    content: 'Ban quản trị xóm 3 trân trọng kính mời toàn thể đại diện các hộ gia đình đến tham dự buổi họp xóm định kỳ vào lúc 19h30 tối Thứ Bảy ngày 25/10/2026 tại Nhà văn hóa thôn Thượng. Nội dung chính: Đánh giá an ninh trật tự, bình xét gia đình văn hóa và thống nhất phương án tu sửa rãnh nước ngõ 2.',
    category: 'HOP_XOM',
    priority: 'QUAN_TRONG',
    publishDate: '2026-10-18',
    author: 'Trưởng xóm Nguyễn Văn Hùng',
    isRead: false,
    targetArea: 'Tất cả'
  },
  {
    id: 'a-2',
    title: 'Chiến dịch Tổng vệ sinh môi trường đường làng ngõ xóm',
    content: 'Hưởng ứng phong trào Xóm xanh - sạch - đẹp, đề nghị mỗi hộ gia đình cử ít nhất 01 thành viên mang theo chổi, xẻng tham gia quét dọn tuyến đường trục và khơi thông cống rãnh vào 07h00 sáng Chủ Nhật ngày 26/10/2026.',
    category: 'VE_SINH',
    priority: 'BINH_THUONG',
    publishDate: '2026-10-17',
    author: 'Chi hội Phụ nữ Xóm 3',
    isRead: false,
    targetArea: 'Tất cả'
  },
  {
    id: 'a-3',
    title: 'Cảnh báo nâng cao cảnh giác phòng chống trộm cắp ban đêm',
    content: 'Thời gian gần đây xuất hiện đối tượng lạ mặt dò la khu vực ngõ Giếng Nước vào khung giờ 01h00 - 03h00 sáng. Đề nghị bà con chú ý khóa cổng cẩn thận, đưa xe máy vào trong nhà và bật đèn cổng ban đêm. Khi thấy biểu hiện khả nghi gọi ngay cho Trưởng xóm hoặc Công an xã.',
    category: 'AN_NINH',
    priority: 'KHAN_CAP',
    publishDate: '2026-10-15',
    author: 'Tổ An ninh nhân dân Xóm 3',
    isRead: true,
    targetArea: 'Khu Đông & Khu Tây'
  },
  {
    id: 'a-4',
    title: 'Lịch tiêm chủng mở rộng cho trẻ em dưới 5 tuổi tháng 10/2026',
    content: 'Trạm y tế xã An Bình thông báo lịch tiêm chủng mở rộng định kỳ cho các cháu vào ngày 22 và 23 tháng này. Các gia đình có con nhỏ mang theo sổ tiêm chủng và đến đúng hẹn.',
    category: 'TIEM_CHUNG',
    priority: 'BINH_THUONG',
    publishDate: '2026-10-12',
    author: 'Cộng tác viên Dân số & Y tế thôn',
    isRead: true,
    targetArea: 'Tất cả'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 't-1',
    code: 'TC-001',
    type: 'THU',
    category: 'Quỹ an ninh trật tự 2026',
    amount: 6000000,
    date: '2026-01-15',
    payerOrReceiver: 'Đại diện 60 hộ đợt 1',
    description: 'Thu quỹ an ninh và bảo vệ xóm năm 2026 (100.000đ/hộ)',
    recorder: 'Thủ quỹ Trần Thị Mai',
    receiptNo: 'PT-01/2026',
    createdAt: '2026-01-15T10:00:00Z'
  },
  {
    id: 't-2',
    code: 'TC-002',
    type: 'THU',
    category: 'Quỹ khuyến học & Tuyên dương học sinh giỏi',
    amount: 3500000,
    date: '2026-02-05',
    payerOrReceiver: 'Các nhà hảo tâm và hộ gia đình trong xóm',
    description: 'Quyên góp quỹ khuyến học đầu xuân Bính Ngọ',
    recorder: 'Thủ quỹ Trần Thị Mai',
    receiptNo: 'PT-02/2026',
    createdAt: '2026-02-05T15:30:00Z'
  },
  {
    id: 't-3',
    code: 'TC-003',
    type: 'CHI',
    category: 'Sửa chữa và thay thế bóng đèn đường LED',
    amount: 1450000,
    date: '2026-02-20',
    payerOrReceiver: 'Cửa hàng điện nước Thành Đạt',
    description: 'Mua 5 bóng đèn năng lượng mặt trời + dây cáp ngõ 1 & 2',
    recorder: 'Trưởng xóm Nguyễn Văn Hùng',
    receiptNo: 'PC-01/2026',
    createdAt: '2026-02-20T11:00:00Z'
  },
  {
    id: 't-4',
    code: 'TC-004',
    type: 'CHI',
    category: 'Thăm hỏi ốm đau và người cao tuổi',
    amount: 800000,
    date: '2026-03-08',
    payerOrReceiver: 'Ban đại diện xóm thăm cụ Mùi và bác Tuấn',
    description: 'Trích quỹ xóm thăm hỏi hội viên ốm nằm viện',
    recorder: 'Thủ quỹ Trần Thị Mai',
    receiptNo: 'PC-02/2026',
    createdAt: '2026-03-08T16:00:00Z'
  },
  {
    id: 't-5',
    code: 'TC-005',
    type: 'THU',
    category: 'Đóng góp làm bê tông hóa ngõ Giếng Nước',
    amount: 15000000,
    date: '2026-04-10',
    payerOrReceiver: '15 hộ dân trực tiếp hưởng lợi tuyến ngõ Giếng Nước',
    description: 'Mỗi hộ đóng góp 1.000.000đ tiền cát đá xi măng',
    recorder: 'Thủ quỹ Trần Thị Mai',
    receiptNo: 'PT-03/2026',
    createdAt: '2026-04-10T09:30:00Z'
  },
  {
    id: 't-6',
    code: 'TC-006',
    type: 'CHI',
    category: 'Thi công đổ bê tông ngõ Giếng Nước',
    amount: 13800000,
    date: '2026-04-18',
    payerOrReceiver: 'Tổ thợ xây bác Thái & Tiền vật liệu bê tông tươi',
    description: 'Thanh toán tiền xi măng cát đá và công thợ',
    recorder: 'Trưởng xóm Nguyễn Văn Hùng',
    receiptNo: 'PC-03/2026',
    createdAt: '2026-04-18T17:00:00Z'
  }
];

export const INITIAL_CITIZEN_ACCOUNTS: CitizenAccount[] = [];

/*
export const LEGACY_INITIAL_CITIZEN_ACCOUNTS: CitizenAccount[] = [
  {
    id: 'acc-1',
    username: 'hodan_hg001',
    password: '123456',
    householdId: 'h-1',
    householdCode: 'HG-001',
    hostName: 'Nguyễn Văn Hùng',
    phone: '0988123456',
    createdAt: '2025-01-15T08:00:00Z',
    createdBy: 'Trưởng xóm Nguyễn Văn Hùng',
    status: 'HOAT_DONG',
    note: 'Tài khoản hộ gia đình kiểu mẫu'
  },
  {
    id: 'acc-2',
    username: 'hodan_hg002',
    password: '123456',
    householdId: 'h-2',
    householdCode: 'HG-002',
    hostName: 'Trần Văn Mạnh',
    phone: '0912345678',
    createdAt: '2025-01-16T09:30:00Z',
    createdBy: 'Trưởng xóm Nguyễn Văn Hùng',
    status: 'HOAT_DONG',
    note: 'Cấp cho chủ hộ kinh doanh tạp hóa'
  },
  {
    id: 'acc-3',
    username: 'hodan_hg003',
    password: '123456',
    householdId: 'h-3',
    householdCode: 'HG-003',
    hostName: 'Phạm Thị Lan',
    phone: '0903456789',
    createdAt: '2025-01-18T14:15:00Z',
    createdBy: 'Trưởng xóm Nguyễn Văn Hùng',
    status: 'HOAT_DONG',
    note: 'Cấp cho đại diện gia đình'
  }
];
*/
