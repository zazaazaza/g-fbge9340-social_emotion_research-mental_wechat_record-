// pages/interview_agreement/interview_agreement.js
const db = wx.cloud.database().collection("interview")
Page({

  /**
   * 页面的初始数据
   */
  data: {
    signImg: '',
    stu_id: undefined,
    stu_name: undefined,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },
  signature() {
    wx.navigateTo({
        url: '/pages/interview_sign/interview_sign',
    });
  },
  submitSignature(){
    if (this.data.signImg == ''){
        wx.showToast({
            icon:'error',
            title: '请先填写签名',
        })
    } else {
        wx.showLoading({
            title: '正在上传中…'
        })
        const date = new Date().toISOString().substring(0, 10); // 获取日期
        const stu_id = wx.getStorageSync('stu_id');
        const stu_name = wx.getStorageSync('stu_name')
        const filePath = wx.getStorageSync('signImg')
        wx.cloud.uploadFile({
            cloudPath: "interview/sign/" + stu_id + "_" + stu_name + "_" + date + ".png",
            filePath: filePath,
            success: (res) => {
                db.add({
                    data: {
                        "stu_id": stu_id,
                        "stu_name": stu_name,
                        "fileID": res.fileID
                    }
                }).then( res => {
                    wx.hideLoading()
                    wx.navigateTo({
                        url: '/pages/interview/interview',
                    });
                })
            },
            fail: (err) => {
                wx.showToast({
                    icon:'error',
                    title: '服务器错误，请稍后尝试',
                })
            }
        })
    }
  }
})