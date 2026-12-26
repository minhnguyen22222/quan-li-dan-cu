import type {
  Announcement,
  CitizenAccount,
  DemographicChange,
  Household,
  Resident,
  Transaction,
  VillageConfig
} from '../types.ts';

export interface SharedDataPayload {
  households: Household[];
  residents: Resident[];
  changes: DemographicChange[];
  transactions: Transaction[];
  announcements: Announcement[];
  villageConfig: VillageConfig;
  citizenAccounts: CitizenAccount[];
}

const API_URL = import.meta.env.VITE_DATA_API_URL || 'https://xom-so-leader.vercel.app';

export const isSharedDataPayload = (value: unknown): value is SharedDataPayload => {
  if (!value || typeof value !== 'object') return false;

  const data = value as Record<string, unknown>;
  return (
    Array.isArray(data.households) &&
    Array.isArray(data.residents) &&
    Array.isArray(data.changes) &&
    Array.isArray(data.transactions) &&
    Array.isArray(data.announcements) &&
    Array.isArray(data.citizenAccounts) &&
    !!data.villageConfig &&
    typeof data.villageConfig === 'object'
  );
};

export const fetchSharedData = async (): Promise<SharedDataPayload | null> => {
  const response = await fetch(`${API_URL}/api/data`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error(`Không tải được dữ liệu chung (${response.status}).`);
  }

  const value: unknown = await response.json();
  if (!isSharedDataPayload(value)) {
    throw new Error('Dữ liệu chung trả về không hợp lệ.');
  }

  return value;
};

export const saveSharedData = async (
  data: SharedDataPayload,
  leaderPin: string
): Promise<void> => {
  const response = await fetch(`${API_URL}/api/data`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ data, leaderPin })
  });

  if (!response.ok) {
    throw new Error(`Không lưu được dữ liệu chung (${response.status}).`);
  }
};
