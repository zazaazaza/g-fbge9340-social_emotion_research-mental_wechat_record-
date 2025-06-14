Page({
  data: {
    studentId: '',
    name: '',
    clientHeight: ''  // 添加高度数据用于布局
  },

  onLoad() {
    // 获取设备高度用于布局适配
    var that = this;
    wx.getSystemInfo({ 
      success: function (res) { 
        that.setData({ 
          clientHeight: res.windowHeight
        }); 
      } 
    });
  },

  // 学号输入处理
  studentID(e) {
    this.setData({ 
      studentId: e.detail.value 
    });
  },

  // 姓名输入处理
  studentName(e) {
    this.setData({ 
      name: e.detail.value 
    });
  },

  // 登录提交
  goadmin() {
    const { studentId, name } = this.data;
    
    if (!studentId) {
      wx.showToast({ 
        icon: 'none',
        title: '学号不能为空' 
      });
      return;
    }
    
    if (!name) {
      wx.showToast({ 
        icon: 'none',
        title: '姓名不能为空' 
      });
      return;
    }
    
    // 存储用户信息
    wx.setStorageSync('stu_id', studentId);
    wx.setStorageSync('stu_name', name);
    
    // 添加登录成功提示
    wx.showToast({
      icon: 'success',
      title: '登录成功',
      duration: 500,
      success: () => {
        setTimeout(() => {
          // 跳转到量表录音主页面
          wx.navigateTo({
            url: '/pages/scale_list/scale_list'
          });
        }, 500);
      }
    });
  }
})