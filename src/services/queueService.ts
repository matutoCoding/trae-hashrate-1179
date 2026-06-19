import { QueueTicket, WindowInfo, QueueStats, TicketType, PriorityLevel } from '@/types/queue';
import { mockTickets, mockWindows, mockQueueStats, myTicket as mockMyTicket } from '@/data/queueMock';
import { storage, nowString } from '@/utils/storage';

const STORAGE_KEYS = {
  TICKETS: 'queue_tickets',
  WINDOWS: 'queue_windows',
  MY_TICKET_ID: 'my_ticket_id'
};

let tickets: QueueTicket[] = [];
let windows: WindowInfo[] = [];
let myTicketId: string | null = null;

const initData = () => {
  const storedTickets = storage.get<QueueTicket[] | null>(STORAGE_KEYS.TICKETS, null);
  const storedWindows = storage.get<WindowInfo[] | null>(STORAGE_KEYS.WINDOWS, null);
  const storedMyTicketId = storage.get<string | null>(STORAGE_KEYS.MY_TICKET_ID, null);

  tickets = storedTickets || JSON.parse(JSON.stringify(mockTickets));
  windows = storedWindows || JSON.parse(JSON.stringify(mockWindows));
  myTicketId = storedMyTicketId;

  if (!storedTickets) saveTickets();
  if (!storedWindows) saveWindows();
};

const saveTickets = () => storage.set(STORAGE_KEYS.TICKETS, tickets);
const saveWindows = () => storage.set(STORAGE_KEYS.WINDOWS, windows);
const saveMyTicketId = () => storage.set(STORAGE_KEYS.MY_TICKET_ID, myTicketId);

