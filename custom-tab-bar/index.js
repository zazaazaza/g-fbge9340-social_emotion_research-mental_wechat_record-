// Component({
//   data: {
//     selected: 0,  // 当前选中的 tab
//     list: [
//       { pagePath: "/pages/login/login", text: "语音量表1" },
//       { pagePath: "/pages/interview_main/interview_main", text: "访谈" },
//       { pagePath: "/pages/scale_login/scale_login", text: "语音量表2" }
//     ]
//   },
//   methods: {
//     switchTab(e) {
//       const index = e.currentTarget.dataset.index;
//       const url = this.data.list[index].pagePath;
      
//       wx.switchTab({
//         url: url,
//         success: () => {
//           this.setData({ selected: index });
//         },
//         fail: (err) => {
//           console.error("跳转失败:", err);
//         }
//       });
//     }
//   }
// });

// custom-tab-bar/index.js
// Component({
//   data: {
//     selected: 0,
//     list: [
//       { pagePath: "/pages/login/login", text: "语音量表1" },
//       { pagePath: "/pages/interview_main/interview_main", text: "访谈" },
//       { pagePath: "/pages/scale_login/scale_login", text: "语音量表2" }
//     ]
//   },
//   lifetimes: {
//     attached() {
//       const app = getApp();
//       this.setData({ selected: app.globalData.currentTab });
//     }
//   },
//   methods: {
//     switchTab(e) {
//       const index = e.currentTarget.dataset.index;
//       const app = getApp();
//       app.globalData.currentTab = index;
//       wx.reLaunch({
//         url: this.data.list[index].pagePath
//       });
//       // 存储到全局
//       app.globalData.currentTab = index;
//     }
//   },
//   // custom-tab-bar/index.js
//   lifetimes: {
//     attached() {
//       const app = getApp();
//       console.log('组件初始化，读取全局选中状态:', app.globalData.currentTab);
//       this.setData({ selected: app.globalData.currentTab });
//     }
//   },
// });

Component({
  data: {
    selected: 0, // 当前选中索引
    list: [
      {
        pagePath: "/pages/login/login",
        text: "语音量表1",
        iconPath: "/images/login.png",
        selectedIconPath: "/images/login_select.png"
      },
      {
        pagePath: "/pages/interview_main/interview_main",
        text: "访谈",
        iconPath: "/images/interview.png",
        selectedIconPath: "/images/interview_select.png"
      },
      {
        pagePath: "/pages/scale_login/scale_login",
        text: "语音量表2",
        iconPath: "/images/login.png",
        selectedIconPath: "/images/login_select.png"
      }
    ]
  },

  lifetimes: {
    // 组件挂载时从全局读取选中状态
    attached() {
      const app = getApp();
      this.setData({
        selected: app.globalData.tabBarSelectedIndex || 0
      });
    }
  },

  methods: {
    // 切换Tab
    switchTab(e) {
      const index = e.currentTarget.dataset.index;
      const app = getApp();
      
      // 更新组件状态
      this.setData({ selected: index });
      
      // 存储到全局
      app.globalData.tabBarSelectedIndex = index;
      
      // 跳转页面
      wx.reLaunch({
        url: this.data.list[index].pagePath,
        success: () => {
          console.log("跳转成功，当前Tab:", index);
        }
      });
    }
  }
});