import { QueueTicket, WindowInfo, QueueStats } from '@/types/queue';

export const mockWindows: WindowInfo[] = [
  { id: 'w1', name: '1号窗口', status: 'busy', currentTicket: 'A015', businessType: '转移登记' },
  { id: 'w2', name: '2号窗口', status: 'busy', currentTicket: 'A016', businessType: '首次登记' },
  { id: 'w3', name: '3号窗口', status: 'idle' },
  { id: 'w4', name: '4号窗口', status: 'busy', currentTicket: 'V008', businessType: '抵押登记' },
  { id: 'w5', name: '5号窗口', status: 'offline' },
  { id: 'w6', name: '6号窗口', status: 'busy', currentTicket: 'U023', businessType: '变更登记' }
];

export const mockTickets: QueueTicket[] = [
  {
    id: 't1',
    number: 'V009',
    type: 'vip',
    priority: 'high',
    businessType: '转移登记',
    applicantName: '张某',
    status: 'waiting',
    estimatedWaitTime: 3,
    createdAt: '2026-06-20 09:15:00',
    remark: 'VIP客户'
  },
  {
    id: 't2',
    number: 'U024',
    type: 'urgent',
    priority: 'high',
    businessType: '抵押登记',
    applicantName: '李某',
    status: 'waiting',
    estimatedWaitTime: 5,
    createdAt: '2026-06-20 09:20:00',
    remark: '加急件'
  },
  {
    id: 't3',
    number: 'B032',
    type: 'appointment',
    priority: 'medium',
    businessType: '首次登记',
    applicantName: '王某',
    status: 'waiting',
    estimatedWaitTime: 12,
    createdAt: '2026-06-20 09:05:00',
    remark: '预约件'
  },
  {
    id: 't4',
    number: 'B033',
    type: 'appointment',
    priority: 'medium',
    businessType: '变更登记',
    applicantName: '赵某',
    status: 'waiting',
    estimatedWaitTime: 15,
    createdAt: '2026-06-20 09:10:00',
    remark: '预约件'
  },
  {
    id: 't5',
    number: 'A017',
    type: 'normal',
    priority: 'low',
    businessType: '转移登记',
    applicantName: '陈某',
    status: 'waiting',
    estimatedWaitTime: 25,
    createdAt: '2026-06-20 09:25:00'
  },
  {
    id: 't6',
    number: 'A018',
    type: 'normal',
    priority: 'low',
    businessType: '注销登记',
    applicantName: '刘某',
    status: 'waiting',
    estimatedWaitTime: 30,
    createdAt: '2026-06-20 09:30:00'
  },
  {
    id: 't7',
    number: 'A019',
    type: 'normal',
    priority: 'low',
    businessType: '抵押登记',
    applicantName: '周某',
    status: 'waiting',
    estimatedWaitTime: 35,
    createdAt: '2026-06-20 09:32:00'
  },
  {
    id: 't8',
    number: 'A020',
    type: 'normal',
    priority: 'low',
    businessType: '首次登记',
    applicantName: '吴某',
    status: 'waiting',
    estimatedWaitTime: 40,
    createdAt: '2026-06-20 09:35:00'
  },
  {
    id: 't9',
    number: 'A014',
    type: 'normal',
    priority: 'low',
    businessType: '转移登记',
    applicantName: '郑某',
    status: 'completed',
    estimatedWaitTime: 0,
    createdAt: '2026-06-20 08:50:00',
    calledAt: '2026-06-20 09:05:00',
    windowId: 'w1'
  },
  {
    id: 't10',
    number: 'A015',
    type: 'normal',
    priority: 'low',
    businessType: '转移登记',
    applicantName: '孙某',
    status: 'processing',
    estimatedWaitTime: 0,
    createdAt: '2026-06-20 08:55:00',
    calledAt: '2026-06-20 09:15:00',
    windowId: 'w1'
  },
  {
    id: 't11',
    number: 'V008',
    type: 'vip',
    priority: 'high',
    businessType: '抵押登记',
    applicantName: '钱某',
    status: 'processing',
    estimatedWaitTime: 0,
    createdAt: '2026-06-20 09:00:00',
    calledAt: '2026-06-20 09:08:00',
    windowId: 'w4',
    remark: 'VIP客户'
  },
  {
    id: 't12',
    number: 'U023',
    type: 'urgent',
    priority: 'high',
    businessType: '变更登记',
    applicantName: '冯某',
    status: 'processing',
    estimatedWaitTime: 0,
    createdAt: '2026-06-20 09:12:00',
    calledAt: '2026-06-20 09:22:00',
    windowId: 'w6',
    remark: '加急件'
  }
];

export const mockQueueStats: QueueStats = {
  totalWaiting: 8,
  totalCalled: 12,
  totalCompleted: 25,
  averageWaitTime: 20,
  urgentCount: 1,
  vipCount: 1,
  appointmentCount: 2,
  normalCount: 4
};

export const myTicket: QueueTicket = {
  id: 'mine',
  number: 'A021',
  type: 'normal',
  priority: 'low',
  businessType: '转移登记',
  applicantName: '当前用户',
  status: 'waiting',
  estimatedWaitTime: 45,
  createdAt: '2026-06-20 09:38:00'
};
