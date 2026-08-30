import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { HealthResponse } from '../types/health';
import { FirmsStatusResponse } from '../types/fire';
import { healthApi } from '../api/health';
import { firesApi } from '../api/fires';

interface SystemStatusContextType {
  backendHealthy: boolean;
  healthData: HealthResponse | null;
  firmsStatus: FirmsStatusResponse | null;
  lastSync: Date | null;
  utcTime: string;
  isRefreshing: boolean;
  refreshSystemStatus: () => Promise<void>;
  triggerFirmsRefresh: () => Promise<void>;
}

const SystemStatusContext = createContext<SystemStatusContextType | undefined>(undefined);

export const SystemStatusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [backendHealthy, setBackendHealthy] = useState<boolean>(false);
  const [healthData, setHealthData] = useState<HealthResponse | null>(null);
  const [firmsStatus, setFirmsStatus] = useState<FirmsStatusResponse | null>(null);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [utcTime, setUtcTime] = useState<string>('');

  // Update UTC clock every second
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().split(' ')[4] + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const refreshSystemStatus = useCallback(async () => {
    try {
      const [hRes, fRes] = await Promise.allSettled([
        healthApi.getHealth(),
        firesApi.getFirmsStatus(),
      ]);

      if (hRes.status === 'fulfilled') {
        setHealthData(hRes.value);
        setBackendHealthy(hRes.value.status === 'healthy' || hRes.value.status === 'degraded');
      } else {
        setBackendHealthy(false);
      }

      if (fRes.status === 'fulfilled') {
        setFirmsStatus(fRes.value);
      }

      setLastSync(new Date());
    } catch (err) {
      console.warn('System status fetch failed', err);
      setBackendHealthy(false);
    }
  }, []);

  useEffect(() => {
    refreshSystemStatus();
    // Poll every 30 seconds
    const interval = setInterval(refreshSystemStatus, 30000);
    return () => clearInterval(interval);
  }, [refreshSystemStatus]);

  const triggerFirmsRefresh = async () => {
    setIsRefreshing(true);
    try {
      await firesApi.triggerRefresh();
      await refreshSystemStatus();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <SystemStatusContext.Provider
      value={{
        backendHealthy,
        healthData,
        firmsStatus,
        lastSync,
        utcTime,
        isRefreshing,
        refreshSystemStatus,
        triggerFirmsRefresh,
      }}
    >
      {children}
    </SystemStatusContext.Provider>
  );
};

export const useSystemStatus = () => {
  const context = useContext(SystemStatusContext);
  if (!context) {
    throw new Error('useSystemStatus must be used within a SystemStatusProvider');
  }
  return context;
};
