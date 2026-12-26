import React, { useState, useEffect, useMemo } from 'react';
import type { 
  Household, 
  Resident, 
  DemographicChange, 
  Announcement, 
  Transaction, 
  VillageConfig, 
  UserRole,
  CitizenAccount
} from './types.ts';
import { 
  INITIAL_HOUSEHOLDS, 
  INITIAL_RESIDENTS, 
  INITIAL_CHANGES, 
  INITIAL_ANNOUNCEMENTS, 
  INITIAL_TRANSACTIONS, 
  INITIAL_VILLAGE_CONFIG,
  VILLAGE_NAME,
  INITIAL_CITIZEN_ACCOUNTS
} from './data/initialData.ts';
import { calculateDemographicStats, calculateFinanceSummary } from './utils/logic.ts';
import { fetchSharedData, saveSharedData } from './utils/sharedData.ts';

// Components
import { Navbar } from './components/Navbar.tsx';
import { BottomNav, NavTab } from './components/BottomNav.tsx';
import { ConfirmDialog } from './components/ConfirmDialog.tsx';
import { HouseholdModal } from './components/HouseholdModal.tsx';
import { ResidentModal } from './components/ResidentModal.tsx';
import { DemographicChangeModal } from './components/DemographicChangeModal.tsx';
import { TransactionModal } from './components/TransactionModal.tsx';
import { AnnouncementModal } from './components/AnnouncementModal.tsx';
import { PrintReportView } from './components/PrintReportView.tsx';
import { LeaderAuthModal } from './components/LeaderAuthModal.tsx';
import { CitizenAccountModal } from './components/CitizenAccountModal.tsx';

// Screens
import { HomeScreen } from './screens/HomeScreen.tsx';
import { HouseholdsScreen } from './screens/HouseholdsScreen.tsx';
import { ResidentsScreen } from './screens/ResidentsScreen.tsx';
import { DemographicScreen } from './screens/DemographicScreen.tsx';
import { FinancesScreen } from './screens/FinancesScreen.tsx';
import { AnnouncementsScreen } from './screens/AnnouncementsScreen.tsx';
import { ReportsScreen } from './screens/ReportsScreen.tsx';
import { SettingsScreen } from './screens/SettingsScreen.tsx';

interface AppProps {
  mode?: 'public' | 'leader';
}

const EMPTY_DATA_MIGRATION_KEY = 'xomso_empty_data_migration_v1';
const DATA_STORAGE_KEYS = [
  'xomso_households',
  'xomso_residents',
  'xomso_changes',
  'xomso_transactions',
  'xomso_announcements',
  'xomso_config',
  'xomso_citizen_accounts',
  'xomso_current_citizen'
];

if (!localStorage.getItem(EMPTY_DATA_MIGRATION_KEY)) {
  DATA_STORAGE_KEYS.forEach(key => localStorage.removeItem(key));
  localStorage.setItem(EMPTY_DATA_MIGRATION_KEY, 'true');
}

