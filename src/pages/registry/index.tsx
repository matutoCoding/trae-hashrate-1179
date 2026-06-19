import React, { useState, useEffect } from 'react';
import { View, Text, Button, Input, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { registryService } from '@/services/registryService';
import { CertificateRecord } from '@/types/registry';
import StatusBadge from '@/components/StatusBadge';
import styles from './index.module.scss';

const tabs = [
  { key: 'ready', name: '待领取' },
  { key: 'pending', name: '制作中' },
  { key: 'received', name: '已领取' }
];

const RegistryPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('ready');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [allCertificates, setAllCertificates] = useState<CertificateRecord[]>([]);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    try {
      let data: CertificateRecord[] = [];
      if (activeTab === 'ready') {
        data = await registryService.getReadyCertificates();
      } else if (activeTab === 'pending') {
        data = await registryService.getPendingCertificates();
      } else if (activeTab === 'received') {
        data = await registryService.getReceivedCertificates();
      }
      setCertificates(data);
      setAllCertificates(data);
    } catch (error) {
      console.error('[RegistryPage] 加载证书数据失败', error);
    }
  };

  const handleSearch = async () => {
    if (!searchKeyword.trim()) {
      setCertificates(allCertificates);
      return;
    }
    try {
      const results = await registryService.searchCertificates(searchKeyword);
      const filtered = results.filter(r => {
        if (activeTab === 'ready') return r.status === 'ready';
        if (activeTab === 'pending') return r.status === 'pending';
        if (activeTab === 'received') return r.status === 'received' || r.status === 'mailed';
        return true;
      });
      setCertificates(filtered);
    } catch (error) {
      console.error('[RegistryPage] 搜索失败', error);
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

  const handleReceive = (cert: CertificateRecord) => {
    Taro.navigateTo({ url: '/pages/certificate-detail/index?id=' + cert.id });
  };

  const handleCardClick = (cert: CertificateRecord) => {
    Taro.navigateTo({ url: '/pages/certificate-detail/index?id=' + cert.id });
  };

  const getStats = async () => {
    try {
      const [ready, pending, received] = await Promise.all([
        registryService.getReadyCertificates(),
        registryService.getPendingCertificates(),
        registryService.getReceivedCertificates()
      ]);
      return {
        ready: ready.length,
        pending: pending.length,
        received: received.length
      };
    } catch {
      return { ready: 0, pending: 0, received: 0 };
    }
  };

  const [stats, setStats] = useState({ ready: 0, pending: 0, received: 0 });

  useEffect(() => {
    getStats().then(setStats);
  }, []);

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>证书领取中心</Text>
        <Text className={styles.headerSubtitle}>高效便捷的不动产权证书领取服务</Text>
        <View className={styles.searchBar}>
          <Text>🔍</Text>
          <Input
            className={styles.searchInput}
            placeholder="输入证书号/业务号/权利人"
            value={searchKeyword}
            onInput={(e) => setSearchKeyword(e.detail.value)}
            onConfirm={handleSearch}
          />
        </View>
      </View>

      <View className={styles.statsGrid}>
        <View className={styles.statCard}>
          <Text className={classnames(styles.statValue, styles.statValueReady)}>{stats.ready}</Text>
          <Text className={styles.statLabel}>待领取</Text>
        </View>
        <View className={styles.statCard}>
          <Text className={classnames(styles.statValue, styles.statValuePending)}>{stats.pending}</Text>
          <Text className={styles.statLabel}>制作中</Text>
        </View>
        <View className={styles.statCard}>
          <Text className={styles.statValue}>{stats.received}</Text>
          <Text className={styles.statLabel}>已领取</Text>
        </View>
      </View>

      <View className={styles.tabs}>
        {tabs.map(tab => (
          <View
            key={tab.key}
            className={classnames(styles.tabItem, activeTab === tab.key && styles.tabItemActive)}
            onClick={() => setActiveTab(tab.key)}
          >
            <Text>{tab.name}</Text>
          </View>
        ))}
      </View>

      <ScrollView scrollY>
        <View className={styles.content}>
          {certificates.length > 0 ? (
            certificates.map(cert => (
              <View
                key={cert.id}
                className={styles.certificateCard}
                onClick={() => handleCardClick(cert)}
              >
                <View className={styles.certHeader}>
                  <View>
                    <Text className={styles.certType}>{cert.businessType}</Text>
                    <Text className={styles.certNo}>{cert.certificateNo}</Text>
                  </View>
                  <StatusBadge text={cert.statusName} type={getStatusBadgeType(cert.status) as any} />
                </View>

                <View className={styles.certBody}>
                  <Text className={styles.certAddress}>📍 {cert.propertyAddress}</Text>
                  <View className={styles.certInfo}>
                    <View className={styles.certInfoItem}>
                      <Text className={styles.certInfoLabel}>权利人</Text>
                      <Text className={styles.certInfoValue}>{cert.ownerName}</Text>
                    </View>
                    <View className={styles.certInfoItem}>
                      <Text className={styles.certInfoLabel}>业务编号</Text>
                      <Text className={styles.certInfoValue}>{cert.businessNo}</Text>
                    </View>
                  </View>
                </View>

                <View className={styles.certFooter}>
                  <Text className={styles.certDate}>
                    发证日期：{cert.issueDate}
                    {cert.readyDate && ` | 可领取：${cert.readyDate}`}
                    {cert.receiveDate && ` | 领取日期：${cert.receiveDate}`}
                  </Text>
                  {cert.status === 'ready' && (
                    <Button
                      className={classnames(styles.actionBtn, styles.actionBtnPrimary)}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReceive(cert);
                      }}
                    >
                      领取登记
                    </Button>
                  )}
                  {cert.receiveType && (
                    <Text className={styles.certDate}>{cert.receiveTypeName}</Text>
                  )}
                </View>
              </View>
            ))
          ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>📜</Text>
              <Text className={styles.emptyText}>暂无证书数据</Text>
              <Text className={styles.emptyDesc}>证书制作完成后将在此处显示</Text>
            </View>
          )}

          <View className={styles.profileSection}>
            <View className={styles.profileHeader}>
              <View className={styles.avatar}>
                <Text>用</Text>
              </View>
              <View className={styles.profileInfo}>
                <Text className={styles.profileName}>当前用户</Text>
                <Text className={styles.profileId}>身份证：110***********1234</Text>
              </View>
            </View>
            <View className={styles.menuList}>
              <View className={styles.menuItem}>
                <View className={styles.menuItemLeft}>
                  <Text className={styles.menuIcon}>📋</Text>
                  <Text className={styles.menuTitle}>我的业务</Text>
                </View>
                <Text className={styles.menuArrow}>›</Text>
              </View>
              <View className={styles.menuItem}>
                <View className={styles.menuItemLeft}>
                  <Text className={styles.menuIcon}>📮</Text>
                  <Text className={styles.menuTitle}>邮寄地址管理</Text>
                </View>
                <Text className={styles.menuArrow}>›</Text>
              </View>
              <View className={styles.menuItem}>
                <View className={styles.menuItemLeft}>
                  <Text className={styles.menuIcon}>📞</Text>
                  <Text className={styles.menuTitle}>联系客服</Text>
                </View>
                <Text className={styles.menuArrow}>›</Text>
              </View>
              <View className={styles.menuItem}>
                <View className={styles.menuItemLeft}>
                  <Text className={styles.menuIcon}>⚙️</Text>
                  <Text className={styles.menuTitle}>设置</Text>
                </View>
                <Text className={styles.menuArrow}>›</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default RegistryPage;
