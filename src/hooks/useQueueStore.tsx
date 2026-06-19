import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { QueueTicket, WindowInfo, QueueStats } from '@/types/queue';
import { queueService } from '@/services/queueService';

interface QueueStore {
  windows: WindowInfo[];
  waitingTickets: QueueTicket[];
  processingTickets: QueueTicket[];
  stats: QueueStats | null;
  myTicket: QueueTicket | null;
  loading: boolean;
  fetchWindows: () => Promise<void>;
  fetchWaitingTickets: () => Promise<void>;
  fetchProcessingTickets: () => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchMyTicket: () => Promise<void>;
  takeTicket: (businessType: string, type?: 'normal' | 'appointment' | 'urgent' | 'vip') => Promise<QueueTicket>;
  callNext: (windowId: string) => Promise<QueueTicket | null>;
}

const QueueContext = createContext<QueueStore | null>(null);

export const QueueProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [windows, setWindows] = useState<WindowInfo[]>([]);
  const [waitingTickets, setWaitingTickets] = useState<QueueTicket[]>([]);
  const [processingTickets, setProcessingTickets] = useState<QueueTicket[]>([]);
  const [stats, setStats] = useState<QueueStats | null>(null);
  const [myTicket, setMyTicket] = useState<QueueTicket | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchWindows = useCallback(async () => {
    setLoading(true);
    try {
      const data = await queueService.getWindows();
      setWindows(data);
    } catch (error) {
      console.error('[QueueStore] 获取窗口列表失败', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchWaitingTickets = useCallback(async () => {
    setLoading(true);
    try {
      const data = await queueService.getWaitingTickets();
      setWaitingTickets(data);
    } catch (error) {
      console.error('[QueueStore] 获取等待队列失败', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProcessingTickets = useCallback(async () => {
    setLoading(true);
    try {
      const data = await queueService.getProcessingTickets();
      setProcessingTickets(data);
    } catch (error) {
      console.error('[QueueStore] 获取办理中号码失败', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const data = await queueService.getQueueStats();
      setStats(data);
    } catch (error) {
      console.error('[QueueStore] 获取统计数据失败', error);
    }
  }, []);

  const fetchMyTicket = useCallback(async () => {
    try {
      const data = await queueService.getMyTicket();
      setMyTicket(data);
    } catch (error) {
      console.error('[QueueStore] 获取我的号码失败', error);
    }
  }, []);

  const takeTicket = useCallback(async (businessType: string, type: 'normal' | 'appointment' | 'urgent' | 'vip' = 'normal') => {
    try {
      const ticket = await queueService.takeTicket(businessType, type);
      setMyTicket(ticket);
      await fetchWaitingTickets();
      return ticket;
    } catch (error) {
      console.error('[QueueStore] 取号失败', error);
      throw error;
    }
  }, [fetchWaitingTickets]);

  const callNext = useCallback(async (windowId: string) => {
    try {
      const ticket = await queueService.callNextTicket(windowId);
      if (ticket) {
        await fetchWaitingTickets();
        await fetchProcessingTickets();
      }
      return ticket;
    } catch (error) {
      console.error('[QueueStore] 叫号失败', error);
      throw error;
    }
  }, [fetchWaitingTickets, fetchProcessingTickets]);

  return (
    <QueueContext.Provider
      value={{
        windows,
        waitingTickets,
        processingTickets,
        stats,
        myTicket,
        loading,
        fetchWindows,
        fetchWaitingTickets,
        fetchProcessingTickets,
        fetchStats,
        fetchMyTicket,
        takeTicket,
        callNext
      }}
    >
      {children}
    </QueueContext.Provider>
  );
};

export const useQueueStore = () => {
  const context = useContext(QueueContext);
  if (!context) {
    throw new Error('useQueueStore must be used within QueueProvider');
  }
  return context;
};
