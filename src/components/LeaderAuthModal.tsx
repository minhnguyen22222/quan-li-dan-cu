import React from 'react';
import { AuthModal } from './AuthModal.tsx';
import type { VillageConfig, CitizenAccount } from '../types.ts';

interface LeaderAuthModalProps {
  isOpen: boolean;
  villageConfig: VillageConfig;
  citizenAccounts?: CitizenAccount[];
  authMode?: 'leader' | 'citizen';
  onSuccess: (leaderPin: string) => void;
  onCitizenSuccess?: (account: CitizenAccount) => void;
  onClose: () => void;
}

export const LeaderAuthModal: React.FC<LeaderAuthModalProps> = ({
  isOpen,
  villageConfig,
  citizenAccounts = [],
  authMode = 'leader',
  onSuccess,
  onCitizenSuccess,
  onClose
}) => {
  return (
    <AuthModal
      isOpen={isOpen}
      villageConfig={villageConfig}
      citizenAccounts={citizenAccounts}
      authMode={authMode}
      onLeaderSuccess={onSuccess}
      onCitizenSuccess={onCitizenSuccess || (() => {})}
      onClose={onClose}
    />
  );
};
