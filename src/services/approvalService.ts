import { BusinessItem, ApprovalNode, ApprovalStatus, ApprovalRecord } from '@/types/approval';
import { mockBusinessList, approvalNodeMap, approvalStatusMap } from '@/data/approvalMock';
import { storage, nowString } from '@/utils/storage';

const STORAGE_KEY = 'approval_business_list';

let businessList: BusinessItem[] = [];

const initData = () => {
  const stored = storage.get<BusinessItem[] | null>(STORAGE_KEY, null);
  businessList = stored || JSON.parse(JSON.stringify(mockBusinessList));
  if (!stored) saveData();
};

const saveData = () => storage.set(STORAGE_KEY, businessList);

const nodes: ApprovalNode[] = ['acceptance', 'review', 'registration'];

const getNodeName = (node: ApprovalNode): string => approvalNodeMap[node];
const getStatusName = (status: ApprovalStatus): string => approvalStatusMap[status];

const createApprovalRecord = (
  node: ApprovalNode,
  operator: string,
  status: ApprovalStatus,
  comment: string
): ApprovalRecord => {
  return {
    id: `ah_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    node,
    nodeName: getNodeName(node),
    operator,
    status,
    statusName: getStatusName(status),
    comment,
    operatedAt: nowString()
  };
};

initData();

export const approvalService = {
  getAllBusiness(): Promise<BusinessItem[]> {
    console.log('[ApprovalService] 获取全部业务');
    return Promise.resolve([...businessList]);
  },

  getBusinessByNode(node: ApprovalNode): Promise<BusinessItem[]> {
    console.log('[ApprovalService] 获取节点业务', { node });
    const filtered = businessList.filter(
      b => b.currentNode === node && b.status === 'pending'
    );
    return Promise.resolve([...filtered]);
  },

  getPendingBusiness(): Promise<BusinessItem[]> {
    console.log('[ApprovalService] 获取待办业务');
    const pending = businessList.filter(b => b.status === 'pending');
    return Promise.resolve([...pending]);
  },

  getCompletedBusiness(): Promise<BusinessItem[]> {
    console.log('[ApprovalService] 获取已完成业务');
    const completed = businessList.filter(b => b.status === 'approved');
    return Promise.resolve([...completed]);
  },

  getBusinessById(id: string): Promise<BusinessItem | undefined> {
    console.log('[ApprovalService] 获取业务详情', { id });
    const business = businessList.find(b => b.id === id);
    return Promise.resolve(business ? { ...business } : undefined);
  },

  approveBusiness(id: string, comment: string): Promise<BusinessItem | null> {
    console.log('[ApprovalService] 审批通过', { id, comment });
    const business = businessList.find(b => b.id === id);
    if (!business) return Promise.resolve(null);

    const record = createApprovalRecord(business.currentNode, '当前审批人', 'approved', comment || '同意');
    business.approvalHistory.push(record);

    const currentIndex = nodes.indexOf(business.currentNode);
    if (currentIndex < nodes.length - 1) {
      business.currentNode = nodes[currentIndex + 1];
      business.currentNodeName = getNodeName(business.currentNode);
      business.status = 'pending';
      business.statusName = `待${business.currentNodeName}`;
    } else {
      business.status = 'approved';
      business.statusName = '已完成';
    }

    saveData();
    return Promise.resolve({ ...business });
  },

  rejectBusiness(id: string, comment: string): Promise<BusinessItem | null> {
    console.log('[ApprovalService] 审批驳回', { id, comment });
    const business = businessList.find(b => b.id === id);
    if (!business) return Promise.resolve(null);

    const record = createApprovalRecord(business.currentNode, '当前审批人', 'rejected', comment);
    business.approvalHistory.push(record);
    business.status = 'rejected';
    business.statusName = '已驳回';

    saveData();
    return Promise.resolve({ ...business });
  },

  returnBusiness(id: string, comment: string): Promise<BusinessItem | null> {
    console.log('[ApprovalService] 退回补正', { id, comment });
    const business = businessList.find(b => b.id === id);
    if (!business) return Promise.resolve(null);

    const record = createApprovalRecord(business.currentNode, '当前审批人', 'returned', comment);
    business.approvalHistory.push(record);

    const currentIndex = nodes.indexOf(business.currentNode);
    if (currentIndex > 0) {
      business.currentNode = nodes[currentIndex - 1];
      business.currentNodeName = getNodeName(business.currentNode);
    }
    business.status = 'returned';
    business.statusName = '已退回补正';

    saveData();
    return Promise.resolve({ ...business });
  },

  transferToNextNode(id: string): Promise<ApprovalNode | null> {
    console.log('[ApprovalService] 流转到下一节点', { id });
    const business = businessList.find(b => b.id === id);
    if (!business) return Promise.resolve(null);
    const currentIndex = nodes.indexOf(business.currentNode);
    if (currentIndex < nodes.length - 1) {
      return Promise.resolve(nodes[currentIndex + 1]);
    }
    return Promise.resolve(null);
  },

  getNodeName(node: ApprovalNode): string {
    return getNodeName(node);
  },

  getStatusName(status: ApprovalStatus): string {
    return getStatusName(status);
  },

  resetApproval(): Promise<void> {
    console.log('[ApprovalService] 重置审批数据');
    businessList = JSON.parse(JSON.stringify(mockBusinessList));
    saveData();
    return Promise.resolve();
  }
};
