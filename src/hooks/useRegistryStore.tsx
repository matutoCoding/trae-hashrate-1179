import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { CertificateRecord, ReceiveForm } from '@/types/registry';
import { registryService } from '@/services/registryService';

interface RegistryStore {
  allCertificates: CertificateRecord[];
  readyCertificates: CertificateRecord[];
  pendingCertificates: CertificateRecord[];
  receivedCertificates: CertificateRecord[];
  loading: boolean;
  refreshAll: () => Promise<void>;
  fetchAllCertificates: () => Promise<void>;
  fetchReadyCertificates: () => Promise<void>;
  fetchPendingCertificates: () => Promise<void>;
  fetchReceivedCertificates: () => Promise<void>;
  getCertificateById: (id: string) => Promise<CertificateRecord | undefined>;
  searchCertificates: (keyword: string) => Promise<CertificateRecord[]>;
  receiveCertificate: (id: string, form: ReceiveForm) => Promise<CertificateRecord | null>;
  resetRegistry: () => Promise<void>;
}

const RegistryContext = createContext<RegistryStore | null>(null);

export const RegistryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [allCertificates, setAllCertificates] = useState<CertificateRecord[]>([]);
  const [readyCertificates, setReadyCertificates] = useState<CertificateRecord[]>([]);
  const [pendingCertificates, setPendingCertificates] = useState<CertificateRecord[]>([]);
  const [receivedCertificates, setReceivedCertificates] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAllCertificates = useCallback(async () => {
    try {
      const data = await registryService.getAllCertificates();
      setAllCertificates(data);
    } catch (error) {
      console.error('[RegistryStore] 获取全部证书失败', error);
    }
  }, []);

  const fetchReadyCertificates = useCallback(async () => {
    try {
      const data = await registryService.getReadyCertificates();
      setReadyCertificates(data);
    } catch (error) {
      console.error('[RegistryStore] 获取待领取证书失败', error);
    }
  }, []);

  const fetchPendingCertificates = useCallback(async () => {
    try {
      const data = await registryService.getPendingCertificates();
      setPendingCertificates(data);
    } catch (error) {
      console.error('[RegistryStore] 获取制作中证书失败', error);
    }
  }, []);

  const fetchReceivedCertificates = useCallback(async () => {
    try {
      const data = await registryService.getReceivedCertificates();
      setReceivedCertificates(data);
    } catch (error) {
      console.error('[RegistryStore] 获取已领取证书失败', error);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchAllCertificates(),
        fetchReadyCertificates(),
        fetchPendingCertificates(),
        fetchReceivedCertificates()
      ]);
    } finally {
      setLoading(false);
    }
  }, [
    fetchAllCertificates,
    fetchReadyCertificates,
    fetchPendingCertificates,
    fetchReceivedCertificates
  ]);

  const getCertificateById = useCallback(async (id: string) => {
    return registryService.getCertificateById(id);
  }, []);

  const searchCertificates = useCallback(async (keyword: string) => {
    return registryService.searchCertificates(keyword);
  }, []);

  const receiveCertificate = useCallback(async (id: string, form: ReceiveForm) => {
    setLoading(true);
    try {
      const result = await registryService.receiveCertificate(id, form);
      if (result) {
        await refreshAll();
      }
      return result;
    } catch (error) {
      console.error('[RegistryStore] 登记领取失败', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [refreshAll]);

  const resetRegistry = useCallback(async () => {
    setLoading(true);
    try {
      await registryService.resetRegistry();
      await refreshAll();
    } catch (error) {
      console.error('[RegistryStore] 重置证书数据失败', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [refreshAll]);

  return (
    <RegistryContext.Provider
      value={{
        allCertificates,
        readyCertificates,
        pendingCertificates,
        receivedCertificates,
        loading,
        refreshAll,
        fetchAllCertificates,
        fetchReadyCertificates,
        fetchPendingCertificates,
        fetchReceivedCertificates,
        getCertificateById,
        searchCertificates,
        receiveCertificate,
        resetRegistry
      }}
    >
      {children}
    </RegistryContext.Provider>
  );
};

export const useRegistryStore = () => {
  const context = useContext(RegistryContext);
  if (!context) {
    throw new Error('useRegistryStore must be used within RegistryProvider');
  }
  return context;
};