export default function App({ mode = 'public' }: AppProps) {
  const isLeaderRoute = mode === 'leader';
  const roleStorageKey = isLeaderRoute ? 'xomso_leader_role' : 'xomso_citizen_role';

  // Navigation & Search State
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [userRole, setUserRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem(roleStorageKey);
    if (isLeaderRoute && saved === 'ADMIN') return 'ADMIN';
    if (!isLeaderRoute && saved === 'CITIZEN') return 'CITIZEN';
    return 'VIEWER';
  });
  const [currentCitizen, setCurrentCitizen] = useState<CitizenAccount | null>(() => {
    if (isLeaderRoute) return null;
    try {
      const saved = localStorage.getItem('xomso_current_citizen');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isLeaderAuthModalOpen, setIsLeaderAuthModalOpen] = useState(isLeaderRoute);
  const [leaderPin, setLeaderPin] = useState('');
  const [isSharedDataLoaded, setIsSharedDataLoaded] = useState(false);
  const [isCitizenAccountModalOpen, setIsCitizenAccountModalOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('xomso_dark_mode') === 'true';
  });

  // Subtle inline notification banner (avoids window.alert)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => {
      setToast(prev => (prev?.message === message ? null : prev));
    }, 3500);
  };

  // Core Data States (with LocalStorage persistence)
  const [households, setHouseholds] = useState<Household[]>(() => {
    try {
      const saved = localStorage.getItem('xomso_households');
      return saved ? JSON.parse(saved) : INITIAL_HOUSEHOLDS;
    } catch {
      return INITIAL_HOUSEHOLDS;
    }
  });

  const [residents, setResidents] = useState<Resident[]>(() => {
    try {
      const saved = localStorage.getItem('xomso_residents');
      return saved ? JSON.parse(saved) : INITIAL_RESIDENTS;
    } catch {
      return INITIAL_RESIDENTS;
    }
  });

  const [changes, setChanges] = useState<DemographicChange[]>(() => {
    try {
      const saved = localStorage.getItem('xomso_changes');
      return saved ? JSON.parse(saved) : INITIAL_CHANGES;
    } catch {
      return INITIAL_CHANGES;
    }
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem('xomso_transactions');
      return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    try {
      const saved = localStorage.getItem('xomso_announcements');
      return saved ? JSON.parse(saved) : INITIAL_ANNOUNCEMENTS;
    } catch {
      return INITIAL_ANNOUNCEMENTS;
    }
  });

  const [villageConfig, setVillageConfig] = useState<VillageConfig>(() => {
    try {
      const saved = localStorage.getItem('xomso_config');
      return saved
        ? { ...JSON.parse(saved), villageName: VILLAGE_NAME }
        : INITIAL_VILLAGE_CONFIG;
    } catch {
      return INITIAL_VILLAGE_CONFIG;
    }
  });

  const [citizenAccounts, setCitizenAccounts] = useState<CitizenAccount[]>(() => {
    try {
      const saved = localStorage.getItem('xomso_citizen_accounts');
      return saved ? JSON.parse(saved) : INITIAL_CITIZEN_ACCOUNTS;
    } catch {
      return INITIAL_CITIZEN_ACCOUNTS;
    }
  });

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('xomso_households', JSON.stringify(households));
  }, [households]);

  useEffect(() => {
    localStorage.setItem('xomso_residents', JSON.stringify(residents));
  }, [residents]);

  useEffect(() => {
    localStorage.setItem('xomso_changes', JSON.stringify(changes));
  }, [changes]);

  useEffect(() => {
    localStorage.setItem('xomso_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('xomso_announcements', JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem('xomso_config', JSON.stringify(villageConfig));
  }, [villageConfig]);

  useEffect(() => {
    localStorage.setItem('xomso_citizen_accounts', JSON.stringify(citizenAccounts));
  }, [citizenAccounts]);

  useEffect(() => {
    let cancelled = false;

    const loadSharedData = async () => {
      try {
        const data = await fetchSharedData();
        if (cancelled || !data) {
          if (!cancelled) setIsSharedDataLoaded(true);
          return;
        }

        setHouseholds(data.households);
        setResidents(data.residents);
        setChanges(data.changes);
        setTransactions(data.transactions);
        setAnnouncements(data.announcements);
        setVillageConfig(data.villageConfig);
        setCitizenAccounts(data.citizenAccounts);
        setIsSharedDataLoaded(true);
      } catch (error) {
        console.error('Không thể tải dữ liệu chung:', error);
        if (!cancelled) setIsSharedDataLoaded(true);
      }
    };

    void loadSharedData();
    const interval = isLeaderRoute ? null : window.setInterval(loadSharedData, 5000);

    return () => {
      cancelled = true;
      if (interval !== null) window.clearInterval(interval);
    };
  }, [isLeaderRoute]);

  useEffect(() => {
    if (!isLeaderRoute || !isSharedDataLoaded || !leaderPin) return;

    const timeout = window.setTimeout(() => {
      void saveSharedData({
        households,
        residents,
        changes,
        transactions,
        announcements,
        villageConfig,
        citizenAccounts
      }, leaderPin).catch(error => {
        console.error('Không thể lưu dữ liệu chung:', error);
        showToast('Không thể đồng bộ dữ liệu lên máy chủ.', 'error');
      });
    }, 500);

    return () => window.clearTimeout(timeout);
  }, [
    isLeaderRoute,
    isSharedDataLoaded,
    leaderPin,
    households,
    residents,
    changes,
    transactions,
    announcements,
    villageConfig,
    citizenAccounts
  ]);

  useEffect(() => {
    localStorage.setItem(roleStorageKey, userRole);
  }, [userRole]);

  useEffect(() => {
    if (isLeaderRoute) return;

    if (currentCitizen) {
      localStorage.setItem('xomso_current_citizen', JSON.stringify(currentCitizen));
    } else {
      localStorage.removeItem('xomso_current_citizen');
    }
  }, [currentCitizen]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('xomso_dark_mode', String(isDarkMode));
  }, [isDarkMode]);

  // Keep public and leader tabs synchronized when either tab edits data.
  useEffect(() => {
    const parseValue = (value: string | null) => {
      if (!value) return null;
      try {
        return JSON.parse(value);
      } catch {
        return null;
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.storageArea !== localStorage || event.key === null) return;

      const value = parseValue(event.newValue);
      switch (event.key) {
        case 'xomso_households':
          if (Array.isArray(value)) setHouseholds(value);
          break;
        case 'xomso_residents':
          if (Array.isArray(value)) setResidents(value);
          break;
        case 'xomso_changes':
          if (Array.isArray(value)) setChanges(value);
          break;
        case 'xomso_transactions':
          if (Array.isArray(value)) setTransactions(value);
          break;
        case 'xomso_announcements':
          if (Array.isArray(value)) setAnnouncements(value);
          break;
        case 'xomso_config':
          if (value && typeof value === 'object') setVillageConfig(value);
          break;
        case 'xomso_citizen_accounts':
          if (Array.isArray(value)) setCitizenAccounts(value);
          break;
        case 'xomso_current_citizen':
          if (!isLeaderRoute) setCurrentCitizen(value);
          break;
        case roleStorageKey:
          if (event.newValue === 'ADMIN' || event.newValue === 'CITIZEN' || event.newValue === 'VIEWER') {
            setUserRole(event.newValue);
          }
          break;
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Derived Statistics
  const stats = useMemo(() => {
    return calculateDemographicStats(residents, households, changes);
  }, [residents, households, changes]);

  const financeSummary = useMemo(() => {
    return calculateFinanceSummary(transactions);
  }, [transactions]);

  // Modals & Dialog State
  const [isHouseholdModalOpen, setIsHouseholdModalOpen] = useState(false);
  const [householdToEdit, setHouseholdToEdit] = useState<Household | null>(null);

  const [isResidentModalOpen, setIsResidentModalOpen] = useState(false);
  const [residentToEdit, setResidentToEdit] = useState<Resident | null>(null);
  const [preselectedHouseholdId, setPreselectedHouseholdId] = useState<string | undefined>(undefined);

  const [isChangeModalOpen, setIsChangeModalOpen] = useState(false);
  const [preselectedResidentId, setPreselectedResidentId] = useState<string | undefined>(undefined);

  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
  const [isPrintReportOpen, setIsPrintReportOpen] = useState(false);

  // Confirm Dialog State
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    isDestructive?: boolean;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  // Guard helper: strictly only ADMIN (Trưởng xóm) can modify data
  const requireAdmin = () => {
    if (userRole !== 'ADMIN') {
      if (isLeaderRoute) {
        setIsLeaderAuthModalOpen(true);
        showToast('Chỉ Trưởng xóm mới có quyền chỉnh sửa dữ liệu.', 'error');
      } else {
        showToast('Trang công khai chỉ được xem. Đăng nhập Trưởng xóm tại /leader.', 'error');
      }
      return false;
    }
    return true;
  };

  const handleRoleChange = (role: UserRole) => {
    if (role === 'ADMIN') {
      if (isLeaderRoute) setIsLeaderAuthModalOpen(true);
      return;
    }
    setUserRole(role);
    if (role === 'VIEWER') {
      setCurrentCitizen(null);
    }
  };

  // Action Handlers
  const handleSaveHousehold = (household: Household) => {
    if (!requireAdmin()) return;
    if (householdToEdit) {
      setHouseholds(prev => prev.map(h => h.id === household.id ? household : h));
    } else {
      setHouseholds(prev => [household, ...prev]);
    }
    setHouseholdToEdit(null);
  };

  const handleArchiveHousehold = (id: string, isArchived: boolean) => {
    if (!requireAdmin()) return;
    const h = households.find(item => item.id === id);
    setConfirmDialog({
      isOpen: true,
      title: isArchived ? 'Xác nhận lưu trữ hộ gia đình' : 'Khôi phục hộ gia đình',
      message: isArchived 
        ? `Bạn có chắc chắn muốn lưu trữ hộ "${h?.hostName}" (${h?.code})? Hộ này sẽ được ẩn khỏi danh sách cư trú hiện tại.`
        : `Bạn có muốn khôi phục hộ "${h?.hostName}" (${h?.code}) trở lại danh sách cư trú hoạt động?`,
      confirmLabel: isArchived ? 'Lưu trữ' : 'Khôi phục',
      isDestructive: false,
      onConfirm: () => {
        setHouseholds(prev => prev.map(item => item.id === id ? { ...item, isArchived } : item));
        setConfirmDialog(c => ({ ...c, isOpen: false }));
      }
    });
  };

  const handleDeleteHousehold = (id: string) => {
    if (!requireAdmin()) return;
    const h = households.find(item => item.id === id);
    const members = residents.filter(r => r.householdId === id);

    setConfirmDialog({
      isOpen: true,
      title: 'Xóa vĩnh viễn hộ gia đình',
      message: members.length > 0 
        ? `Hộ "${h?.hostName}" hiện đang có ${members.length} nhân khẩu. Bạn có chắc chắn muốn xóa hộ và tất cả các nhân khẩu liên quan? Thao tác này không thể hoàn tác!`
        : `Bạn có chắc chắn muốn xóa vĩnh viễn hộ "${h?.hostName}" (${h?.code})?`,
      confirmLabel: 'Xóa vĩnh viễn',
      isDestructive: true,
      onConfirm: () => {
        setHouseholds(prev => prev.filter(item => item.id !== id));
        setResidents(prev => prev.filter(r => r.householdId !== id));
        setConfirmDialog(c => ({ ...c, isOpen: false }));
      }
    });
  };

  const handleSaveResident = (resident: Resident) => {
    if (!requireAdmin()) return;
    if (residentToEdit) {
      setResidents(prev => prev.map(r => r.id === resident.id ? resident : r));
    } else {
      setResidents(prev => [resident, ...prev]);
    }
    setResidentToEdit(null);
  };

  const handleDeleteResident = (id: string) => {
    if (!requireAdmin()) return;
    const r = residents.find(item => item.id === id);
    setConfirmDialog({
      isOpen: true,
      title: 'Xác nhận xóa hồ sơ nhân khẩu',
      message: `Bạn có chắc chắn muốn xóa hồ sơ nhân khẩu "${r?.fullName}" (${r?.code})?`,
      confirmLabel: 'Xóa hồ sơ',
      isDestructive: true,
      onConfirm: () => {
        setResidents(prev => prev.filter(item => item.id !== id));
        setConfirmDialog(c => ({ ...c, isOpen: false }));
      }
    });
  };

  const handleSaveDemographicChange = (change: DemographicChange) => {
    if (!requireAdmin()) return;
    setChanges(prev => [change, ...prev]);

    // Automatically update resident's status and household
    setResidents(prev => prev.map(res => {
      if (res.id !== change.residentId) return res;

      let newStatus = res.status;
      let newHouseholdId = res.householdId;

      if (change.type === 'CHUYEN_DEN') newStatus = 'THUONG_TRU';
      else if (change.type === 'CHUYEN_DI') newStatus = 'DA_CHUYEN_DI';
      else if (change.type === 'TAM_TRU') newStatus = 'TAM_TRU';
      else if (change.type === 'TAM_VANG') newStatus = 'TAM_VANG';
      else if (change.type === 'DOI_HO' && change.toHouseholdId) {
        newHouseholdId = change.toHouseholdId;
      }

      return {
        ...res,
        status: newStatus,
        householdId: newHouseholdId
      };
    }));
  };

  const handleDeleteChange = (id: string) => {
    if (!requireAdmin()) return;
    setConfirmDialog({
      isOpen: true,
      title: 'Xóa bản ghi biến động cư trú',
      message: 'Bạn có chắc chắn muốn xóa bản ghi biến động này khỏi sổ sách theo dõi?',
      confirmLabel: 'Xóa bản ghi',
      isDestructive: true,
      onConfirm: () => {
        setChanges(prev => prev.filter(c => c.id !== id));
        setConfirmDialog(c => ({ ...c, isOpen: false }));
      }
    });
  };

  const handleSaveTransaction = (tx: Transaction) => {
    if (!requireAdmin()) return;
    setTransactions(prev => [tx, ...prev]);
  };

  const handleDeleteTransaction = (id: string) => {
    if (!requireAdmin()) return;
    setConfirmDialog({
      isOpen: true,
      title: 'Xóa phiếu thu / chi',
      message: 'Bạn có chắc chắn muốn xóa phiếu giao dịch thu chi này? Thao tác này sẽ thay đổi số dư quỹ xóm.',
      confirmLabel: 'Xóa phiếu',
      isDestructive: true,
      onConfirm: () => {
        setTransactions(prev => prev.filter(t => t.id !== id));
        setConfirmDialog(c => ({ ...c, isOpen: false }));
      }
    });
  };

  const handleSaveAnnouncement = (ann: Announcement) => {
    if (!requireAdmin()) return;
    setAnnouncements(prev => [ann, ...prev]);
  };

  const handleMarkAnnouncementRead = (id: string) => {
    setAnnouncements(prev => prev.map(a => a.id === id ? { ...a, isRead: true } : a));
  };

  const handleDeleteAnnouncement = (id: string) => {
    if (!requireAdmin()) return;
    setAnnouncements(prev => prev.filter(a => a.id !== id));
  };

  // Citizen Account Handlers (Strictly ADMIN only)
  const handleSaveCitizenAccount = (account: CitizenAccount) => {
    if (!requireAdmin()) return;
    setCitizenAccounts(prev => [account, ...prev]);
    showToast(`Đã cấp tài khoản "${account.username}" cho hộ ${account.householdCode} (${account.hostName}).`);
  };

  const handleToggleCitizenAccountStatus = (id: string) => {
    if (!requireAdmin()) return;
    setCitizenAccounts(prev => prev.map(acc => {
      if (acc.id !== id) return acc;
      return { ...acc, status: acc.status === 'HOAT_DONG' ? 'KHOA' : 'HOAT_DONG' };
    }));
  };

  const handleDeleteCitizenAccount = (id: string) => {
    if (!requireAdmin()) return;
    const acc = citizenAccounts.find(a => a.id === id);
    setConfirmDialog({
      isOpen: true,
      title: 'Xóa tài khoản hộ dân',
      message: `Bạn có chắc chắn muốn xóa tài khoản "${acc?.username}" của hộ ${acc?.hostName} (${acc?.householdCode})? Hộ dân sẽ không thể đăng nhập bằng tài khoản này nữa.`,
      confirmLabel: 'Xóa tài khoản',
      isDestructive: true,
      onConfirm: () => {
        setCitizenAccounts(prev => prev.filter(a => a.id !== id));
        setConfirmDialog(c => ({ ...c, isOpen: false }));
        showToast('Đã xóa tài khoản hộ dân.');
      }
    });
  };

  const handleUpdateVillageConfig = (config: VillageConfig) => {
    if (!requireAdmin()) return;
    setVillageConfig(config);
  };

  // Quick Action dispatcher
  const handleQuickAction = (action: 'household' | 'resident' | 'change' | 'transaction' | 'announcement' | 'auth') => {
    if (action === 'auth') {
      setIsLeaderAuthModalOpen(true);
      return;
    }

    // Strict role check: Only Trưởng xóm (ADMIN) can add/edit/delete
    if (!requireAdmin()) {
      return;
    }

    if (action === 'household') {
      setHouseholdToEdit(null);
      setIsHouseholdModalOpen(true);
    } else if (action === 'resident') {
      setResidentToEdit(null);
      setPreselectedHouseholdId(undefined);
      setIsResidentModalOpen(true);
    } else if (action === 'change') {
      setPreselectedResidentId(undefined);
      setIsChangeModalOpen(true);
    } else if (action === 'transaction') {
      setIsTransactionModalOpen(true);
    } else if (action === 'announcement') {
      setIsAnnouncementModalOpen(true);
    }
  };

  // Export full backup JSON
  const handleExportBackupJson = () => {
    const backup = {
      version: '1.1.0',
      exportedAt: new Date().toISOString(),
      villageConfig,
      households,
      residents,
      changes,
      transactions,
      announcements,
      citizenAccounts
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `XomSo_Backup_${villageConfig.villageName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Import full backup JSON (ADMIN only)
  const handleImportBackupJson = (file: File) => {
    if (!requireAdmin()) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.households && data.residents) {
          setHouseholds(data.households);
          setResidents(data.residents);
          if (data.changes) setChanges(data.changes);
          if (data.transactions) setTransactions(data.transactions);
          if (data.announcements) setAnnouncements(data.announcements);
          if (data.villageConfig) setVillageConfig(data.villageConfig);
          if (data.citizenAccounts) setCitizenAccounts(data.citizenAccounts);
          showToast('Khôi phục dữ liệu từ tệp sao lưu thành công!');
        } else {
          showToast('Tệp sao lưu không đúng định dạng!', 'error');
        }
      } catch {
        showToast('Lỗi khi đọc tệp sao lưu: Tệp JSON không hợp lệ.', 'error');
      }
    };
    reader.readAsText(file);
  };

  // Clear all application data (ADMIN only)
  const handleResetData = () => {
    if (!requireAdmin()) return;
    setConfirmDialog({
      isOpen: true,
      title: 'Xóa toàn bộ dữ liệu',
      message: 'Thao tác này sẽ xóa toàn bộ hộ dân, nhân khẩu, biến động, thông báo, giao dịch và tài khoản hộ dân. Bạn có muốn tiếp tục?',
      confirmLabel: 'Xóa toàn bộ',
      isDestructive: true,
      onConfirm: () => {
        setHouseholds(INITIAL_HOUSEHOLDS);
        setResidents(INITIAL_RESIDENTS);
        setChanges(INITIAL_CHANGES);
        setTransactions(INITIAL_TRANSACTIONS);
        setAnnouncements(INITIAL_ANNOUNCEMENTS);
        setCitizenAccounts(INITIAL_CITIZEN_ACCOUNTS);
        setConfirmDialog(c => ({ ...c, isOpen: false }));
        showToast('Đã xóa toàn bộ dữ liệu.');
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors flex flex-col font-sans">
      {/* Top App Bar */}
      <Navbar
        villageConfig={villageConfig}
        userRole={userRole}
        currentCitizen={currentCitizen}
        isLeaderRoute={isLeaderRoute}
        onRoleChange={handleRoleChange}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        onQuickAction={handleQuickAction}
        onPrintReport={() => setIsPrintReportOpen(true)}
        onResetData={handleResetData}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (q.trim() && activeTab !== 'households' && activeTab !== 'residents') {
            setActiveTab('residents');
          }
        }}
      />

      {/* Non-blocking Toast Banner */}
      {toast && (
        <div
          role="status"
          className={`fixed top-20 right-4 z-50 px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg border animate-in fade-in slide-in-from-top-2 ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white border-rose-500'
              : 'bg-emerald-600 text-white border-emerald-500'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'home' && (
          <HomeScreen
            stats={stats}
            financeSummary={financeSummary}
            households={households}
            residents={residents}
            changes={changes}
            announcements={announcements}
            villageConfig={villageConfig}
            userRole={userRole}
            currentCitizen={currentCitizen}
            onNavigateTab={setActiveTab}
            onQuickAction={handleQuickAction}
            onMarkAnnouncementRead={handleMarkAnnouncementRead}
          />
        )}

        {activeTab === 'households' && (
          <HouseholdsScreen
            households={households}
            residents={residents}
            userRole={userRole}
            visibleHouseholdId={
              userRole === 'ADMIN'
                ? undefined
                : userRole === 'CITIZEN'
                  ? currentCitizen?.householdId ?? null
                  : null
            }
            onAddHousehold={() => {
              if (!requireAdmin()) return;
              setHouseholdToEdit(null);
              setIsHouseholdModalOpen(true);
            }}
            onEditHousehold={(h) => {
              if (!requireAdmin()) return;
              setHouseholdToEdit(h);
              setIsHouseholdModalOpen(true);
            }}
            onArchiveHousehold={handleArchiveHousehold}
            onDeleteHousehold={handleDeleteHousehold}
            onAddResidentForHousehold={(hId) => {
              if (!requireAdmin()) return;
              setResidentToEdit(null);
              setPreselectedHouseholdId(hId);
              setIsResidentModalOpen(true);
            }}
          />
        )}

        {activeTab === 'residents' && (
          <ResidentsScreen
            residents={residents}
            households={households}
            userRole={userRole}
            visibleHouseholdId={
              userRole === 'ADMIN'
                ? undefined
                : userRole === 'CITIZEN'
                  ? currentCitizen?.householdId ?? null
                  : null
            }
            onAddResident={() => {
              if (!requireAdmin()) return;
              setResidentToEdit(null);
              setPreselectedHouseholdId(undefined);
              setIsResidentModalOpen(true);
            }}
            onEditResident={(r) => {
              if (!requireAdmin()) return;
              setResidentToEdit(r);
              setIsResidentModalOpen(true);
            }}
            onDeleteResident={handleDeleteResident}
            onRecordMovement={(resId) => {
              if (!requireAdmin()) return;
              setPreselectedResidentId(resId);
              setIsChangeModalOpen(true);
            }}
          />
        )}

        {activeTab === 'movements' && (
          <DemographicScreen
            changes={changes}
            userRole={userRole}
            onAddChange={() => {
              if (!requireAdmin()) return;
              setPreselectedResidentId(undefined);
              setIsChangeModalOpen(true);
            }}
            onDeleteChange={handleDeleteChange}
          />
        )}

        {activeTab === 'finances' && (
          <FinancesScreen
            transactions={transactions}
            financeSummary={financeSummary}
            userRole={userRole}
            onAddTransaction={() => {
              if (!requireAdmin()) return;
              setIsTransactionModalOpen(true);
            }}
            onDeleteTransaction={handleDeleteTransaction}
            onPrintReport={() => setIsPrintReportOpen(true)}
          />
        )}

        {activeTab === 'announcements' && (
          <AnnouncementsScreen
            announcements={announcements}
            userRole={userRole}
            onAddAnnouncement={() => {
              if (!requireAdmin()) return;
              setIsAnnouncementModalOpen(true);
            }}
            onMarkRead={handleMarkAnnouncementRead}
            onDeleteAnnouncement={handleDeleteAnnouncement}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsScreen
            stats={stats}
            financeSummary={financeSummary}
            households={households}
            residents={residents}
            changes={changes}
            transactions={transactions}
            villageConfig={villageConfig}
            onOpenPrintReport={() => setIsPrintReportOpen(true)}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsScreen
            villageConfig={villageConfig}
            userRole={userRole}
            currentCitizen={currentCitizen}
            isLeaderRoute={isLeaderRoute}
            citizenAccounts={citizenAccounts}
            isDarkMode={isDarkMode}
            onUpdateVillageConfig={handleUpdateVillageConfig}
            onRoleChange={handleRoleChange}
            onOpenAuthModal={() => setIsLeaderAuthModalOpen(true)}
            onOpenCitizenAccountModal={() => {
              if (!requireAdmin()) return;
              setIsCitizenAccountModalOpen(true);
            }}
            onToggleCitizenAccountStatus={handleToggleCitizenAccountStatus}
            onDeleteCitizenAccount={handleDeleteCitizenAccount}
            onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
            onExportBackupJson={handleExportBackupJson}
            onImportBackupJson={handleImportBackupJson}
            onResetData={handleResetData}
          />
        )}
      </main>

      {/* Material 3 Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        unreadAnnouncementsCount={announcements.filter(a => !a.isRead).length}
        userRole={userRole}
        isLeaderRoute={isLeaderRoute}
      />

      {/* Interactive Modals */}
      <HouseholdModal
        isOpen={isHouseholdModalOpen}
        householdToEdit={householdToEdit}
        existingHouseholds={households}
        onSave={handleSaveHousehold}
        onClose={() => {
          setIsHouseholdModalOpen(false);
          setHouseholdToEdit(null);
        }}
      />

      <ResidentModal
        isOpen={isResidentModalOpen}
        residentToEdit={residentToEdit}
        existingResidents={residents}
        households={households}
        preselectedHouseholdId={preselectedHouseholdId}
        onSave={handleSaveResident}
        onClose={() => {
          setIsResidentModalOpen(false);
          setResidentToEdit(null);
          setPreselectedHouseholdId(undefined);
        }}
      />

      <DemographicChangeModal
        isOpen={isChangeModalOpen}
        existingChanges={changes}
        residents={residents}
        households={households}
        preselectedResidentId={preselectedResidentId}
        onSave={handleSaveDemographicChange}
        onClose={() => {
          setIsChangeModalOpen(false);
          setPreselectedResidentId(undefined);
        }}
      />

      <TransactionModal
        isOpen={isTransactionModalOpen}
        existingTransactions={transactions}
        onSave={handleSaveTransaction}
        onClose={() => setIsTransactionModalOpen(false)}
      />

      <AnnouncementModal
        isOpen={isAnnouncementModalOpen}
        onSave={handleSaveAnnouncement}
        onClose={() => setIsAnnouncementModalOpen(false)}
      />

      <PrintReportView
        isOpen={isPrintReportOpen}
        onClose={() => setIsPrintReportOpen(false)}
        villageConfig={villageConfig}
        households={households}
        residents={residents}
        changes={changes}
        transactions={transactions}
        stats={stats}
        financeSummary={financeSummary}
      />

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        isDestructive={confirmDialog.isDestructive}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog(c => ({ ...c, isOpen: false }))}
      />

      <LeaderAuthModal
        isOpen={isLeaderAuthModalOpen}
        villageConfig={villageConfig}
        citizenAccounts={citizenAccounts}
        authMode={isLeaderRoute ? 'leader' : 'citizen'}
        onSuccess={(pin) => {
          setLeaderPin(pin);
          setCurrentCitizen(null);
          setUserRole('ADMIN');
          showToast(`Đăng nhập thành công với quyền Trưởng xóm ${villageConfig.leaderName}.`);
        }}
        onCitizenSuccess={(account) => {
          setCurrentCitizen(account);
          setUserRole('CITIZEN');
          showToast(`Xin chào hộ ${account.hostName} (${account.householdCode}) – Chế độ Chỉ xem.`);
        }}
        onClose={() => setIsLeaderAuthModalOpen(false)}
      />

      <CitizenAccountModal
        isOpen={isCitizenAccountModalOpen}
        households={households}
        existingAccounts={citizenAccounts}
        leaderName={villageConfig.leaderName}
        onSave={handleSaveCitizenAccount}
        onClose={() => setIsCitizenAccountModalOpen(false)}
      />
    </div>
  );
}
