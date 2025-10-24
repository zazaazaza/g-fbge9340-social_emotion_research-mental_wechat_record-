App({
  onLaunch() {
    wx.cloud.init({
        env: 'mental-test-2ggyy92g8a28f224'
    })
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)
    // 登录
    wx.login({
      success: res => {
            console.log("=======" + res.code)
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
      }
    })
        // 冷启动时恢复选中状态
        const tabBarSelectedIndex = wx.getStorageSync('TAB_BAR_INDEX') || 0;
        this.globalData.tabBarSelectedIndex = tabBarSelectedIndex;
  },

  globalData: {
    userInfo: null,
    tabBarSelectedIndex: 0 // 必须初始化
  },

  // onLaunch() {
  //   // 冷启动时恢复选中状态
  //   const tabBarSelectedIndex = wx.getStorageSync('TAB_BAR_INDEX') || 0;
  //   this.globalData.tabBarSelectedIndex = tabBarSelectedIndex;
  // }
})
