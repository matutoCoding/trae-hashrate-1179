import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { BusinessItem, ApprovalNode } from '@/types/approval';
import { approvalService } from '@/services/approvalService';

interface ApprovalStore {
  allBusiness: BusinessItem[];
  pendingBusiness: BusinessItem[];
  completedBusiness: BusinessItem[];
  loading: boolean;
  refreshAll: () => Promise<void>;
  fetchAllBusiness: () => Promise<void>;
  fetchPendingBusiness: () => Promise<void>;
  fetchCompletedBusiness: () => Promise<void>;
  getBusinessById: (id: string) => Promise<BusinessItem | undefined>;
  getBusinessByNode: (node: ApprovalNode) => Promise<BusinessItem[]>;
  approveBusiness: (id: string, comment?: string) => Promise<BusinessItem | null>;
  rejectBusiness: (id: string, comment: string) => Promise<BusinessItem | null>;
  returnBusiness: (id: string, comment: string) => Promise<BusinessItem | null>;
  resetApproval: () => Promise<void>;
}

const ApprovalContext = createContext<ApprovalStore | null>(null);

export const ApprovalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [allBusiness, setAllBusiness] = useState<BusinessItem[]>([]);
  const [pendingBusiness, setPendingBusiness] = useState<BusinessItem[]>([]);
  const [completedBusiness, setCompletedBusiness] = useState<BusinessItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAllBusiness = useCallback(async () => {
    try {
      const data = await approvalService.getAllBusiness();
      setAllBusiness(data);
    } catch (error) {
      console.error('[ApprovalStore] 获取全部业务失败', error);
    }
  }, []);

  const fetchPendingBusiness = useCallback(async () => {
    try {
      const data = await approvalService.getPendingBusiness();
      setPendingBusiness(data);
    } catch (error) {
      console.error('[ApprovalStore] 获取待办业务失败', error);
    }
  }, []);

  const fetchCompletedBusiness = useCallback(async () => {
    try {
      const data = await approvalService.getCompletedBusiness();
      setCompletedBusiness(data);
    } catch (error) {
      console.error('[ApprovalStore] 获取已完成业务失败', error);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchAllBusiness(),
        fetchPendingBusiness(),
        fetchCompletedBusiness()
      ]);
    } finally {
      setLoading(false);
    }
  }, [fetchAllBusiness, fetchPendingBusiness, fetchCompletedBusiness]);

  const getBusinessById = useCallback(async (id: string) => {
    return approvalService.getBusinessById(id);
  }, []);

  const getBusinessByNode = useCallback(async (node: ApprovalNode) => {
    return approvalService.getBusinessByNode(node);
  }, []);

  const approveBusiness = useCallback(async (id: string, comment?: string) => {
    setLoading(true);
    try {
      const result = await approvalService.approveBusiness(id, comment || '同意');
      if (result) {
        await refreshAll();
      }
      return result;
    } catch (error) {
      console.error('[ApprovalStore] 审批通过失败', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [refreshAll]);

  const rejectBusiness = useCallback(async (id: string, comment: string) => {
    setLoading(true);
    try {
      const result = await approvalService.rejectBusiness(id, comment);
      if (result) {
        await refreshAll();
      }
      return result;
    } catch (error) {
      console.error('[ApprovalStore] 审批驳回失败', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [refreshAll]);

  const returnBusiness = useCallback(async (id: string, comment: string) => {
    setLoading(true);
    try {
      const result = await approvalService.returnBusiness(id, comment);
      if (result) {
        await refreshAll();
      }
      return result;
    } catch (error) {
      console.error('[ApprovalStore] 退回补正失败', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [refreshAll]);

  const resetApproval = useCallback(async () => {
    setLoading(true);
    try {
      await approvalService.resetApproval();
      await refreshAll();
    } catch (error) {
      console.error('[ApprovalStore] 重置审批数据失败', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [refreshAll]);

  return (
    <ApprovalContext.Provider
      value={{
        allBusiness,
        pendingBusiness,
        completedBusiness,
        loading,
        refreshAll,
        fetchAllBusiness,
        fetchPendingBusiness,
        fetchCompletedBusiness,
        getBusinessById,
        getBusinessByNode,
        approveBusiness,
        rejectBusiness,
        returnBusiness,
        resetApproval
      }}
    >
      {children}
    </ApprovalContext.Provider>
  );
};

export const useApprovalStore = () => {
  const context = useContext(ApprovalContext);
  if (!context) {
    throw new Error('useApprovalStore must be used within ApprovalProvider');
  }
  return context;
};
