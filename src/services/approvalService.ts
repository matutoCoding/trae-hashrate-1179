import { BusinessItem, ApprovalNode, ApprovalStatus } from '@/types/approval';
import { mockBusinessList } from '@/data/approvalMock';

export const approvalService = {
  getAllBusiness(): Promise<BusinessItem[]> {
    console.log('[ApprovalService] 获取全部业务');
    return Promise.resolve(mockBusinessList);
  },

  getBusinessByNode(node: ApprovalNode): Promise<BusinessItem[]> {
    console.log('[ApprovalService] 获取节点业务', { node });
    const filtered = mockBusinessList.filter(
      b => b.currentNode === node && b.status === 'pending'
    );
    return Promise.resolve(filtered);
  },

  getPendingBusiness(): Promise<BusinessItem[]> {
    console.log('[ApprovalService] 获取待办业务');
    const pending = mockBusinessList.filter(b => b.status === 'pending');
    return Promise.resolve(pending);
  },

  getCompletedBusiness(): Promise<BusinessItem[]> {
    console.log('[ApprovalService] 获取已完成业务');
    const completed = mockBusinessList.filter(b => b.status === 'approved');
    return Promise.resolve(completed);
  },

  getBusinessById(id: string): Promise<BusinessItem | undefined> {
    console.log('[ApprovalService] 获取业务详情', { id });
    const business = mockBusinessList.find(b => b.id === id);
    return Promise.resolve(business);
  },

  approveBusiness(id: string, comment: string): Promise<boolean> {
    console.log('[ApprovalService] 审批通过', { id, comment });
    return Promise.resolve(true);
  },

  rejectBusiness(id: string, comment: string): Promise<boolean> {
    console.log('[ApprovalService] 审批驳回', { id, comment });
    return Promise.resolve(true);
  },

  returnBusiness(id: string, comment: string): Promise<boolean> {
    console.log('[ApprovalService] 退回补正', { id, comment });
    return Promise.resolve(true);
  },

  transferToNextNode(id: string): Promise<ApprovalNode | null> {
    console.log('[ApprovalService] 流转到下一节点', { id });
    const business = mockBusinessList.find(b => b.id === id);
    if (!business) return Promise.resolve(null);
    const nodes: ApprovalNode[] = ['acceptance', 'review', 'registration'];
    const currentIndex = nodes.indexOf(business.currentNode);
    if (currentIndex < nodes.length - 1) {
      return Promise.resolve(nodes[currentIndex + 1]);
    }
    return Promise.resolve(null);
  },

  getNodeName(node: ApprovalNode): string {
    const map: Record<ApprovalNode, string> = {
      acceptance: '受理',
      review: '审核',
      registration: '登簿'
    };
    return map[node];
  },

  getStatusName(status: ApprovalStatus): string {
    const map: Record<ApprovalStatus, string> = {
      pending: '待处理',
      approved: '已通过',
      rejected: '已驳回',
      returned: '已退回'
    };
    return map[status];
  }
};
