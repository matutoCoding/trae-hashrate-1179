export type PriorityLevel = 'high' | 'medium' | 'low';

export type QueueStatus = 'waiting' | 'calling' | 'processing' | 'completed' | 'cancelled';

export type TicketType = 'normal' | 'appointment' | 'urgent' | 'vip';

export interface WindowInfo {
  id: string;
  name: string;
  status: 'idle' | 'busy' | 'offline';
  currentTicket?: string;
  businessType?: string;
}

export interface QueueTicket {
  id: string;
  number: string;
  type: TicketType;
  priority: PriorityLevel;
  businessType: string;
  applicantName: string;
  status: QueueStatus;
  estimatedWaitTime: number;
  createdAt: string;
  calledAt?: string;
  windowId?: string;
  remark?: string;
}

export interface QueueStats {
  totalWaiting: number;
  totalCalled: number;
  totalCompleted: number;
  averageWaitTime: number;
  urgentCount: number;
  vipCount: number;
  appointmentCount: number;
  normalCount: number;
}
