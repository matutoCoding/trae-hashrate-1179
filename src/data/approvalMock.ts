import { BusinessItem, ApprovalNode, ApprovalStatus } from '@/types/approval';

export const approvalNodeMap: Record<ApprovalNode, string> = {
  acceptance: '受理',
  review: '审核',
  registration: '登簿'
};

export const approvalStatusMap: Record<ApprovalStatus, string> = {
  pending: '待处理',
  approved: '已通过',
  rejected: '已驳回',
  returned: '已退回'
};

export const mockBusinessList: BusinessItem[] = [
  {
    id: 'b1',
    businessNo: 'BD202606200001',
    type: 'transfer',
    typeName: '转移登记',
    propertyAddress: '北京市朝阳区建国路88号SOHO现代城A座1801室',
    applicantName: '张某',
    idCard: '110101199001011234',
    currentNode: 'acceptance',
    currentNodeName: '受理',
    status: 'pending',
    statusName: '待受理',
    submissionTime: '2026-06-20 09:00:00',
    estimatedTime: '2026-06-23 17:00:00',
    approvalHistory: [],
    materials: [
      { id: 'm1', name: '不动产权证书', required: true, uploaded: true, uploadTime: '2026-06-20 09:00:00' },
      { id: 'm2', name: '买卖合同', required: true, uploaded: true, uploadTime: '2026-06-20 09:02:00' },
      { id: 'm3', name: '身份证明', required: true, uploaded: true, uploadTime: '2026-06-20 09:03:00' },
      { id: 'm4', name: '完税证明', required: true, uploaded: false }
    ]
  },
  {
    id: 'b2',
    businessNo: 'BD202606200002',
    type: 'mortgage',
    typeName: '抵押登记',
    propertyAddress: '上海市浦东新区陆家嘴环路1000号恒隆大厦3501室',
    applicantName: '李某',
    idCard: '310101198505055678',
    currentNode: 'review',
    currentNodeName: '审核',
    status: 'pending',
    statusName: '待审核',
    submissionTime: '2026-06-19 14:30:00',
    estimatedTime: '2026-06-22 17:00:00',
    approvalHistory: [
      {
        id: 'ah1',
        node: 'acceptance',
        nodeName: '受理',
        operator: '王受理',
        status: 'approved',
        statusName: '已通过',
        comment: '材料齐全，同意受理',
        operatedAt: '2026-06-19 15:00:00'
      }
    ],
    materials: [
      { id: 'm5', name: '不动产权证书', required: true, uploaded: true },
      { id: 'm6', name: '抵押合同', required: true, uploaded: true },
      { id: 'm7', name: '身份证明', required: true, uploaded: true }
    ]
  },
  {
    id: 'b3',
    businessNo: 'BD202606200003',
    type: 'first_registration',
    typeName: '首次登记',
    propertyAddress: '广州市天河区珠江新城华夏路10号富力中心2801室',
    applicantName: '王某',
    idCard: '440101199208089012',
    currentNode: 'registration',
    currentNodeName: '登簿',
    status: 'pending',
    statusName: '待登簿',
    submissionTime: '2026-06-18 10:00:00',
    estimatedTime: '2026-06-21 17:00:00',
    approvalHistory: [
      {
        id: 'ah2',
        node: 'acceptance',
        nodeName: '受理',
        operator: '赵受理',
        status: 'approved',
        statusName: '已通过',
        comment: '材料完整，符合受理条件',
        operatedAt: '2026-06-18 11:00:00'
      },
      {
        id: 'ah3',
        node: 'review',
        nodeName: '审核',
        operator: '刘审核',
        status: 'approved',
        statusName: '已通过',
        comment: '审核通过，权属清晰',
        operatedAt: '2026-06-19 16:00:00'
      }
    ],
    materials: [
      { id: 'm8', name: '土地权属来源证明', required: true, uploaded: true },
      { id: 'm9', name: '建设工程规划许可证', required: true, uploaded: true },
      { id: 'm10', name: '竣工验收证明', required: true, uploaded: true },
      { id: 'm11', name: '测绘报告', required: true, uploaded: true }
    ]
  },
  {
    id: 'b4',
    businessNo: 'BD202606200004',
    type: 'change',
    typeName: '变更登记',
    propertyAddress: '深圳市南山区科技园南区高新南一道8号创维大厦1205室',
    applicantName: '陈某',
    idCard: '440301198808083456',
    currentNode: 'acceptance',
    currentNodeName: '受理',
    status: 'returned',
    statusName: '已退回补正',
    submissionTime: '2026-06-20 08:30:00',
    estimatedTime: '2026-06-24 17:00:00',
    approvalHistory: [
      {
        id: 'ah4',
        node: 'acceptance',
        nodeName: '受理',
        operator: '孙受理',
        status: 'returned',
        statusName: '已退回',
        comment: '请补充变更原因证明文件',
        operatedAt: '2026-06-20 09:30:00'
      }
    ],
    materials: [
      { id: 'm12', name: '不动产权证书', required: true, uploaded: true },
      { id: 'm13', name: '变更证明材料', required: true, uploaded: false }
    ]
  },
  {
    id: 'b5',
    businessNo: 'BD202606200005',
    type: 'cancellation',
    typeName: '注销登记',
    propertyAddress: '杭州市西湖区文三路478号华星时代广场C座901室',
    applicantName: '刘某',
    idCard: '330101199101017890',
    currentNode: 'review',
    currentNodeName: '审核',
    status: 'rejected',
    statusName: '已驳回',
    submissionTime: '2026-06-17 15:00:00',
    estimatedTime: '2026-06-20 17:00:00',
    approvalHistory: [
      {
        id: 'ah5',
        node: 'acceptance',
        nodeName: '受理',
        operator: '周受理',
        status: 'approved',
        statusName: '已通过',
        comment: '材料齐全',
        operatedAt: '2026-06-17 16:00:00'
      },
      {
        id: 'ah6',
        node: 'review',
        nodeName: '审核',
        operator: '吴审核',
        status: 'rejected',
        statusName: '已驳回',
        comment: '该不动产存在查封，无法办理注销登记',
        operatedAt: '2026-06-19 10:00:00'
      }
    ],
    materials: [
      { id: 'm14', name: '不动产权证书', required: true, uploaded: true },
      { id: 'm15', name: '注销申请书', required: true, uploaded: true }
    ]
  },
  {
    id: 'b6',
    businessNo: 'BD202606200006',
    type: 'transfer',
    typeName: '转移登记',
    propertyAddress: '成都市锦江区春熙路东段1号阳光百货25楼2508室',
    applicantName: '周某',
    idCard: '510101199303034567',
    currentNode: 'registration',
    currentNodeName: '登簿',
    status: 'approved',
    statusName: '已完成',
    submissionTime: '2026-06-15 09:00:00',
    estimatedTime: '2026-06-18 17:00:00',
    approvalHistory: [
      {
        id: 'ah7',
        node: 'acceptance',
        nodeName: '受理',
        operator: '郑受理',
        status: 'approved',
        statusName: '已通过',
        comment: '同意受理',
        operatedAt: '2026-06-15 10:00:00'
      },
      {
        id: 'ah8',
        node: 'review',
        nodeName: '审核',
        operator: '钱审核',
        status: 'approved',
        statusName: '已通过',
        comment: '审核通过',
        operatedAt: '2026-06-16 15:00:00'
      },
      {
        id: 'ah9',
        node: 'registration',
        nodeName: '登簿',
        operator: '冯登簿',
        status: 'approved',
        statusName: '已通过',
        comment: '已完成登簿',
        operatedAt: '2026-06-17 16:00:00'
      }
    ],
    materials: [
      { id: 'm16', name: '不动产权证书', required: true, uploaded: true },
      { id: 'm17', name: '买卖合同', required: true, uploaded: true },
      { id: 'm18', name: '身份证明', required: true, uploaded: true },
      { id: 'm19', name: '完税证明', required: true, uploaded: true }
    ]
  }
];
