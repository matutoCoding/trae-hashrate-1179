import React from 'react';
import { View } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

export interface StatusBadgeProps {
  text: string;
  type?: 'success' | 'warning' | 'error' | 'info' | 'pending' | 'vip';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ text, type = 'info' }) => {
  return (
    <View className={classnames(styles.badge, styles[type])}>
      {text}
    </View>
  );
};

export default StatusBadge;
