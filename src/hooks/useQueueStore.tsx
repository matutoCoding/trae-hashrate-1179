import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { QueueTicket, WindowInfo, QueueStats, TicketType } from '@/types/queue';
import { queueService } from '@/services/queueService';

interface QueueStore {
  windows: WindowInfo[];
  waitingTickets: QueueTicket[];
  processingTickets: QueueTicket[];
  highPriorityTickets: QueueTicket[];
  vipTickets: QueueTicket[];
  urgentTickets: QueueTicket[];
  appointmentTickets: QueueTicket[];
  normalTickets: QueueTicket[];
  stats: QueueStats | null;
  myTicket: QueueTicket | null;
  loading: boolean;
  refreshAll: () => Promise<void>;
  fetchWindows: () => Promise<void>;
  fetchWaitingTickets: () => Promise<void>;
  fetchProcessingTickets: () => Promise<void>;
  fetchHighPriorityTickets: () => Promise<void>;
  fetchVipTickets: () => Promise<void>;
  fetchUrgentTickets: () => Promise<void>;
  fetchAppointmentTickets: () => Promise<void>;
  fetchNormalTickets: () => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchMyTicket: () => Promise<void>;
  takeTicket: (businessType: string, type?: TicketType) => Promise<QueueTicket>;
  callNext: (windowId: string) => Promise<QueueTicket | null>;
  callTicketNow: (ticketId: string, windowId?: string) => Promise<QueueTicket | null>;
  insertToFront: (ticketId: string) => Promise<boolean>;
  resetQueue: () => Promise<void>;
}

const QueueContext = createContext<QueueStore | null>(null);

