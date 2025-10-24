// pages/interview_main/interview_main.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    stu_id: '',
    stu_name: '',
  },

  /**
   * 生命周期函数--监听页面加载
   */
    onLoad() {
        const res = wx.getDeviceInfo();
        if (res.system.toLowerCase().includes("ios")){
            wx.showModal({
                title: '提示',
                content: 'ios部分版本可能存在录音失败，请ios用户进入录音界面之后先录音任意长度的一小段音频并上传。\n如果上传失败，需要请切换至android手机。也可能是手机拒绝了录音授权。',
                showCancel: true, // 是否显示取消按钮
                confirmText: '已知', // 确定按钮文字
              });
        }
        var that=this
        wx.getSystemInfo({ 
        success: function (res) { 
            console.log(res.windowHeight)
            that.setData({ 
                clientHeight:res.windowHeight
            }); 
        } 
        }) 
    },
    //获取输入款内容
    studentID(e){
        this.setData({
            stu_id: e.detail.value
        })
    },
    studentName(e){
        this.setData({
            stu_name: e.detail.value
        })
    },
    goadmin(){
        let flag = false
        if(this.data.stu_id == ''){
            wx.showToast({
                icon:'none',
                title: '学号不能为空',
              })
        }else if(this.data.stu_name == ''){
            wx.showToast({
                icon:'none',
                title: '姓名不能为空',
              })
        } else {
            // 保存用户名和密码
            wx.setStorageSync('stu_id', this.data.stu_id);
            wx.setStorageSync('stu_name', this.data.stu_name);
            wx.showToast({
                icon: 'success',
                title: '信息登记成功',
                duration: 1000, // 提示持续时间，单位为毫秒
                success: function() {
                  // 在提示显示完成后跳转
                  setTimeout(function() {
                 
                    wx.navigateTo({
                      url: '/pages/interview_agreement/interview_agreement',
                      fail: (err) => {
                        console.error('信息登记跳转失败详情:', err);
                      }
                    });
                  }, 500); // 延迟与提示持续时间相同
                }
              });
        }
    }
})