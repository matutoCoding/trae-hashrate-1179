import React, { useState, useEffect } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { useQueueStore } from '@/hooks/useQueueStore';
import StatusBadge from '@/components/StatusBadge';
import PriorityTag from '@/components/PriorityTag';
import styles from './index.module.scss';
import { TicketType } from '@/types/queue';

const businessTypes = ['首次登记', '转移登记', '抵押登记', '变更登记', '注销登记'];

const ticketTypes: { key: TicketType; name: string; desc: string }[] = [
  { key: 'normal', name: '普通号', desc: '按序排队' },
  { key: 'appointment', name: '预约号', desc: '提前预约' },
  { key: 'urgent', name: '加急号', desc: '优先办理' },
  { key: 'vip', name: 'VIP号', desc: '尊享通道' }
];

const HomePage: React.FC = () => {
  const {
    windows,
    processingTickets,
    stats,
    myTicket,
    fetchWindows,
    fetchProcessingTickets,
    fetchStats,
    fetchMyTicket,
    takeTicket
  } = useQueueStore();

  const [showTakeTicket, setShowTakeTicket] = useState(false);
  const [selectedBusiness, setSelectedBusiness] = useState('转移登记');
  const [selectedTicketType, setSelectedTicketType] = useState<TicketType>('normal');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchWindows();
    fetchProcessingTickets();
    fetchStats();
    fetchMyTicket();
  }, [fetchWindows, fetchProcessingTickets, fetchStats, fetchMyTicket]);

  const handleTakeTicket = async () => {
    if (!selectedBusiness) {
      Taro.showToast({ title: '请选择业务类型', icon: 'none' });
      return;
    }
    setLoading(true);
    try {
      const ticket = await takeTicket(selectedBusiness, selectedTicketType);
      Taro.showToast({ title: '取号成功：' + ticket.number, icon: 'success' });
      setShowTakeTicket(false);
    } catch (error) {
      console.error('[HomePage] 取号失败', error);
      Taro.showToast({ title: '取号失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  const getWindowStatusClass = (status: string) => {
    switch (status) {
      case 'busy': return styles.windowItemBusy;
      case 'idle': return styles.windowItemIdle;
      case 'offline': return styles.windowItemOffline;
      default: return '';
    }
  };

  const getWindowStatusText = (status: string) => {
    switch (status) {
      case 'busy': return '办理中';
      case 'idle': return '空闲';
      case 'offline': return '离线';
      default: return '';
    }
  };

  const getWindowStatusTextClass = (status: string) => {
    switch (status) {
      case 'busy': return styles.windowStatusBusy;
      case 'idle': return styles.windowStatusIdle;
      case 'offline': return styles.windowStatusOffline;
      default: return '';
    }
  };

  const currentCalling = processingTickets.find(t => t.status === 'processing') || processingTickets[0];

  return (
    <ScrollView scrollY className={styles.page}>
      <View className={styles.headerBanner}>
        <Text className={styles.bannerTitle}>不动产登记服务中心</Text>
        <Text className={styles.bannerSubtitle}>欢迎您，高效便捷办理不动产登记业务</Text>
        <View className={styles.statsRow}>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{stats?.totalWaiting || 0}</Text>
            <Text className={styles.statLabel}>等待人数</Text>
          </View>
          <View className={styles.statDivider} />
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{stats?.totalCalled || 0}</Text>
            <Text className={styles.statLabel}>已叫号</Text>
          </View>
          <View className={styles.statDivider} />
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{stats?.averageWaitTime || 0}</Text>
            <Text className={styles.statLabel}>平均等待(分)</Text>
          </View>
          <View className={styles.statDivider} />
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{stats?.totalCompleted || 0}</Text>
            <Text className={styles.statLabel}>已完成</Text>
          </View>
        </View>
      </View>

      <View className={styles.content}>
        {currentCalling && (
          <View className={styles.currentCalling}>
            <Text className={styles.callingTitle}>📢 正在叫号</Text>
            <Text className={styles.callingNumber}>{currentCalling.number}</Text>
            <View className={styles.callingInfo}>
              <Text>{currentCalling.businessType}</Text>
              <Text>
                {currentCalling.windowId === 'w1' ? '1号窗口' :
                currentCalling.windowId === 'w2' ? '2号窗口' :
                currentCalling.windowId === 'w3' ? '3号窗口' :
                currentCalling.windowId === 'w4' ? '4号窗口' :
                currentCalling.windowId === 'w5' ? '5号窗口' : '6号窗口'}
              </Text>
            </View>
          </View>
        )}

        {myTicket && (
          <View className={styles.section}>
            <View className={styles.sectionTitle}>
              <Text className={styles.sectionTitleText}>我的号码</Text>
            </View>
            <View className={styles.myTicketCard}>
              <View className={styles.myTicketHeader}>
                <View style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <Text className={styles.myTicketNumber}>{myTicket.number}</Text>
                  <PriorityTag
                    level={myTicket.type === 'vip' ? 'vip' : myTicket.priority as any}
                    text={myTicket.type === 'vip' ? 'VIP' : myTicket.type === 'urgent' ? '加急' : myTicket.type === 'appointment' ? '预约' : '普通'}
                  />
                </View>
                <View className={styles.myTicketWait}>
                  <Text className={styles.myTicketWaitValue}>{myTicket.estimatedWaitTime}</Text>
                  <Text className={styles.myTicketWaitLabel}>分钟后办理</Text>
                </View>
              </View>
              <View className={styles.myTicketInfo}>
                <View className={styles.myTicketInfoItem}>
                  <Text className={styles.myTicketInfoLabel}>业务类型</Text>
                  <Text className={styles.myTicketInfoValue}>{myTicket.businessType}</Text>
                </View>
                <View className={styles.myTicketInfoItem}>
                  <Text className={styles.myTicketInfoLabel}>取号时间</Text>
                  <Text className={styles.myTicketInfoValue}>{myTicket.createdAt}</Text>
                </View>
                <View className={styles.myTicketInfoItem}>
                  <Text className={styles.myTicketInfoLabel}>状态</Text>
                  <Text className={styles.myTicketInfoValue}>{myTicket.status === 'waiting' ? '等待中' : '办理中'}</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {!myTicket && (
          <View className={styles.section}>
            <Button
              className={styles.takeTicketBtn}
              loading={loading}
              onClick={() => setShowTakeTicket(true)}
            >
              立即取号
            </Button>
          </View>
        )}

        {showTakeTicket && (
          <View className={styles.takeTicketSection}>
            <View className={styles.sectionTitle}>
              <Text className={styles.sectionTitleText}>取号办理</Text>
            </View>

            <View className={styles.businessSelect}>
              <Text className={styles.businessLabel}>选择业务类型</Text>
              <View className={styles.businessOptions}>
                {businessTypes.map(type => (
                  <View
                    key={type}
                    className={classnames(
                      styles.businessOption, selectedBusiness === type && styles.businessOptionActive)}
                    onClick={() => setSelectedBusiness(type)}
                  >
                    <Text>{type}</Text>
                  </View>
                ))}
              </View>
            </View>

            <Text className={styles.businessLabel}>选择号码类型</Text>
            <View className={styles.ticketTypeGrid}>
              {ticketTypes.map(tt => (
                <View
                  key={tt.key}
                  className={classnames(styles.ticketTypeItem, selectedTicketType === tt.key && styles.ticketTypeItemActive)}
                  onClick={() => setSelectedTicketType(tt.key)}
                >
                  <Text className={styles.ticketTypeName}>{tt.name}</Text>
                  <Text className={styles.ticketTypeDesc}>{tt.desc}</Text>
                </View>
              ))}
            </View>

            <Button className={styles.takeTicketBtn} loading={loading} onClick={handleTakeTicket}>
              确认取号
            </Button>
          </View>
        )}

        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <Text className={styles.sectionTitleText}>窗口状态</Text>
          </View>
          <View className={styles.windowsGrid}>
            {windows.map(w => (
              <View key={w.id} className={classnames(styles.windowItem, getWindowStatusClass(w.status))}>
                <Text className={styles.windowName}>{w.name}</Text>
                <Text className={classnames(styles.windowStatus, getWindowStatusTextClass(w.status))}>
                  {getWindowStatusText(w.status)}
                </Text>
                {w.currentTicket && (
                  <>
                    <Text className={styles.windowTicket}>{w.currentTicket}</Text>
                    <Text className={styles.windowBusiness}>{w.businessType}</Text>
                  </>
                )}
              </View>
            ))}
          </View>
        </View>
      </View>
      </ScrollView>
  );
};

export default HomePage;
