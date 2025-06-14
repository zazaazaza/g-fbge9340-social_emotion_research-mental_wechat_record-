//index.js
//获取应用实例
const app = getApp()
 let stu_id=''
 let stu_name=''
Page({
  data: {
    stu_id: '',
    stu_name: '',
    clientHeight:''
  },
  onLoad(){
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
  //协议
  goxieyi(){
   wx.navigateTo({
     url: '/pages/oppoint/oppoint',
   })
  },
  //获取输入款内容
  studentID(e){
    stu_id=e.detail.value
  },
  studentName(e){
    stu_name=e.detail.value
  },
  //登录事件
  goadmin(){
    let flag = false  //表示账户是否存在,false为初始值
    if(stu_id=='')
    {
      wx.showToast({
        icon:'none',
        title: '学号不能为空',
      })
    }else if(stu_name==''){
      wx.showToast({
        icon:'none',
        title: '姓名不能为空',
      })
    }else{
      // 保存用户名和密码
      wx.setStorageSync('stu_id', stu_id);
      wx.setStorageSync('stu_name', stu_name);
      // 显示登录成功提示
      wx.showToast({
        icon: 'success',
        title: '登录成功',
        duration: 500, // 提示持续时间，单位为毫秒
        success: function() {
          // 在提示显示完成后跳转
          setTimeout(function() {
            wx.navigateTo({
              url: '/pages/index/index',
            });
          }, 500); // 延迟与提示持续时间相同
        }
      });
    }
  },
})
 
