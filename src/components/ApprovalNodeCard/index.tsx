import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import { BusinessItem, ApprovalNode } from '@/types/approval';
import StatusBadge from '@/components/StatusBadge';
import styles from './index.module.scss';

export interface ApprovalNodeCardProps {
  business: BusinessItem;
  onClick?: () => void;
}

const ApprovalNodeCard: React.FC<ApprovalNodeCardProps> = ({ business, onClick }) => {
  const nodes: { key: ApprovalNode; name: string }[] = [
    { key: 'acceptance', name: '受理' },
    { key: 'review', name: '审核' },
    { key: 'registration', name: '登簿' }
  ];

  const getNodeStatus = (node: ApprovalNode): string => {
    const currentIndex = nodes.findIndex(n => n.key === business.currentNode);
    const nodeIndex = nodes.findIndex(n => n.key === node);

    if (nodeIndex < currentIndex) return 'completed';
    if (nodeIndex > currentIndex) return 'pending';

    if (business.status === 'approved') return 'completed';
    if (business.status === 'rejected') return 'rejected';
    if (business.status === 'returned') return 'returned';
    return 'current';
  };

  const getStatusType = () => {
    switch (business.status) {
      case 'pending': return 'warning';
      case 'approved': return 'success';
      case 'rejected': return 'error';
      case 'returned': return 'warning';
      default: return 'info';
    }
  };

  return (
    <View className={styles.card} onClick={onClick}>
      <View className={styles.header}>
        <View>
          <Text className={styles.businessNo}>{business.businessNo}</Text>
          <View>
            <Text className={styles.businessType}>{business.typeName}</Text>
          </View>
          <Text className={styles.address}>{business.propertyAddress}</Text>
        </View>
        <StatusBadge text={business.statusName} type={getStatusType() as any} />
      </View>

      <View className={styles.infoRow}>
        <Text className={styles.infoLabel}>申请人</Text>
        <Text className={styles.infoValue}>{business.applicantName}</Text>
      </View>

      <View className={styles.nodeSection}>
        <Text className={styles.nodeTitle}>审批进度</Text>
        <View className={styles.nodeTimeline}>
          {nodes.map((node, index) => {
            const nodeStatus = getNodeStatus(node.key);
            return (
              <View className={styles.nodeItem} key={node.key}>
                {index < nodes.length - 1 && (
                  <View
                    className={classnames(
                      styles.nodeLine,
                      nodeStatus === 'completed' && getNodeStatus(nodes[index + 1].key) !== 'pending' && styles.nodeLineCompleted
                    )}
                  />
                )}
                <View
                  className={classnames(
                    styles.nodeDot,
                    styles[nodeStatus]
                  )}
                >
                  {nodeStatus === 'completed' ? '✓' : index + 1}
                </View>
                <Text
                  className={classnames(
                    styles.nodeName,
                    nodeStatus === 'current' && styles.nodeCurrentName
                  )}
                >
                  {node.name}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <View className={styles.footer}>
        <Text className={styles.timeInfo}>提交：{business.submissionTime}</Text>
        <Text className={styles.timeInfo}>预计：{business.estimatedTime}</Text>
      </View>
    </View>
  );
};

export default ApprovalNodeCard;
