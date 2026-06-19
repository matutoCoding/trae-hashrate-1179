export type CertificateStatus = 'pending' | 'ready' | 'received' | 'mailed';

export type ReceiveType = 'self' | 'agent' | 'mail';

export interface CertificateRecord {
  id: string;
  certificateNo: string;
  businessNo: string;
  businessType: string;
  propertyAddress: string;
  ownerName: string;
  status: CertificateStatus;
  statusName: string;
  issueDate: string;
  readyDate?: string;
  receiveDate?: string;
  receiveType?: ReceiveType;
  receiveTypeName?: string;
  receiverName?: string;
  receiverIdCard?: string;
  receiverPhone?: string;
  receiverAddress?: string;
  agentName?: string;
  agentIdCard?: string;
  courierCompany?: string;
  courierNo?: string;
  remark?: string;
}

export interface ReceiveForm {
  receiveType: ReceiveType;
  receiverName: string;
  receiverIdCard: string;
  receiverPhone: string;
  agentName?: string;
  agentIdCard?: string;
  courierCompany?: string;
  courierNo?: string;
  receiverAddress?: string;
  remark?: string;
}