const sortByPriority = (list: QueueTicket[]): QueueTicket[] => {
  const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
  return [...list].sort((a, b) => {
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
};

const getWaitingSorted = (): QueueTicket[] => {
  const waiting = tickets.filter(t => t.status === 'waiting');
  return sortByPriority(waiting);
};

const computeStats = (): QueueStats => {
  const waiting = tickets.filter(t => t.status === 'waiting');
  const called = tickets.filter(t => t.status === 'calling' || t.status === 'processing');
  const completed = tickets.filter(t => t.status === 'completed');
  const vipCount = waiting.filter(t => t.type === 'vip').length;
  const urgentCount = waiting.filter(t => t.type === 'urgent').length;
  const appointmentCount = waiting.filter(t => t.type === 'appointment').length;
  const normalCount = waiting.filter(t => t.type === 'normal').length;
  const avgWait = waiting.length > 0
    ? Math.round(waiting.reduce((sum, t) => sum + t.estimatedWaitTime, 0) / waiting.length)
    : 0;

  return {
    totalWaiting: waiting.length,
    totalCalled: called.length,
    totalCompleted: completed.length + 25,
    averageWaitTime: avgWait,
    urgentCount,
    vipCount,
    appointmentCount,
    normalCount
  };
};

initData();

export const queueService = {
  getWindows(): Promise<WindowInfo[]> {
    console.log('[QueueService] 获取窗口列表');
    return Promise.resolve([...windows]);
  },

  getWaitingTickets(): Promise<QueueTicket[]> {
    console.log('[QueueService] 获取等待队列');
    return Promise.resolve(getWaitingSorted());
  },

  getProcessingTickets(): Promise<QueueTicket[]> {
    console.log('[QueueService] 获取办理中号码');
    const processing = tickets.filter(t => t.status === 'processing' || t.status === 'calling');
    return Promise.resolve([...processing]);
  },

  getHighPriorityTickets(): Promise<QueueTicket[]> {
    console.log('[QueueService] 获取高优先级队列');
    const highPriority = tickets.filter(
      t => t.status === 'waiting' && (t.type === 'vip' || t.type === 'urgent')
    );
    return Promise.resolve(sortByPriority(highPriority));
  },

  getVipTickets(): Promise<QueueTicket[]> {
    console.log('[QueueService] 获取VIP队列');
    const vip = tickets.filter(t => t.status === 'waiting' && t.type === 'vip');
    return Promise.resolve(sortByPriority(vip));
  },

  getUrgentTickets(): Promise<QueueTicket[]> {
    console.log('[QueueService] 获取加急队列');
    const urgent = tickets.filter(t => t.status === 'waiting' && t.type === 'urgent');
    return Promise.resolve(sortByPriority(urgent));
  },

  getAppointmentTickets(): Promise<QueueTicket[]> {
    console.log('[QueueService] 获取预约队列');
    const appointments = tickets.filter(t => t.status === 'waiting' && t.type === 'appointment');
    return Promise.resolve(sortByPriority(appointments));
  },

  getNormalTickets(): Promise<QueueTicket[]> {
    console.log('[QueueService] 获取普通队列');
    const normal = tickets.filter(t => t.status === 'waiting' && t.type === 'normal');
    return Promise.resolve(sortByPriority(normal));
  },

  getQueueStats(): Promise<QueueStats> {
    console.log('[QueueService] 获取队列统计');
    return Promise.resolve(computeStats());
  },

  getMyTicket(): Promise<QueueTicket | null> {
    console.log('[QueueService] 获取我的号码');
    if (!myTicketId) return Promise.resolve(null);
    const ticket = tickets.find(t => t.id === myTicketId);
    return Promise.resolve(ticket || null);
  },

  takeTicket(businessType: string, type: TicketType = 'normal'): Promise<QueueTicket> {
    console.log('[QueueService] 取号', { businessType, type });
    const prefix = type === 'vip' ? 'V' : type === 'urgent' ? 'U' : type === 'appointment' ? 'B' : 'A';
    const priority: PriorityLevel = type === 'vip' || type === 'urgent' ? 'high' : type === 'appointment' ? 'medium' : 'low';

    const existingWaiting = tickets.filter(t => t.status === 'waiting').length;
    const baseWait = type === 'vip' ? 3 : type === 'urgent' ? 5 : type === 'appointment' ? 15 : 40;
    const estimatedWait = baseWait + Math.floor(existingWaiting * 0.5);

    const newTicket: QueueTicket = {
      id: `t_${Date.now()}`,
      number: `${prefix}${String(Math.floor(Math.random() * 900) + 100)}`,
      type,
      priority,
      businessType,
      applicantName: '当前用户',
      status: 'waiting',
      estimatedWaitTime: estimatedWait,
      createdAt: nowString(),
      remark: type === 'vip' ? 'VIP客户' : type === 'urgent' ? '加急件' : type === 'appointment' ? '预约件' : ''
    };

    tickets.push(newTicket);
    myTicketId = newTicket.id;
    saveTickets();
    saveMyTicketId();
    return Promise.resolve({ ...newTicket });
  },

  callNextTicket(windowId: string): Promise<QueueTicket | null> {
    console.log('[QueueService] 叫号', { windowId });
    const waiting = getWaitingSorted();
    if (waiting.length === 0) return Promise.resolve(null);

    const nextTicket = tickets.find(t => t.id === waiting[0].id)!;
    const oldProcessing = tickets.find(t => t.windowId === windowId && (t.status === 'processing' || t.status === 'calling'));
    if (oldProcessing) {
      oldProcessing.status = 'completed';
      oldProcessing.windowId = undefined;
    }

    nextTicket.status = 'processing';
    nextTicket.windowId = windowId;
    nextTicket.calledAt = nowString();

    const window = windows.find(w => w.id === windowId);
    if (window) {
      window.status = 'busy';
      window.currentTicket = nextTicket.number;
      window.businessType = nextTicket.businessType;
    }

    saveTickets();
    saveWindows();
    return Promise.resolve({ ...nextTicket });
  },

  callTicketNow(ticketId: string, windowId?: string): Promise<QueueTicket | null> {
    console.log('[QueueService] 立即叫号', { ticketId, windowId });
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket || ticket.status !== 'waiting') return Promise.resolve(null);

    let targetWindowId = windowId;
    if (!targetWindowId) {
      const idleWindow = windows.find(w => w.status === 'idle');
      if (idleWindow) {
        targetWindowId = idleWindow.id;
      } else {
        targetWindowId = windows[0]?.id || 'w1';
      }
    }

    const oldProcessing = tickets.find(t => t.windowId === targetWindowId && (t.status === 'processing' || t.status === 'calling'));
    if (oldProcessing) {
      oldProcessing.status = 'completed';
      oldProcessing.windowId = undefined;
    }

    ticket.status = 'processing';
    ticket.windowId = targetWindowId;
    ticket.calledAt = nowString();

    const window = windows.find(w => w.id === targetWindowId);
    if (window) {
      window.status = 'busy';
      window.currentTicket = ticket.number;
      window.businessType = ticket.businessType;
    }

    saveTickets();
    saveWindows();
    return Promise.resolve({ ...ticket });
  },

  insertToFront(ticketId: string): Promise<boolean> {
    console.log('[QueueService] 插入队首', { ticketId });
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket || ticket.status !== 'waiting') return Promise.resolve(false);

    const vipList = tickets.filter(t => t.status === 'waiting' && t.type === 'vip' && t.id !== ticketId);
    const sortedVip = sortByPriority(vipList);
    const earliestVipTime = sortedVip.length > 0
      ? new Date(sortedVip[0].createdAt).getTime()
      : new Date().getTime() + 86400000;

    const newTime = new Date(earliestVipTime - 1000).toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
    ticket.createdAt = newTime;
    ticket.priority = 'high';

    saveTickets();
    return Promise.resolve(true);
  },

  insertVIPTicket(ticket: QueueTicket, targetPosition: number): Promise<boolean> {
    console.log('[QueueService] VIP插队', { ticketNumber: ticket.number, targetPosition });
    return this.insertToFront(ticket.id);
  },

  resetQueue(): Promise<void> {
    console.log('[QueueService] 重置队列');
    tickets = JSON.parse(JSON.stringify(mockTickets));
    windows = JSON.parse(JSON.stringify(mockWindows));
    myTicketId = null;
    saveTickets();
    saveWindows();
    saveMyTicketId();
    return Promise.resolve();
  }
};
