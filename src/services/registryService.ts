import { CertificateRecord, ReceiveForm } from '@/types/registry';
import { mockCertificateList } from '@/data/registryMock';

export const registryService = {
  getAllCertificates(): Promise<CertificateRecord[]> {
    console.log('[RegistryService] 获取全部证书');
    return Promise.resolve(mockCertificateList);
  },

  getReadyCertificates(): Promise<CertificateRecord[]> {
    console.log('[RegistryService] 获取待领取证书');
    const ready = mockCertificateList.filter(c => c.status === 'ready');
    return Promise.resolve(ready);
  },

  getPendingCertificates(): Promise<CertificateRecord[]> {
    console.log('[RegistryService] 获取制作中证书');
    const pending = mockCertificateList.filter(c => c.status === 'pending');
    return Promise.resolve(pending);
  },

  getReceivedCertificates(): Promise<CertificateRecord[]> {
    console.log('[RegistryService] 获取已领取证书');
    const received = mockCertificateList.filter(c => c.status === 'received' || c.status === 'mailed');
    return Promise.resolve(received);
  },

  getCertificateById(id: string): Promise<CertificateRecord | undefined> {
    console.log('[RegistryService] 获取证书详情', { id });
    const cert = mockCertificateList.find(c => c.id === id);
    return Promise.resolve(cert);
  },

  receiveCertificate(id: string, form: ReceiveForm): Promise<boolean> {
    console.log('[RegistryService] 登记领取', { id, form });
    return Promise.resolve(true);
  },

  searchCertificates(keyword: string): Promise<CertificateRecord[]> {
    console.log('[RegistryService] 搜索证书', { keyword });
    const lowerKeyword = keyword.toLowerCase();
    const results = mockCertificateList.filter(
      c => c.certificateNo.toLowerCase().includes(lowerKeyword) ||
           c.businessNo.toLowerCase().includes(lowerKeyword) ||
           c.ownerName.includes(keyword) ||
           c.propertyAddress.includes(keyword)
    );
    return Promise.resolve(results);
  },

  getStatusName(status: string): string {
    const map: Record<string, string> = {
      pending: '制作中',
      ready: '待领取',
      received: '已领取',
      mailed: '已邮寄'
    };
    return map[status] || '未知';
  },

  getReceiveTypeName(type: string): string {
    const map: Record<string, string> = {
      self: '本人领取',
      agent: '委托领取',
      mail: '邮寄送达'
    };
    return map[type] || '未知';
  }
};
