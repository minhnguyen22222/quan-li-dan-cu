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
  hamlet: '',
  commune: '',
  district: '',
  province: '',
  leaderName: 'Nguyễn Triệu Minh',
  leaderPhone: LEADER_PHONE,
  leaderPin: LEADER_PIN,
  deputyLeader: '',
  secretary: '',
  notes: ''
};

export const INITIAL_HOUSEHOLDS: Household[] = [];
export const INITIAL_RESIDENTS: Resident[] = [];
export const INITIAL_CHANGES: DemographicChange[] = [];
export const INITIAL_ANNOUNCEMENTS: Announcement[] = [];
export const INITIAL_TRANSACTIONS: Transaction[] = [];
export const INITIAL_CITIZEN_ACCOUNTS: CitizenAccount[] = [];
