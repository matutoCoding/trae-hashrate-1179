import React from 'react';
import { View } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

export interface PriorityTagProps {
  level: 'high' | 'medium' | 'low' | 'vip';
  text: string;
}

const PriorityTag: React.FC<PriorityTagProps> = ({ level, text }) => {
  return (
    <View className={classnames(styles.tag, styles[level])}>
      {text}
    </View>
  );
};

export default PriorityTag;
