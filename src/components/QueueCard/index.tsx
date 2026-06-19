import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import { QueueTicket } from '@/types/queue';
import StatusBadge from '@/components/StatusBadge';
import PriorityTag from '@/components/PriorityTag';
import styles from './index.module.scss';

export interface QueueCardProps {
  ticket: QueueTicket;
  onClick?: () => void;
}

const QueueCard: React.FC<QueueCardProps> = ({ ticket, onClick }) => {
  const getStatusType = (status: string) => {
    switch (status) {
      case 'waiting': return 'pending';
      case 'calling': return 'warning';
      case 'processing': return 'info';
      case 'completed': return 'success';
      case 'cancelled': return 'error';
      default: return 'info';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'waiting': return '等待中';
      case 'calling': return '叫号中';
      case 'processing': return '办理中';
      case 'completed': return '已完成';
      case 'cancelled': return '已取消';
      default: return '未知';
    }
  };

  const getPriorityText = () => {
    if (ticket.type === 'vip') return 'VIP';
    if (ticket.type === 'urgent') return '加急';
    if (ticket.type === 'appointment') return '预约';
    return '普通';
  };

  const getPriorityLevel = () => {
    if (ticket.type === 'vip') return 'vip';
    return ticket.priority;
  };

  return (
    <View
      className={classnames(
        styles.card,
        ticket.type === 'vip' && styles.vipCard,
        ticket.type === 'urgent' && styles.urgentCard
      )}
      onClick={onClick}
    >
      <View className={styles.header}>
        <View className={styles.numberSection}>
          <Text className={styles.ticketNumber}>{ticket.number}</Text>
          <PriorityTag level={getPriorityLevel() as any} text={getPriorityText()} />
        </View>
        <StatusBadge text={getStatusText(ticket.status)} type={getStatusType(ticket.status) as any} />
      </View>

      <View className={styles.infoRow}>
        <Text className={styles.infoLabel}>业务类型</Text>
        <Text className={styles.infoValue}>{ticket.businessType}</Text>
      </View>

      <View className={styles.infoRow}>
        <Text className={styles.infoLabel}>申请人</Text>
        <Text className={styles.infoValue}>{ticket.applicantName}</Text>
      </View>

      <View className={styles.infoRow}>
        <Text className={styles.infoLabel}>取号时间</Text>
        <Text className={styles.infoValue}>{ticket.createdAt}</Text>
      </View>

      {ticket.windowId && (
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>办理窗口</Text>
          <Text className={styles.infoValue}>
            {ticket.windowId === 'w1' ? '1号窗口' :
             ticket.windowId === 'w2' ? '2号窗口' :
             ticket.windowId === 'w3' ? '3号窗口' :
             ticket.windowId === 'w4' ? '4号窗口' :
             ticket.windowId === 'w5' ? '5号窗口' : '6号窗口'}
          </Text>
        </View>
      )}

      {ticket.status === 'waiting' && ticket.estimatedWaitTime > 0 && (
        <View className={styles.footer}>
          <View className={styles.waitTime}>
            <Text>预计等待</Text>
            <Text className={styles.waitTimeValue}>{ticket.estimatedWaitTime}</Text>
            <Text>分钟</Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default QueueCard;
