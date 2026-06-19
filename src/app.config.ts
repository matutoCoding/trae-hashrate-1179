export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/queue/index',
    'pages/approval/index',
    'pages/registry/index',
    'pages/business-detail/index',
    'pages/approval-detail/index',
    'pages/queue-detail/index',
    'pages/certificate-detail/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#1E5AA8',
    navigationBarTitleText: '不动产登记',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F4F6FA'
  },
  tabBar: {
    color: '#8C8C8C',
    selectedColor: '#1E5AA8',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '排队叫号'
      },
      {
        pagePath: 'pages/queue/index',
        text: '优先级队列'
      },
      {
        pagePath: 'pages/approval/index',
        text: '审批流程'
      },
      {
        pagePath: 'pages/registry/index',
        text: '登记中心'
      }
    ]
  }
})