export const QueueProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [windows, setWindows] = useState<WindowInfo[]>([]);
  const [waitingTickets, setWaitingTickets] = useState<QueueTicket[]>([]);
  const [processingTickets, setProcessingTickets] = useState<QueueTicket[]>([]);
  const [highPriorityTickets, setHighPriorityTickets] = useState<QueueTicket[]>([]);
  const [vipTickets, setVipTickets] = useState<QueueTicket[]>([]);
  const [urgentTickets, setUrgentTickets] = useState<QueueTicket[]>([]);
  const [appointmentTickets, setAppointmentTickets] = useState<QueueTicket[]>([]);
  const [normalTickets, setNormalTickets] = useState<QueueTicket[]>([]);
  const [stats, setStats] = useState<QueueStats | null>(null);
  const [myTicket, setMyTicket] = useState<QueueTicket | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchWindows = useCallback(async () => {
    try {
      const data = await queueService.getWindows();
      setWindows(data);
    } catch (error) {
      console.error('[QueueStore] 获取窗口列表失败', error);
    }
  }, []);

  const fetchWaitingTickets = useCallback(async () => {
    try {
      const data = await queueService.getWaitingTickets();
      setWaitingTickets(data);
    } catch (error) {
      console.error('[QueueStore] 获取等待队列失败', error);
    }
  }, []);

  const fetchProcessingTickets = useCallback(async () => {
    try {
      const data = await queueService.getProcessingTickets();
      setProcessingTickets(data);
    } catch (error) {
      console.error('[QueueStore] 获取办理中号码失败', error);
    }
  }, []);

  const fetchHighPriorityTickets = useCallback(async () => {
    try {
      const data = await queueService.getHighPriorityTickets();
      setHighPriorityTickets(data);
    } catch (error) {
      console.error('[QueueStore] 获取高优先级队列失败', error);
    }
  }, []);

  const fetchVipTickets = useCallback(async () => {
    try {
      const data = await queueService.getVipTickets();
      setVipTickets(data);
    } catch (error) {
      console.error('[QueueStore] 获取VIP队列失败', error);
    }
  }, []);

  const fetchUrgentTickets = useCallback(async () => {
    try {
      const data = await queueService.getUrgentTickets();
      setUrgentTickets(data);
    } catch (error) {
      console.error('[QueueStore] 获取加急队列失败', error);
    }
  }, []);

  const fetchAppointmentTickets = useCallback(async () => {
    try {
      const data = await queueService.getAppointmentTickets();
      setAppointmentTickets(data);
    } catch (error) {
      console.error('[QueueStore] 获取预约队列失败', error);
    }
  }, []);

  const fetchNormalTickets = useCallback(async () => {
    try {
      const data = await queueService.getNormalTickets();
      setNormalTickets(data);
    } catch (error) {
      console.error('[QueueStore] 获取普通队列失败', error);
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

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchWindows(),
        fetchWaitingTickets(),
        fetchProcessingTickets(),
        fetchHighPriorityTickets(),
        fetchVipTickets(),
        fetchUrgentTickets(),
        fetchAppointmentTickets(),
        fetchNormalTickets(),
        fetchStats(),
        fetchMyTicket()
      ]);
    } finally {
      setLoading(false);
    }
  }, [
    fetchWindows,
    fetchWaitingTickets,
    fetchProcessingTickets,
    fetchHighPriorityTickets,
    fetchVipTickets,
    fetchUrgentTickets,
    fetchAppointmentTickets,
    fetchNormalTickets,
    fetchStats,
    fetchMyTicket
  ]);

  const takeTicket = useCallback(async (businessType: string, type: TicketType = 'normal') => {
    setLoading(true);
    try {
      const ticket = await queueService.takeTicket(businessType, type);
      setMyTicket(ticket);
      await Promise.all([
        fetchWaitingTickets(),
        fetchHighPriorityTickets(),
        fetchVipTickets(),
        fetchUrgentTickets(),
        fetchAppointmentTickets(),
        fetchNormalTickets(),
        fetchStats()
      ]);
      return ticket;
    } catch (error) {
      console.error('[QueueStore] 取号失败', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [
    fetchWaitingTickets,
    fetchHighPriorityTickets,
    fetchVipTickets,
    fetchUrgentTickets,
    fetchAppointmentTickets,
    fetchNormalTickets,
    fetchStats
  ]);

  const callNext = useCallback(async (windowId: string) => {
    setLoading(true);
    try {
      const ticket = await queueService.callNextTicket(windowId);
      await refreshAll();
      return ticket;
    } catch (error) {
      console.error('[QueueStore] 叫号失败', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [refreshAll]);

  const callTicketNow = useCallback(async (ticketId: string, windowId?: string) => {
    setLoading(true);
    try {
      const ticket = await queueService.callTicketNow(ticketId, windowId);
      await refreshAll();
      return ticket;
    } catch (error) {
      console.error('[QueueStore] 立即叫号失败', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [refreshAll]);

  const insertToFront = useCallback(async (ticketId: string) => {
    setLoading(true);
    try {
      const success = await queueService.insertToFront(ticketId);
      if (success) {
        await Promise.all([
          fetchWaitingTickets(),
          fetchHighPriorityTickets(),
          fetchVipTickets(),
          fetchUrgentTickets(),
          fetchAppointmentTickets(),
          fetchNormalTickets(),
          fetchStats()
        ]);
      }
      return success;
    } catch (error) {
      console.error('[QueueStore] 插队失败', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [
    fetchWaitingTickets,
    fetchHighPriorityTickets,
    fetchVipTickets,
    fetchUrgentTickets,
    fetchAppointmentTickets,
    fetchNormalTickets,
    fetchStats
  ]);

  const resetQueue = useCallback(async () => {
    setLoading(true);
    try {
      await queueService.resetQueue();
      await refreshAll();
    } catch (error) {
      console.error('[QueueStore] 重置队列失败', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [refreshAll]);

  return (
    <QueueContext.Provider
      value={{
        windows,
        waitingTickets,
        processingTickets,
        highPriorityTickets,
        vipTickets,
        urgentTickets,
        appointmentTickets,
        normalTickets,
        stats,
        myTicket,
        loading,
        refreshAll,
        fetchWindows,
        fetchWaitingTickets,
        fetchProcessingTickets,
        fetchHighPriorityTickets,
        fetchVipTickets,
        fetchUrgentTickets,
        fetchAppointmentTickets,
        fetchNormalTickets,
        fetchStats,
        fetchMyTicket,
        takeTicket,
        callNext,
        callTicketNow,
        insertToFront,
        resetQueue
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
