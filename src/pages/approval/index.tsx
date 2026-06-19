import React, { useState, useEffect } from 'react';
import { View, Text, Button, ScrollView, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { approvalService } from '@/services/approvalService';
import { BusinessItem, ApprovalNode, ApprovalStatus } from '@/types/approval';
import ApprovalNodeCard from '@/components/ApprovalNodeCard';
import StatusBadge from '@/components/StatusBadge';
import styles from './index.module.scss';

const tabs = [
  { key: 'pending', name: '待办' },
  { key: 'all', name: '全部' },
  { key: 'completed', name: '已完成' },
  { key: 'returned', name: '退回/驳回' }
];

const nodeFilters = [
  { key: 'all', name: '全部节点' },
  { key: 'acceptance', name: '受理' },
  { key: 'review', name: '审核' },
  { key: 'registration', name: '登簿' }
];

const ApprovalPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('pending');
  const [activeNode, setActiveNode] = useState('all');
  const [businessList, setBusinessList] = useState<BusinessItem[]>([]);
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessItem | null>(null);
  const [showActionModal, setShowActionModal] = useState(false);
  const [comment, setComment] = useState('');

  useEffect(() => {
    loadData();
  }, [activeTab, activeNode]);

  const loadData = async () => {
    try {
      let data: BusinessItem[] = [];
      if (activeTab === 'pending') {
        data = await approvalService.getPendingBusiness();
      } else if (activeTab === 'completed') {
        data = await approvalService.getCompletedBusiness();
      } else if (activeTab === 'returned') {
        const all = await approvalService.getAllBusiness();
        data = all.filter(b => b.status === 'returned' || b.status === 'rejected');
      } else {
        data = await approvalService.getAllBusiness();
      }

      if (activeNode !== 'all') {
        data = data.filter(b => b.currentNode === activeNode);
      }

      setBusinessList(data);
    } catch (error) {
      console.error('[ApprovalPage] 加载审批数据失败', error);
    }
  };

  const getStats = () => {
    const pending = businessList.filter(b => b.status === 'pending').length;
    const completed = businessList.filter(b => b.status === 'approved').length;
    const returned = businessList.filter(b => b.status === 'returned').length;
    const rejected = businessList.filter(b => b.status === 'rejected').length;
    return { pending, completed, returned, rejected };
  };

  const handleCardClick = (business: BusinessItem) => {
    setSelectedBusiness(business);
    Taro.navigateTo({ url: '/pages/approval-detail/index?id=' + business.id });
  };

  const stats = getStats();
  const totalStats = {
    pending: businessList.filter(b => b.status === 'pending').length
  };

  const getTabCount = (key: string) => {
    switch (key) {
      case 'pending': return totalStats.pending;
      case 'all': return businessList.length;
      case 'completed': return stats.completed;
      case 'returned': return stats.returned + stats.rejected;
      default: return 0;
    }
  };

  return (
    <View className={styles.page}>
      <View className={styles.tabs}>
        {tabs.map(tab => (
          <View
            key={tab.key}
            className={classnames(styles.tabItem, activeTab === tab.key && styles.tabItemActive)}
            onClick={() => setActiveTab(tab.key)}
          >
            <Text>{tab.name}</Text>
            {getTabCount(tab.key) > 0 && (
              <View className={styles.tabBadge}>{getTabCount(tab.key)}</View>
            )}
          </View>
        ))}
      </View>

      <ScrollView scrollX className={styles.nodeFilter}>
        {nodeFilters.map(node => (
          <View
            key={node.key}
            className={classnames(styles.nodeChip, activeNode === node.key && styles.nodeChipActive)}
            onClick={() => setActiveNode(node.key)}
          >
            <Text>{node.name}</Text>
          </View>
        ))}
      </ScrollView>

      <ScrollView scrollY>
        <View className={styles.content}>
          {activeTab === 'pending' && (
            <View className={styles.statsRow}>
              <View className={styles.statCard}>
                <Text className={classnames(styles.statValue, styles.statValueWarning)}>{stats.pending}</Text>
                <Text className={styles.statLabel}>待处理</Text>
              </View>
              <View className={styles.statCard}>
                <Text className={classnames(styles.statValue, styles.statValueSuccess)}>{stats.completed}</Text>
                <Text className={styles.statLabel}>已通过</Text>
              </View>
              <View className={styles.statCard}>
                <Text className={classnames(styles.statValue, styles.statValueWarning)}>{stats.returned}</Text>
                <Text className={styles.statLabel}>已退回</Text>
              </View>
              <View className={styles.statCard}>
                <Text className={classnames(styles.statValue, styles.statValueError)}>{stats.rejected}</Text>
                <Text className={styles.statLabel}>已驳回</Text>
              </View>
            </View>
          )}

          {businessList.length > 0 ? (
            <View className={styles.listSection}>
              {businessList.map(business => (
                <ApprovalNodeCard
                  key={business.id}
                  business={business}
                  onClick={() => handleCardClick(business)}
                />
              ))}
            </View>
          ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>📋</Text>
              <Text className={styles.emptyText}>暂无审批数据</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default ApprovalPage;
