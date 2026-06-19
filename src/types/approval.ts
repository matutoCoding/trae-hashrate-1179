export type ApprovalNode = 'acceptance' | 'review' | 'registration';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'returned';

export type BusinessType = 'first_registration' | 'transfer' | 'mortgage' | 'change' | 'cancellation';

export interface ApprovalRecord {
  id: string;
  node: ApprovalNode;
  nodeName: string;
  operator: string;
  status: ApprovalStatus;
  statusName: string;
  comment: string;
  operatedAt: string;
}

export interface BusinessItem {
  id: string;
  businessNo: string;
  type: BusinessType;
  typeName: string;
  propertyAddress: string;
  applicantName: string;
  idCard: string;
  currentNode: ApprovalNode;
  currentNodeName: string;
  status: ApprovalStatus;
  statusName: string;
  submissionTime: string;
  estimatedTime: string;
  approvalHistory: ApprovalRecord[];
  materials: BusinessMaterial[];
}

export interface BusinessMaterial {
  id: string;
  name: string;
  required: boolean;
  uploaded: boolean;
  uploadTime?: string;
}
