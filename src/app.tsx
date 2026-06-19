import React, { useEffect } from 'react';
import { useDidShow, useDidHide } from '@tarojs/taro';
import { QueueProvider } from './hooks/useQueueStore';
import './app.scss';

function App(props: { children: React.ReactNode }) {
  useEffect(() => {
    console.log('[App] 应用初始化');
  }, []);

  useDidShow(() => {
    console.log('[App] 应用显示');
  });

  useDidHide(() => {
    console.log('[App] 应用隐藏');
  });

  return (
    <QueueProvider>
      {props.children}
    </QueueProvider>
  );
}

export default App;
