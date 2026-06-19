import React, { useState, useEffect } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { queueService } from '@/services/queueService';
import { QueueTicket } from '@/types/queue';
import QueueCard from '@/components/QueueCard';
import StatusBadge from '@/components/StatusBadge';
import PriorityTag from '@/components/PriorityTag';
import styles from './index.module.scss';

const tabs = [
  { key: 'all', name: '全部' },
  { key: 'vip', name: 'VIP队列' },
  { key: 'urgent', name: '加急队列' },
  { key: 'appointment', name: '预约队列' },
  { key: 'normal', name: '普通队列' }
];

const QueuePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [vipTickets, setVipTickets] = useState<QueueTicket[]>([]);
  const [urgentTickets, setUrgentTickets] = useState<QueueTicket[]>([]);
  const [appointmentTickets, setAppointmentTickets] = useState<QueueTicket[]>([]);
  const [normalTickets, setNormalTickets] = useState<QueueTicket[]>([]);
  const [allTickets, setAllTickets] = useState<QueueTicket[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [vip, urgent, appointment, normal] = await Promise.all([
        queueService.getHighPriorityTickets(),
        queueService.getHighPriorityTickets(),
        queueService.getAppointmentTickets(),
        queueService.getNormalTickets()
      ]);

      const vipList = vip.filter(t => t.type === 'vip');
      const urgentList = urgent.filter(t => t.type === 'urgent');
      setVipTickets(vipList);
      setUrgentTickets(urgentList);
      setAppointmentTickets(appointment);
      setNormalTickets(normal);

      const sortedAll = [...vipList, ...urgentList, ...appointment, ...normal].sort((a, b) => {
        const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });
      setAllTickets(sortedAll);
    } catch (error) {
      console.error('[QueuePage] 加载队列数据失败', error);
    }
  };

  const handleCallNow = async (ticket: QueueTicket) => {
    Taro.showModal({
      title: '确认叫号',
      content: `是否立即叫号 ${ticket.number}？`,
      success: async (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '叫号成功', icon: 'success' });
          loadData();
        }
      }
    });
  };

  const handleInsertFront = async (ticket: QueueTicket) => {
    Taro.showModal({
      title: 'VIP插队',
      content: `是否将 ${ticket.number} 插入队首？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            await queueService.insertVIPTicket(ticket, 0);
            Taro.showToast({ title: '插队成功', icon: 'success' });
            loadData();
          } catch (error) {
            console.error('[QueuePage] VIP插队失败', error);
          }
        }
      }
    });
  };

  const getDisplayList = () => {
    switch (activeTab) {
      case 'vip': return vipTickets;
      case 'urgent': return urgentTickets;
      case 'appointment': return appointmentTickets;
      case 'normal': return normalTickets;
      default: return allTickets;
    }
  };

  const getTabCount = (key: string) => {
    switch (key) {
      case 'vip': return vipTickets.length;
      case 'urgent': return urgentTickets.length;
      case 'appointment': return appointmentTickets.length;
      case 'normal': return normalTickets.length;
      default: return allTickets.length;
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

      <ScrollView scrollY>
        <View className={styles.content}>
          <View className={styles.statsCards}>
            <View className={classnames(styles.statCard, styles.statCardVip)}>
              <Text className={styles.statLabel}>VIP客户</Text>
              <Text className={classnames(styles.statValue, styles.statValueVip)}>{vipTickets.length}</Text>
            </View>
            <View className={classnames(styles.statCard, styles.statCardUrgent)}>
              <Text className={styles.statLabel}>加急件</Text>
              <Text className={classnames(styles.statValue, styles.statValueUrgent)}>{urgentTickets.length}</Text>
            </View>
            <View className={classnames(styles.statCard, styles.statCardAppointment)}>
              <Text className={styles.statLabel}>预约件</Text>
              <Text className={classnames(styles.statValue, styles.statValueAppointment)}>{appointmentTickets.length}</Text>
            </View>
            <View className={classnames(styles.statCard, styles.statCardNormal)}>
              <Text className={styles.statLabel}>普通件</Text>
              <Text className={styles.statValue}>{normalTickets.length}</Text>
            </View>
          </View>

          {activeTab === 'all' && (
            <>
              {vipTickets.length > 0 && (
                <>
                  <View className={styles.sectionHeader}>
                    <Text className={styles.sectionTitle}>⭐ VIP 优先队列</Text>
                    <Text className={styles.sectionCount}>共 {vipTickets.length} 人</Text>
                  </View>
                  <View className={styles.vipHeader}>
                    <Text className={styles.vipHeaderTitle}>VIP尊享通道</Text>
                  </View>
                  <View className={styles.vipList}>
                    {vipTickets.map((ticket, index) => (
                      <View key={ticket.id} className={styles.vipItem}>
                        <View className={styles.vipItemLeft}>
                          <Text className={styles.vipItemNumber}>{ticket.number}</Text>
                          <View className={styles.vipItemInfo}>
                            <Text className={styles.vipItemName}>{ticket.applicantName}</Text>
                            <Text className={styles.vipItemBusiness}>{ticket.businessType}</Text>
                          </View>
                        </View>
                        <View className={styles.vipItemRight}>
                          <Text className={styles.vipItemTime}>等待 {ticket.estimatedWaitTime}分钟</Text>
                          <Button
                            className={styles.vipItemAction}
                            onClick={() => handleInsertFront(ticket)}
                          >
                            插队优先
                          </Button>
                        </View>
                      </View>
                    ))}
                  </View>
                </>
              )}

              {urgentTickets.length > 0 && (
                <View className={styles.urgentList}>
                  <View className={styles.sectionHeader}>
                    <Text className={styles.sectionTitle}>🔥 加急队列</Text>
                    <Text className={styles.sectionCount}>共 {urgentTickets.length} 人</Text>
                  </View>
                  <View className={styles.urgentHeader}>
                    <Text className={styles.vipHeaderTitle}>加急优先处理</Text>
                  </View>
                  <View className={styles.urgentListContent}>
                    {urgentTickets.map(ticket => (
                      <View key={ticket.id} className={styles.urgentItem}>
                        <View className={styles.vipItemLeft}>
                          <Text className={styles.urgentItemNumber}>{ticket.number}</Text>
                          <View className={styles.vipItemInfo}>
                            <Text className={styles.vipItemName}>{ticket.applicantName}</Text>
                            <Text className={styles.vipItemBusiness}>{ticket.businessType}</Text>
                          </View>
                        </View>
                        <View className={styles.vipItemRight}>
                          <PriorityTag level="high" text="加急" />
                          <Button
                            className={styles.vipItemAction}
                            style={{ backgroundColor: '#F53F3F' }}
                            onClick={() => handleCallNow(ticket)}
                          >
                            立即叫号
                          </Button>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {appointmentTickets.length > 0 && (
                <>
                  <View className={styles.sectionHeader} style={{ marginTop: 32 }}>
                    <Text className={styles.sectionTitle}>📅 预约队列</Text>
                    <Text className={styles.sectionCount}>共 {appointmentTickets.length} 人</Text>
                  </View>
                  {appointmentTickets.map(ticket => (
                    <QueueCard key={ticket.id} ticket={ticket} />
                  ))}
                </>
              )}

              {normalTickets.length > 0 && (
                <>
                  <View className={styles.sectionHeader} style={{ marginTop: 32 }}>
                    <Text className={styles.sectionTitle}>📋 普通队列</Text>
                    <Text className={styles.sectionCount}>共 {normalTickets.length} 人</Text>
                  </View>
                  {normalTickets.map(ticket => (
                    <QueueCard key={ticket.id} ticket={ticket} />
                  ))}
                </>
              )}
            </>
          )}

          {activeTab !== 'all' && (
            <>
              {getDisplayList().length > 0 ? (
                getDisplayList().map(ticket => (
                  <QueueCard
                    key={ticket.id}
                    ticket={ticket}
                    onClick={() => Taro.navigateTo({ url: '/pages/queue-detail/index?id=' + ticket.id })}
                  />
                ))
              ) : (
                <View className={styles.emptyState}>
                  <Text className={styles.emptyIcon}>📭</Text>
                  <Text className={styles.emptyText}>暂无排队数据</Text>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default QueuePage;
