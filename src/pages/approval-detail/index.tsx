import React, { useState, useEffect } from 'react';
import { View, Text, Button, Input, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { useApprovalStore } from '@/hooks/useApprovalStore';
import { BusinessItem } from '@/types/approval';
import StatusBadge from '@/components/StatusBadge';
import styles from './index.module.scss';

const ApprovalDetailPage: React.FC = () => {
  const router = useRouter();
  const { getBusinessById, approveBusiness, returnBusiness, rejectBusiness, refreshAll } = useApprovalStore();
  const [business, setBusiness] = useState<BusinessItem | null>(null);
  const [showAction, setShowAction] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const id = router.params.id;
    if (id) {
      loadBusiness(id);
    }
  }, [router.params.id]);

  const loadBusiness = async (id: string) => {
    try {
      const data = await getBusinessById(id);
      setBusiness(data || null);
    } catch (error) {
      console.error('[ApprovalDetail] 加载业务详情失败', error);
    }
  };

  const handleApprove = async () => {
    if (!business) return;
    Taro.showModal({
      title: '确认通过',
      content: '确认通过该审批？',
      success: async (res) => {
        if (res.confirm) {
          setLoading(true);
          try {
            const result = await approveBusiness(business.id, comment || '同意');
            if (result) {
              setBusiness(result);
              Taro.showToast({ title: '审批通过', icon: 'success' });
              setTimeout(() => Taro.navigateBack(), 1000);
            }
          } catch (error) {
            console.error('[ApprovalDetail] 审批通过失败', error);
            Taro.showToast({ title: '操作失败', icon: 'none' });
          } finally {
            setLoading(false);
          }
        }
      }
    });
  };

  const handleReturn = async () => {
    if (!business) return;
    if (!comment.trim()) {
      Taro.showToast({ title: '请填写退回原因', icon: 'none' });
      return;
    }
    setLoading(true);
    try {
      const result = await returnBusiness(business.id, comment);
      if (result) {
        setBusiness(result);
        Taro.showToast({ title: '已退回补正', icon: 'success' });
        setTimeout(() => Taro.navigateBack(), 1000);
      }
    } catch (error) {
      console.error('[ApprovalDetail] 退回补正失败', error);
      Taro.showToast({ title: '操作失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!business) return;
    if (!comment.trim()) {
      Taro.showToast({ title: '请填写驳回原因', icon: 'none' });
      return;
    }
    Taro.showModal({
      title: '确认驳回',
      content: '确认驳回该申请？此操作不可逆',
      success: async (res) => {
        if (res.confirm) {
          setLoading(true);
          try {
            const result = await rejectBusiness(business.id, comment);
            if (result) {
              setBusiness(result);
              Taro.showToast({ title: '已驳回', icon: 'success' });
              setTimeout(() => Taro.navigateBack(), 1000);
            }
          } catch (error) {
            console.error('[ApprovalDetail] 驳回失败', error);
            Taro.showToast({ title: '操作失败', icon: 'none' });
          } finally {
            setLoading(false);
          }
        }
      }
    });
  };

  const handleAction = async (action: string) => {
    if (action === 'approve') {
      handleApprove();
    } else if (action === 'return') {
      handleReturn();
    } else if (action === 'reject') {
      handleReject();
    }
  };

  const getStatusBadgeType = (status: string) => {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'error';
      case 'returned': return 'warning';
      default: return 'info';
    }
  };

  if (!business) {
    return (
      <View className={styles.page}>
        <View className={styles.emptyState}>
          <Text className={styles.emptyIcon}>📋</Text>
          <Text className={styles.emptyText}>暂无数据</Text>
        </View>
      </View>
    );
  }

  return (
    <View className={styles.page}>
      <ScrollView scrollY style={{ paddingBottom: 200 }}>
        <View className={styles.card}>
          <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
            <View>
              <Text style={{ fontSize: 36, fontWeight: 600, color: '#1A1A1A' }}>{business.typeName}</Text>
              <Text style={{ fontSize: 24, color: '#8C8C8C', marginTop: 8 }}>{business.businessNo}</Text>
            </View>
            <StatusBadge text={business.statusName} type={getStatusBadgeType(business.status) as any} />
          </View>

          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>不动产坐落</Text>
            <Text className={styles.infoValue}>{business.propertyAddress}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>申请人</Text>
            <Text className={styles.infoValue}>{business.applicantName}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>身份证号</Text>
            <Text className={styles.infoValue}>{business.idCard}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>当前节点</Text>
            <Text className={styles.infoValue}>{business.currentNodeName}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>提交时间</Text>
            <Text className={styles.infoValue}>{business.submissionTime}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>预计完成</Text>
            <Text className={styles.infoValue}>{business.estimatedTime}</Text>
          </View>
        </View>

        <View className={styles.card}>
          <Text className={styles.sectionTitle}>📎 材料清单</Text>
          {business.materials.map(m => (
            <View key={m.id} className={styles.infoRow}>
              <Text className={styles.infoLabel}>
                {m.required && <Text style={{ color: '#F53F3F' }}>* </Text>}
                {m.name}
              </Text>
              <StatusBadge
                text={m.uploaded ? '已上传' : '未上传'}
                type={m.uploaded ? 'success' : 'warning' as any}
              />
            </View>
          ))}
        </View>

        <View className={styles.card}>
          <Text className={styles.sectionTitle}>📝 审批流转记录</Text>
          <View className={styles.timeline}>
            {business.approvalHistory.length === 0 && (
              <Text style={{ fontSize: 28, color: '#8C8C8C', textAlign: 'center', padding: 32 }}>
                暂无审批记录
              </Text>
            )}
            {business.approvalHistory.map((record, index) => (
              <View key={record.id} className={styles.timelineItem}>
                <View
                  className={classnames(
                    styles.timelineDot,
                    record.status === 'approved' && styles.timelineDotSuccess,
                    record.status === 'rejected' && styles.timelineDotRejected,
                    record.status === 'returned' && styles.timelineDotReturned
                  )}
                >
                  {record.status === 'approved' ? '✓' : index + 1}
                </View>
                <View className={styles.timelineContent}>
                  <Text className={styles.timelineNode}>{record.nodeName}</Text>
                  <Text className={styles.timelineInfo}>
                    {record.operator} · {record.operatedAt} · {record.statusName}
                  </Text>
                  {record.comment && (
                    <Text className={styles.timelineComment}>{record.comment}</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>

        {showAction && (
          <View className={styles.card}>
            <Text className={styles.sectionTitle}>
              {showAction === 'return' ? '退回原因' : showAction === 'reject' ? '驳回原因' : '审批意见'}
            </Text>
            <Input
              style={{
                width: '100%',
                height: 160,
                backgroundColor: '#F2F3F5',
                borderRadius: 12,
                padding: 24,
                fontSize: 28
              }}
              placeholder="请输入意见或原因..."
              value={comment}
              onInput={(e) => setComment(e.detail.value)}
            />
          </View>
        )}
      </ScrollView>

      {business.status === 'pending' && (
        <View className={styles.actionBar}>
          {showAction ? (
            <>
              <Button
                className={classnames(styles.btn, styles.btnSecondary)}
                onClick={() => { setShowAction(null); setComment(''); }}
                disabled={loading}
              >
                取消
              </Button>
              <Button
                className={classnames(
                  styles.btn,
                  showAction === 'approve' && styles.btnPrimary,
                  showAction === 'return' && styles.btnWarning,
                  showAction === 'reject' && styles.btnDanger
                )}
                loading={loading}
                onClick={() => handleAction(showAction)}
              >
                确认提交
              </Button>
            </>
          ) : (
            <>
              <Button className={classnames(styles.btn, styles.btnDanger)} onClick={() => setShowAction('reject')}>
                驳回
              </Button>
              <Button className={classnames(styles.btn, styles.btnWarning)} onClick={() => setShowAction('return')}>
                退回补正
              </Button>
              <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={() => setShowAction('approve')}>
                通过
              </Button>
            </>
          )}
        </View>
      )}
    </View>
  );
};

export default ApprovalDetailPage;
