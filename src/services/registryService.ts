import { CertificateRecord, ReceiveForm, ReceiveType } from '@/types/registry';
import { mockCertificateList } from '@/data/registryMock';
import { storage, nowString } from '@/utils/storage';

const STORAGE_KEY = 'registry_certificates';

let certificates: CertificateRecord[] = [];

const initData = () => {
  const stored = storage.get<CertificateRecord[] | null>(STORAGE_KEY, null);
  certificates = stored || JSON.parse(JSON.stringify(mockCertificateList));
  if (!stored) saveData();
};

const saveData = () => storage.set(STORAGE_KEY, certificates);

const statusNameMap: Record<string, string> = {
  pending: '制作中',
  ready: '待领取',
  received: '已领取',
  mailed: '已邮寄'
};

const receiveTypeNameMap: Record<string, string> = {
  self: '本人领取',
  agent: '委托领取',
  mail: '邮寄送达'
};

initData();

export const registryService = {
  getAllCertificates(): Promise<CertificateRecord[]> {
    console.log('[RegistryService] 获取全部证书');
    return Promise.resolve([...certificates]);
  },

  getReadyCertificates(): Promise<CertificateRecord[]> {
    console.log('[RegistryService] 获取待领取证书');
    const ready = certificates.filter(c => c.status === 'ready');
    return Promise.resolve([...ready]);
  },

  getPendingCertificates(): Promise<CertificateRecord[]> {
    console.log('[RegistryService] 获取制作中证书');
    const pending = certificates.filter(c => c.status === 'pending');
    return Promise.resolve([...pending]);
  },

  getReceivedCertificates(): Promise<CertificateRecord[]> {
    console.log('[RegistryService] 获取已领取证书');
    const received = certificates.filter(c => c.status === 'received' || c.status === 'mailed');
    return Promise.resolve([...received]);
  },

  getCertificateById(id: string): Promise<CertificateRecord | undefined> {
    console.log('[RegistryService] 获取证书详情', { id });
    const cert = certificates.find(c => c.id === id);
    return Promise.resolve(cert ? { ...cert } : undefined);
  },

  receiveCertificate(id: string, form: ReceiveForm): Promise<CertificateRecord | null> {
    console.log('[RegistryService] 登记领取', { id, form });
    const cert = certificates.find(c => c.id === id);
    if (!cert) return Promise.resolve(null);

    const newStatus = form.receiveType === 'mail' ? 'mailed' : 'received';
    cert.status = newStatus;
    cert.statusName = statusNameMap[newStatus];
    cert.receiveDate = nowString().split(' ')[0];
    cert.receiveType = form.receiveType;
    cert.receiveTypeName = receiveTypeNameMap[form.receiveType];
    cert.receiverName = form.receiverName;
    cert.receiverIdCard = form.receiverIdCard;

    if (form.receiveType === 'agent') {
      cert.agentName = form.agentName;
      cert.agentIdCard = form.agentIdCard;
      cert.remark = form.remark;
    }

    if (form.receiveType === 'mail') {
      cert.courierCompany = form.courierCompany;
      cert.courierNo = form.courierNo;
      cert.receiverAddress = form.receiverAddress;
      cert.receiverPhone = form.receiverPhone;
    }

    saveData();
    return Promise.resolve({ ...cert });
  },

  searchCertificates(keyword: string): Promise<CertificateRecord[]> {
    console.log('[RegistryService] 搜索证书', { keyword });
    const lowerKeyword = keyword.toLowerCase();
    const results = certificates.filter(
      c => c.certificateNo.toLowerCase().includes(lowerKeyword) ||
           c.businessNo.toLowerCase().includes(lowerKeyword) ||
           c.ownerName.includes(keyword) ||
           c.propertyAddress.includes(keyword)
    );
    return Promise.resolve([...results]);
  },

  getStatusName(status: string): string {
    return statusNameMap[status] || '未知';
  },

  getReceiveTypeName(type: string): string {
    return receiveTypeNameMap[type] || '未知';
  },

  resetRegistry(): Promise<void> {
    console.log('[RegistryService] 重置证书数据');
    certificates = JSON.parse(JSON.stringify(mockCertificateList));
    saveData();
    return Promise.resolve();
  }
};
