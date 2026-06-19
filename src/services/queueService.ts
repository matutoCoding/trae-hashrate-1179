import { QueueTicket, WindowInfo, QueueStats, TicketType, PriorityLevel } from '@/types/queue';
import { mockTickets, mockWindows, mockQueueStats, myTicket } from '@/data/queueMock';

export const queueService = {
  getWindows(): Promise<WindowInfo[]> {
    console.log('[QueueService] 获取窗口列表');
    return Promise.resolve(mockWindows);
  },

  getWaitingTickets(): Promise<QueueTicket[]> {
    console.log('[QueueService] 获取等待队列');
    const waiting = mockTickets.filter(t => t.status === 'waiting');
    return Promise.resolve(waiting);
  },

  getProcessingTickets(): Promise<QueueTicket[]> {
    console.log('[QueueService] 获取办理中号码');
    const processing = mockTickets.filter(t => t.status === 'processing' || t.status === 'calling');
    return Promise.resolve(processing);
  },

  getHighPriorityTickets(): Promise<QueueTicket[]> {
    console.log('[QueueService] 获取高优先级队列');
    const highPriority = mockTickets.filter(
      t => t.status === 'waiting' && (t.type === 'vip' || t.type === 'urgent')
    );
    return Promise.resolve(highPriority);
  },

  getAppointmentTickets(): Promise<QueueTicket[]> {
    console.log('[QueueService] 获取预约队列');
    const appointments = mockTickets.filter(
      t => t.status === 'waiting' && t.type === 'appointment'
    );
    return Promise.resolve(appointments);
  },

  getNormalTickets(): Promise<QueueTicket[]> {
    console.log('[QueueService] 获取普通队列');
    const normal = mockTickets.filter(
      t => t.status === 'waiting' && t.type === 'normal'
    );
    return Promise.resolve(normal);
  },

  getQueueStats(): Promise<QueueStats> {
    console.log('[QueueService] 获取队列统计');
    return Promise.resolve(mockQueueStats);
  },

  getMyTicket(): Promise<QueueTicket> {
    console.log('[QueueService] 获取我的号码');
    return Promise.resolve(myTicket);
  },

  takeTicket(businessType: string, type: TicketType = 'normal'): Promise<QueueTicket> {
    console.log('[QueueService] 取号', { businessType, type });
    const prefix = type === 'vip' ? 'V' : type === 'urgent' ? 'U' : type === 'appointment' ? 'B' : 'A';
    const priority: PriorityLevel = type === 'vip' || type === 'urgent' ? 'high' : type === 'appointment' ? 'medium' : 'low';
    const newTicket: QueueTicket = {
      id: `t_${Date.now()}`,
      number: `${prefix}${String(Math.floor(Math.random() * 900) + 100)}`,
      type,
      priority,
      businessType,
      applicantName: '当前用户',
      status: 'waiting',
      estimatedWaitTime: type === 'vip' ? 3 : type === 'urgent' ? 5 : type === 'appointment' ? 15 : 40,
      createdAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      remark: type === 'vip' ? 'VIP客户' : type === 'urgent' ? '加急件' : type === 'appointment' ? '预约件' : ''
    };
    return Promise.resolve(newTicket);
  },

  callNextTicket(windowId: string): Promise<QueueTicket | null> {
    console.log('[QueueService] 叫号', { windowId });
    const waiting = mockTickets.filter(t => t.status === 'waiting');
    if (waiting.length === 0) return Promise.resolve(null);
    waiting.sort((a, b) => {
      const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
    return Promise.resolve(waiting[0]);
  },

  insertVIPTicket(ticket: QueueTicket, targetPosition: number): Promise<boolean> {
    console.log('[QueueService] VIP插队', { ticketNumber: ticket.number, targetPosition });
    return Promise.resolve(true);
  }
};
