import React, { useState, useEffect } from 'react';
import { View, Text, Button, Input, Textarea } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { useRegistryStore } from '@/hooks/useRegistryStore';
import { CertificateRecord, ReceiveType } from '@/types/registry';
import StatusBadge from '@/components/StatusBadge';
import styles from './index.module.scss';

const receiveTypes = [
  { key: 'self' as ReceiveType, name: '本人领取', desc: '携带身份证原件现场领取', icon: '👤' },
  { key: 'agent' as ReceiveType, name: '委托领取', desc: '受托人携带委托书及双方证件领取', icon: '🤝' },
  { key: 'mail' as ReceiveType, name: '邮寄送达', desc: '快递寄送至指定地址，邮费到付', icon: '📦' }
];

const CertificateDetailPage: React.FC = () => {
  const router = useRouter();
  const { getCertificateById, receiveCertificate, refreshAll } = useRegistryStore();
  const [certificate, setCertificate] = useState<CertificateRecord | null>(null);
  const [receiveType, setReceiveType] = useState<ReceiveType>('self');
  const [receiverName, setReceiverName] = useState('');
  const [receiverIdCard, setReceiverIdCard] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [agentName, setAgentName] = useState('');
  const [agentIdCard, setAgentIdCard] = useState('');
  const [courierCompany, setCourierCompany] = useState('');
  const [courierNo, setCourierNo] = useState('');
  const [receiverAddress, setReceiverAddress] = useState('');
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const id = router.params.id;
    if (id) {
      loadCertificate(id);
    }
  }, [router.params.id]);

  const loadCertificate = async (id: string) => {
    try {
      const data = await getCertificateById(id);
      setCertificate(data || null);
      if (data?.ownerName) {
        setReceiverName(data.ownerName);
      }
    } catch (error) {
      console.error('[CertificateDetail] 加载证书详情失败', error);
    }
  };

  const getStatusBadgeType = (status: string) => {
    switch (status) {
      case 'ready': return 'success';
      case 'pending': return 'warning';
      case 'received': return 'info';
      case 'mailed': return 'info';
      default: return 'pending';
    }
  };

  const handleSubmit = async () => {
    if (!certificate) return;

    if (!receiverName.trim()) {
      Taro.showToast({ title: '请输入领取人姓名', icon: 'none' });
      return;
    }
    if (!receiverIdCard.trim()) {
      Taro.showToast({ title: '请输入身份证号', icon: 'none' });
      return;
    }
    if (!receiverPhone.trim()) {
      Taro.showToast({ title: '请输入联系电话', icon: 'none' });
      return;
    }
    if (receiveType === 'agent') {
      if (!agentName.trim()) {
        Taro.showToast({ title: '请输入受托人姓名', icon: 'none' });
        return;
      }
      if (!agentIdCard.trim()) {
        Taro.showToast({ title: '请输入受托人身份证号', icon: 'none' });
        return;
      }
    }
    if (receiveType === 'mail') {
      if (!receiverAddress.trim()) {
        Taro.showToast({ title: '请输入邮寄地址', icon: 'none' });
        return;
      }
    }

    setLoading(true);
    try {
      const result = await receiveCertificate(certificate.id, {
        receiveType,
        receiverName,
        receiverIdCard,
        receiverPhone,
        agentName: receiveType === 'agent' ? agentName : undefined,
        agentIdCard: receiveType === 'agent' ? agentIdCard : undefined,
        courierCompany: receiveType === 'mail' ? courierCompany || '顺丰速运' : undefined,
        courierNo: receiveType === 'mail' ? courierNo || `SF${Date.now()}` : undefined,
        receiverAddress: receiveType === 'mail' ? receiverAddress : undefined,
        remark
      });

      if (result) {
        setCertificate(result);
        Taro.showToast({ title: '登记成功', icon: 'success' });
      } else {
        Taro.showToast({ title: '登记失败', icon: 'none' });
      }
    } catch (error) {
      console.error('[CertificateDetail] 领取登记失败', error);
      Taro.showToast({ title: '登记失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  if (!certificate) {
    return (
      <View className={styles.page}>
        <Text>加载中...</Text>
      </View>
    );
  }

  const isReceived = certificate.status === 'received' || certificate.status === 'mailed';

  return (
    <View className={styles.page}>
      <View className={styles.certificateHeader}>
        <Text className={styles.certTitle}>不动产权证书</Text>
        <Text className={styles.certNo}>{certificate.certificateNo}</Text>
      </View>

      <View className={styles.card}>
        <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Text className={styles.sectionTitle} style={{ marginBottom: 0 }}>证书信息</Text>
          <StatusBadge text={certificate.statusName} type={getStatusBadgeType(certificate.status) as any} />
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>业务类型</Text>
          <Text className={styles.infoValue}>{certificate.businessType}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>业务编号</Text>
          <Text className={styles.infoValue}>{certificate.businessNo}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>不动产坐落</Text>
          <Text className={styles.infoValue}>{certificate.propertyAddress}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>权利人</Text>
          <Text className={styles.infoValue}>{certificate.ownerName}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>发证日期</Text>
          <Text className={styles.infoValue}>{certificate.issueDate}</Text>
        </View>
        {certificate.readyDate && (
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>可领取日期</Text>
            <Text className={styles.infoValue}>{certificate.readyDate}</Text>
          </View>
        )}
      </View>

      {isReceived && (
        <View className={styles.card}>
          <Text className={styles.sectionTitle}>✅ 领取信息</Text>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>领取方式</Text>
            <Text className={styles.infoValue}>{certificate.receiveTypeName}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>领取日期</Text>
            <Text className={styles.infoValue}>{certificate.receiveDate}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>领取人</Text>
            <Text className={styles.infoValue}>{certificate.receiverName}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>身份证号</Text>
            <Text className={styles.infoValue}>{certificate.receiverIdCard}</Text>
          </View>
          {certificate.receiverPhone && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>联系电话</Text>
              <Text className={styles.infoValue}>{certificate.receiverPhone}</Text>
            </View>
          )}
          {certificate.agentName && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>受托人</Text>
              <Text className={styles.infoValue}>{certificate.agentName}</Text>
            </View>
          )}
          {certificate.courierNo && (
            <>
              <View className={styles.infoRow}>
                <Text className={styles.infoLabel}>快递公司</Text>
                <Text className={styles.infoValue}>{certificate.courierCompany || '顺丰速运'}</Text>
              </View>
              <View className={styles.infoRow}>
                <Text className={styles.infoLabel}>快递单号</Text>
                <Text className={styles.infoValue}>{certificate.courierNo}</Text>
              </View>
              {certificate.receiverAddress && (
                <View className={styles.infoRow}>
                  <Text className={styles.infoLabel}>邮寄地址</Text>
                  <Text className={styles.infoValue}>{certificate.receiverAddress}</Text>
                </View>
              )}
            </>
          )}
          {certificate.remark && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>备注</Text>
              <Text className={styles.infoValue}>{certificate.remark}</Text>
            </View>
          )}
        </View>
      )}

      {certificate.status === 'ready' && (
        <>
          <View className={styles.card}>
            <Text className={styles.sectionTitle}>选择领取方式</Text>
            <View className={styles.typeOptions}>
              {receiveTypes.map(rt => (
                <View
                  key={rt.key}
                  className={classnames(styles.typeOption, receiveType === rt.key && styles.typeOptionActive)}
                  onClick={() => setReceiveType(rt.key)}
                >
                  <Text className={styles.typeOptionIcon}>{rt.icon}</Text>
                  <View className={styles.typeOptionInfo}>
                    <Text className={styles.typeOptionName}>{rt.name}</Text>
                    <Text className={styles.typeOptionDesc}>{rt.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <View className={styles.card}>
            <Text className={styles.sectionTitle}>填写领取信息</Text>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>领取人姓名 *</Text>
              <Input
                className={styles.formInput}
                placeholder="请输入领取人姓名"
                value={receiverName}
                onInput={(e) => setReceiverName(e.detail.value)}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>身份证号 *</Text>
              <Input
                className={styles.formInput}
                placeholder="请输入身份证号"
                value={receiverIdCard}
                onInput={(e) => setReceiverIdCard(e.detail.value)}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>联系电话 *</Text>
              <Input
                className={styles.formInput}
                placeholder="请输入联系电话"
                type="number"
                value={receiverPhone}
                onInput={(e) => setReceiverPhone(e.detail.value)}
              />
            </View>

            {receiveType === 'agent' && (
              <>
                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>受托人姓名 *</Text>
                  <Input
                    className={styles.formInput}
                    placeholder="请输入受托人姓名"
                    value={agentName}
                    onInput={(e) => setAgentName(e.detail.value)}
                  />
                </View>
                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>受托人身份证 *</Text>
                  <Input
                    className={styles.formInput}
                    placeholder="请输入受托人身份证号"
                    value={agentIdCard}
                    onInput={(e) => setAgentIdCard(e.detail.value)}
                  />
                </View>
              </>
            )}

            {receiveType === 'mail' && (
              <>
                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>邮寄地址 *</Text>
                  <Textarea
                    className={styles.formTextarea}
                    placeholder="请输入详细邮寄地址"
                    value={receiverAddress}
                    onInput={(e) => setReceiverAddress(e.detail.value)}
                  />
                </View>
              </>
            )}

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>备注</Text>
              <Textarea
                className={styles.formTextarea}
                placeholder="选填"
                value={remark}
                onInput={(e) => setRemark(e.detail.value)}
              />
            </View>
          </View>

          <View className={styles.actionBar}>
            <Button className={classnames(styles.btn, styles.btnSecondary)} onClick={() => Taro.navigateBack()}>
              取消
            </Button>
            <Button className={classnames(styles.btn, styles.btnPrimary)} loading={loading} onClick={handleSubmit}>
              确认登记领取
            </Button>
          </View>
        </>
      )}
    </View>
  );
};

export default CertificateDetailPage;
