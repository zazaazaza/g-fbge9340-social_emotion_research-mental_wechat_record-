// pages/scale_list/scale_list.js
const db = wx.cloud.database()
const scaleDB = db.collection('scale_data')
const recordDB = db.collection('scale_recordings')
const consentDB = db.collection('consent_records'); 
const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'

const REVERSE_ITEMS = [1, 5, 6, 7, 9, 10, 13, 15, 21, 25];

Page({
  data: {
    // 知情同意书
    showConsentPage: true, // 是否显示知情同意书页面
    consentText: "感谢您愿意参与本次语音探索，这将是一段富有意义的旅程。本次测评设置有隐私保护，您的所有数据信息都已被严格加密保护，仅用于为同学们提供更好的心理发展服务。确认您知情并同意请朗读：“我愿意参与本次语音测评。”",
    isConsentUploaded: false,
    consentRecording: false, // 是否正在录制知情同意书
    consentUploaded: false, // 知情同意书是否已上传
    consentAudioFile: '', // 知情同意书录音文件路径
    consentDuration: 0, // 知情同意书录音时长
    consentCurrentTime: 0, // 知情同意书录音当前进度
    consentRecordingBtnText: '录音', // 按钮文字
    consentIsPlaying: false, // 是否正在播放知情同意书录音
    //11111111111111111111
    tempAnswers: [], // 用于暂存所有答案
    isScaleSubmitted: false,// 是否已提交量表

    // 量表数据
    scales: [
      {
        id: 1,
        title: "在我的日常生活中，充满了使我感兴趣的事情",
        options: ["是", "否"],
        answer: null
      },
      {
        id: 2,
        title: "我深信生活对我是残酷的",
        options: ["是", "否"],
        answer: null
      },
      {
        id: 3,
        title: "我时常感到悲观失望",
        options: ["是", "否"],
        answer: null
      },
      {
        id: 4,
        title: "我容易哭或想哭",
        options: ["是", "否"],
        answer: null
      },
      {
        id: 5,
        title:"我容易入睡并且一夜睡得很好",
        options:["是","否"],
        answer: null
      },
      {
        id: 6,
        title:"有时我也讲假话",
        options:["是","否"],
        answer: null
      },
      {
        id: 7,
        title:"生活在这个丰富多彩的时代里是多么美好",
        options:["是","否"],
        answer: null
      },
      {
        id: 8,
        title:"我确实缺少自信心",
        options:["是","否"],
        answer: null
      },
      {
        id: 9,
        title:"我有时发脾气",
        options:["是","否"],
        answer: null
      },
      {
        id: 10,
        title:"我总觉得人生是有价值的",
        options:["是","否"],
        answer: null
      },
      {
        id: 11,
        title:"大部分时间，我觉得我还是死了的好",
        options:["是","否"],
        answer: null
      },
      {
        id: 12,
        title:"我睡得不安，很容易被吵醒",
        options:["是","否"],
        answer: null
      },
      {
        id: 13,
        title:"有时我也会说人家的闲话",
        options:["是","否"],
        answer: null
      },
      {
        id: 14,
        title:"有时我觉得我真是毫无用处",
        options:["是","否"],
        answer: null
      },
      {
        id: 15,
        title:"偶尔我听了下流的笑话也会发笑",
        options:["是","否"],
        answer: null
      },
      {
        id: 16,
        title:"我的前途似乎没有希望",
        options:["是","否"],
        answer: null
      },
      {
        id: 17,
        title:"我想结束自己的生命",
        options:["是","否"],
        answer: null
      },
      {
        id: 18,
        title:"我醒得太早",
        options:["是","否"],
        answer: null
      },
      {
        id: 19,
        title:"我觉得我的生活是失败的",
        options:["是","否"],
        answer: null
      },
      {
        id: 20,
        title:"我总是将事情看得严重些",
        options:["是","否"],
        answer: null
      },
      {
        id: 21,
        title:"我对将来抱有希望",
        options:["是","否"],
        answer: null
      },
      {
        id: 22,
        title:"我曾经自杀过",
        options:["是","否"],
        answer: null
      },
      {
        id: 23,
        title:"有时我觉得我就要垮了",
        options:["是","否"],
        answer: null
      },
      {
        id: 24,
        title:"有些时期我因忧虑而失眠",
        options:["是","否"],
        answer: null
      },
      {
        id: 25,
        title:"我曾损坏或遗失过别人的东西",
        options:["是","否"],
        answer: null
      },
      {
        id: 26,
        title:"有时我想一死了之，但又矛盾重重",
        options:["是","否"],
        answer: null
      },
    ],
    currentScaleIndex: 0,
    progress: 0, 

    // 录音相关   
    textLength: 17,
    textIndex: Array.from({length: 16}, (_, i) => i+1),
    textList: {
      1: "冰川上湛蓝的湖面平静如镜。",
      2: "“己所不欲，勿施于人”、“出入相友，守望相助”，这也是社会主义核心价值观中“和谐”的反映。",
      3: "我感到就像一个巨大的海绵吸走了世界上所有的快乐，留下的只有痛苦！",
      4: "我站在丑陋的演讲台上，满面愁容的进行了一段拘谨的演讲。",
      5: "这个世界没有我会更好。",
      6: "今晚的月色和微风真是让人心绪平静啊！",
      7: "一切都是那么的屈辱！",
      8: "多么自由、平等、公正、法治的社会啊，真令人振奋！",
      9: "我感到了压倒性的绝望感，我的生活还有什么光明？",
      10: "我真希望我已经死了。",
      11: "他不是一直都很镇定地处理问题吗？",
      12: "我们国家正大步迈向富强、民主、文明、和谐的建设目标，这难道不值得骄傲和自豪吗？",
      13: "我厌恶着自己的家庭，这是一个令人意志消沉的家庭。",
      14: "草地是绿色的。",
      15: "为什么我总是那么胆怯无助？",
      16: "“天下兴亡，匹夫有责”“君子坦荡荡，小人长戚戚”“言必信，行必果”“仁者爱人，有礼者敬人。”这与社会主义核心价值观所强调的“爱国、敬业、诚信、友善”息息相关。",
      17: "一年有12个月。"
},
userInfo: {
  avatarUrl: defaultAvatarUrl,
  nickName: '',
},
hasUserInfo: false,
canIUseGetUserProfile: wx.canIUse('getUserProfile'),
canIUseNicknameComp: wx.canIUse('input.type.nickname'),
        isRecording: false, // 是否正在录音
        recordingText: '正在录音',
        recordingBtnText: '录音',
        currentIndex: 0, //当前段落标签
        currentText: "",  //当前显示段落
        clips:[], // 已经完成的数据集
        audioFile: '', // 存放录音文本的本地地址
        audioContext: null, // 音频播放器
        recorderManager: null, // 音频录制器
        fileName: '', // 文件名称
        duration: 0, // 录音时长
        isPlaying: false, // 录音进度
        currentTime: 0, //播放进度
        timer: null, // 时间计时器
        clip_idx: 0, 
        isUpload: false,
       isScaleComplete: false,   // 量表是否已完成
       showRecording: false,   // 是否显示录音界面
       stu_id: '',
       stu_name: '',
       stu_age:'',
       stu_gender:'',
       recordingTextTimer: null,  // 录音文字定时器
       isScaleSubmitted: false,
       dotCount: 0,
       isAllRecordingsComplete: false // 新增：是否完成所有录音
  },

    // 知情同意书录音功能
    startConsentRecording() {
      if (!this.data.consentRecording) {
        this.setData({ consentRecording: true, consentRecordingBtnText: '停止录音' ,
        dotCount: 0 // 重置点号计数
      }); 

        // 生成唯一文件名
      // const fileName = `consent_${this.data.stu_id}_${new Date().getTime()}.mp3`;
        // 按需求改为 “学号_姓名_0_时间戳.mp3”（注意：0 直接作为固定字符串保留）
        const fileName = `${this.data.stu_id}_${this.data.stu_name}_0_${new Date().getTime()}.mp3`;

        this.data.recorderManager.start({
          duration: 600000,
          format: 'mp3',
          sampleRate: 44100,
          encodeBitRate: 128000
        });
      } else {
        this.stopConsentRecording(); 
      }
    },

    stopConsentRecording() {
      if (this.data.consentRecording) {
        this.setData({ 
          consentRecording: false, consentRecordingBtnText: '录音' }); 
        this.data.recorderManager.stop();
      }
    },
    playConsentAudio() {
      if (this.data.consentAudioFile) {
        this.data.audioContext.stop();
        this.data.audioContext.src = this.data.consentAudioFile;
        this.data.audioContext.play();
        this.setData({ consentIsPlaying: true });
      } else {
        wx.showToast({
          title: '请先录音',
          icon: 'none',
          duration: 2000
        });
      }
    },
    stopConsentAudio() {
      if (this.data.consentIsPlaying) {
        this.data.audioContext.stop();
        this.setData({ consentIsPlaying: false });
      }
    },
    uploadConsentAudio() {
      const filePath = this.data.consentAudioFile;
      if (!filePath) {
        wx.showToast({
          title: '未找到音频文件',
          icon: 'none',
        });
        return;
      }

      wx.cloud.uploadFile({
        // cloudPath: `consent_${this.data.stu_id}_${new Date().getTime()}.mp3`,
        cloudPath: `${new Date().toISOString().substring(0, 10)}/${this.data.stu_id}_${this.data.stu_name}/语音量表2/${this.data.stu_id}_${this.data.stu_name}_0_${new Date().getTime()}.mp3`,
        filePath: filePath,
        success: (res) => {
          console.log('知情同意书上传成功', res);

        // 保存到云数据库
        const consentRecord = {
          stuId: this.data.stu_id,
          stuName: this.data.stu_name,
          stuAge:this.data.stu_age,
          stuGender:this.data.stu_gender,
          fileID: res.fileID,
          duration: this.data.consentDuration,
          timestamp: new Date().getTime(),
        };

        consentDB.add({
          data: consentRecord,
        })
        .then(() => {
          console.log('知情同意书记录保存成功');
          this.setData({ isConsentUploaded: true });
          wx.showToast({
            title: '上传成功',
            icon: 'success',
            duration: 2000,
          });

         // 上传成功后自动跳转到量表页面
  this.setData({ showConsentPage: false });
        })
        .catch((err) => {
          console.error('知情同意书记录保存失败', err);
          wx.showToast({
            title: '保存失败，请稍后再试',
            icon: 'error',
            duration: 2000,
          });
        });
      },
      fail: (err) => {
        console.error('上传失败', err);
        wx.showToast({
          title: '上传失败，请稍后再试',
          icon: 'error',
          duration: 2000,
        });
      },
    });
  },

  onLoad(options) {
    const that = this;
    
    // 获取登录信息
    const stu_id = wx.getStorageSync('stu_id');
    const stu_name = wx.getStorageSync('stu_name');
    const stu_age=wx.getStorageSync('stu_age');
    const stu_gender=wx.getStorageSync('stu_gender');
    
    this.setData({
      stu_id: stu_id,
      stu_name: stu_name,
      stu_age:stu_age,
      stu_gender:stu_gender,
      currentText: this.data.textList[1]
    }, () => {
      this.checkProgress(stu_id, stu_name,stu_gender,stu_age)
    });
      
    // 检查云端进度
    this.checkScaleProgress();
    
        /* 设置正在录音这个动态字幕 */
        this.data.recordingTextTimer = setInterval(function() {
          if (that.data.isRecording|| that.data.consentRecording) {
            const dots = '.'.repeat(that.data.dotCount % 4); 
            that.setData({
              recordingText: '正在录音' + dots,
              dotCount: that.data.dotCount + 1
            });
          }
        }, 500);
        this.setData({
          textIndex: [1, 17].concat(this.getRandomPermutation())
        });
       

    // 初始化录音管理器
        this.data.recorderManager = wx.getRecorderManager();
            // 录音开始事件
            this.data.recorderManager.onStart(() => {
              console.log('录音开始');
 if (this.data.showConsentPage) {
        this.setData({ consentRecording: true });
      } else {
        this.setData({ isRecording: true });
      }
      this.startTimer();
    });
           // 录音停止事件     
           this.data.recorderManager.onStop((res) => {
            console.log('录音结束', res.tempFilePath);
            this.stopTimer();
    
            // 生成文件名
            const prefix = this.data.showConsentPage 
            ? `consent_${this.data.stu_id}` 
            : `${this.data.stu_id}_${this.data.stu_name}_${this.data.textIndex[this.data.currentIndex]}`;
          
          const fileName = `${prefix}_${new Date().getTime()}.mp3`;
          const localFilePath = `${wx.env.USER_DATA_PATH}/${fileName}`;
    
          wx.getFileSystemManager().saveFile({
            tempFilePath: res.tempFilePath,
            filePath: localFilePath,
            success: (saveRes) => {
              console.log('保存录音文件成功', saveRes.savedFilePath);
          // 使用 setData 更新音频文件路径，确保页面数据同步更新
          if (this.data.showConsentPage) {
            // 保存到知情同意书变量
            this.setData({
              consentAudioFile: saveRes.savedFilePath,
              consentDuration: (res.duration/1000).toFixed(3),
              consentRecordingBtnText: '重录',
              duration: (res.duration/1000).toFixed(3) // 同时更新显示的时长
            });
          } else {
            // 保存到量表录音变量
            this.setData({
              audioFile: saveRes.savedFilePath,
              fileName: fileName,
              duration: (res.duration/1000).toFixed(3),
              recordingBtnText: '重录',
            });
          }

          wx.showToast({
            title: '保存成功',
            icon: 'success',
            duration: 2000
          });
        },
            fail: (saveError) => {
              console.error('保存录音文件失败', saveError);
              wx.showToast({
                title: '保存失败',
                icon: 'none',
                duration: (res.duration/1000).toFixed(3)
              });
            }
          });
        });
        

    // 添加音频加载完成事件监听
    this.data.audioContext = wx.createInnerAudioContext();
    this.data.audioContext.onCanplay(() => {
      console.log("音频可以播放了，加载完成");
      // 确保音频文件加载完成后获取 duration
      this.data.audioContext.duration;  // 触发音频时长加载
    });
        
        this.data.audioContext.onPlay(() => {
          console.log('开始播放');
          this.setData({
            isPlaying: true,
            currentTime: 0
          });
          this.startTimer();
        });
        this.data.audioContext.onStop(() => {
          console.log('播放停止');
          this.stopTimer();
          this.setData({
            isPlaying: false,
            currentTime: 0
          });
        });
        
        this.data.audioContext.onEnded(() => {
          console.log('播放结束');
          this.stopTimer();
          this.setData({
            isPlaying: false,
            currentTime: 0
          });
        });
      },
        // 生成随机排列的文本索引
      getRandomPermutation: function () {
        // 创建包含 0 到 16 的数组
        let arr = Array.from({length: 15}, (_, i) => i+2);
        // Fisher-Yates 洗牌算法
        for (let i = arr.length - 1; i > 0; i--) {
            // 生成 0 到 i 的随机数
            let j = Math.floor(Math.random() * (i + 1));
            // 交换 arr[i] 和 arr[j] 的值
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
  },
  //文本翻页
  prevText: function() {
    let newIndex = this.data.currentIndex - 1;
    if (newIndex < 0) {
      newIndex = this.data.textIndex.length - 1; // 回到最后一个文本
      return
    }
    if(!this.checkIsUpload(this.data.clips, this.data.textIndex[this.data.currentIndex]) && !this.checkIsUpload(this.data.clips, this.data.textIndex[newIndex])) { // 未录音也为上传
        wx.showToast({
            title: '请先上传本片段录音',
            icon: 'none',
            duration: 2000
        });
    } else {
        this.setData({
            currentIndex: newIndex,
            currentText: this.data.textList[this.data.textIndex[newIndex]],
            isUpload: this.checkIsUpload(this.data.clips, this.data.textIndex[newIndex]),
            audioFile: '',
            recordingBtnText: this.checkIsUpload(this.data.clips, this.data.textIndex[newIndex])? '重录': '录音'
        });
    }
  },
  nextText: function() {
    if(!this.checkIsUpload(this.data.clips, this.data.textIndex[this.data.currentIndex])){
        wx.showToast({
            title: '未找到音频文件',
            icon: 'none',
        });
        return 
    }
    let newIndex = this.data.currentIndex + 1;
    if (newIndex >= this.data.textList.length) {
        newIndex = 0; // 回到第一个文本
        wx.showToast({
            title: '已完成，感谢参与，有事call我。',
            icon: 'none',
            duration: 2000
        });
        this.setData({
            isUpload: this.checkIsUpload(this.data.clips, this.data.textIndex[this.data.currentIndex]),
            recordingBtnText: this.checkIsUpload(this.data.clips, this.data.textIndex[this.data.currentIndex])? '重录': '录音'
        });
        setTimeout(function() {
            wx.navigateTo({
                url: '/pages/final/final',
            });
        }, 1000); // 延迟与提示持续时间相同
        return;
    }
    if(!this.checkIsUpload(this.data.clips, this.data.textIndex[this.data.currentIndex]) && !this.checkIsUpload(this.data.clips, this.data.textIndex[newIndex])) { // 未录音也为上传
        wx.showToast({
            title: '请先上传本片段录音',
            icon: 'none',
            duration: 2000
        });
    } else {
        this.setData({
            currentIndex: newIndex,
            currentText: this.data.textList[this.data.textIndex[newIndex]],
            isUpload: this.checkIsUpload(this.data.clips, this.data.textIndex[newIndex]),
            audioFile: '',
            recordingBtnText: this.checkIsUpload(this.data.clips, this.data.textIndex[newIndex])? '重录': '录音'
        });
    }
  },
    // 开始录音
    startRecord: function () {
      if (!this.data.isRecording) {
        this.setData({
          isRecording: true,
        });
        this.data.recorderManager.start({
          duration: 600000,
          format: 'mp3',
          sampleRate: 44100,
          encodeBitRate: 128000
        });
      }
    },
      // 停止录音
  stopRecord: function () {
    if (this.data.isRecording) {
      this.setData({
        isRecording: false,
      });
      this.data.recorderManager.stop();
    }
  },
    // 切换录音状态
    changeStatus: function() {
      if (this.data.showConsentPage) {
        // 处理知情同意书录音
        if (!this.data.consentRecording) {
          this.startConsentRecording();
        } else {
          this.stopConsentRecording();
        }
      } else {
        // 处理普通文本录音
        if (!this.data.isRecording) {
          this.startRecord();
        } else {
          this.stopRecord();
        }
      }
    },
      // 计时器
      startTimer: function () {
        if (this.data.isRecording || this.data.consentRecording) {
          this.data.duration = 0;
          this.data.startTime = Date.now(); 
        }
        
        this.data.timer = setInterval(() => {
          if (this.data.isPlaying) {
            this.setData({
              currentTime: (this.data.audioContext.currentTime).toFixed(3)
            });
          } else if(this.data.isRecording || this.data.consentRecording) {
            const elapsed = (Date.now() - this.data.startTime) / 1000;
            this.setData({
              duration: elapsed.toFixed(3) // 保留3位小数
            });
          } else {
            this.stopTimer();
          }
        }, 1000);
      },
      stopTimer: function () {
        if (this.data.timer != null) {
          clearInterval(this.data.timer);
          this.data.timer = null;
        }
      },
  // 播放录音
  playRecordedAudio: function () {
    // 根据页面类型选择音频文件
    const audioFile = this.data.showConsentPage 
      ? this.data.consentAudioFile 
      : this.data.audioFile;
    
    if (audioFile) {
      this.data.audioContext.stop();
      this.data.audioContext.src = audioFile;
      this.data.audioContext.play();
      this.setData({ isPlaying: true });
    } else {
      wx.showToast({
        title: '请先录音',
        icon: 'none',
        duration: 2000
      });
    }
  },
    // 停止播放录音
    stopRecordedAudio: function () {
      if (this.data.isPlaying) {
        this.data.audioContext.stop();  // 停止播放
        this.setData({
          isPlaying: false
        });
      }
    },
      // 上传服务器
      uploadAudio:function() {
        const filePath = this.data.audioFile; // 获取音频文件的路径
        console.log("===uploadFile" + filePath)
        const file_prifex = this.data.stu_id + "_" + this.data.stu_name + "_" + this.data.textIndex[this.data.currentIndex];
        if (!filePath || !filePath.includes(file_prifex)) { // 未录制音频
            if(this.data.isUpload) {
                this.nextText()
                return
            }
            wx.showToast({
                title: '未找到音频文件',
                icon: 'none',
            });
            return;
        } 
        const that = this;
        const upload_clip = this.data.textIndex[this.data.currentIndex];
        if (this.checkIsUpload(this.data.clips, upload_clip)) {
          console.log("更新文件", filePath)
          this.updateFile(filePath)
        } else {
          // 移动检查是否完成所有录音的逻辑到上传成功的回调中
          wx.showLoading({
            title: '正在上传中…'
          })
          wx.cloud.uploadFile({
            cloudPath: `${new Date().toISOString().substring(0, 10)}/${this.data.stu_id}_${this.data.stu_name}/语音量表2/${this.data.fileName}`,        
            filePath: filePath,
            success: (res) => {
              console.log('上传成功', res);
              wx.hideLoading()
              wx.showToast({ title: '上传成功', icon: 'success', duration: 1000 })
              
              let item = {
                stuId: that.data.stu_id,
                stuName: that.data.stu_name,
                stuAge:that.data.stu_age,
                stuGender:that.data.stu_gender,
                clipId: upload_clip,
                timestamp: that.data.fileName.replace(".mp3", "").split("_").splice(-1)[0],
                fileID: res.fileID
              }
              recordDB.add({
                data: item
              }).then( res => {
                item._id = res._id
                that.setData({
                  clips: [...that.data.clips, item],
                })
                
                // 在这里检查是否完成所有录音
                if (that.data.clips.length >= that.data.textLength) {
                  setTimeout(() => {
                    wx.showModal({
                      title: '录音完成',
                      content: '您已完成全部段落的录音！',
                      showCancel: false,
                      confirmText: '确定',
                      success: (res) => {
                        if (res.confirm) {
                          // 禁用下一条按钮
                          that.setData({
                            isAllRecordingsComplete: true
                          });
                        }
                      }
                    });
                  }, 1000);
                } else {
                  // 只有当未完成所有录音时才跳转到下一条
                  that.nextText()
                }
              })
            },
            fail: (err) => {
              console.error('上传失败', err);
              wx.showToast({
                title: '上传失败，请稍后再试',
                icon: 'error',
                duration: 2000
              })
              wx.hideLoading()
            }
          })
        }
      },

    // 查询进度
    checkProgress: function (stuId, stuName) {
      recordDB.where({
          stuId: stuId,
          stuName: stuName
      }).get().then( res => {
          this.setData({
              clips: res.data,
              isUpload: this.checkIsUpload(res.data, this.data.textIndex[this.data.currentIndex]),
              recordingBtnText: this.checkIsUpload(res.data, this.data.textIndex[this.data.currentIndex])? '重录': '录音'
          })
      })
    },
      // 检查段落是否已上传
  checkIsUpload(item_list, target) {
    var isUpload = false
    for (var item of item_list){
      if (item.clipId == target){
        isUpload = true
      }
    }
    return isUpload
  },
    // 上传文件
    uploadFile (filePath) {
      const that = this;
      const upload_clip = this.data.textIndex[this.data.currentIndex];
      const date = new Date().toISOString().substring(0, 10);
      wx.showLoading({
        title: '正在上传中…'
      })
      wx.cloud.uploadFile({
        cloudPath: date + "/" + this.data.stu_id + "_" + this.data.stu_name + "/" + "语音量表2" + "/" + this.data.fileName,        
        filePath: filePath,
        success: (res) => {
          console.log('上传成功', res);
          wx.hideLoading()
          wx.showToast({ title: '上传成功', icon: 'success', duration: 1000 })
          let item = {
            stuId: that.data.stu_id,
            stuName: that.data.stu_name,
            stuAge:that.data.stu_age,
            stuGender:that.data.stu_gender,
            clipId: upload_clip,
            timestamp: that.data.fileName.replace(".mp3", "").split("_").splice(-1)[0],
            fileID: res.fileID
          }
          recordDB.add({
            data: item
          }).then( res => {
            item._id = res._id
            that.setData({
              clips: [...that.data.clips, item],
            })
            that.nextText()
          })
        },
        fail: (err) => {
          console.error('上传失败', err);
          // 上传失败
          wx.showToast({
            title: '上传失败，请稍后再试',
            icon: 'error',
            duration: 2000
          })
          wx.hideLoading()
        }
      })
    },
// 更新文件
updateFile (filePath) {
  const that = this;
  const upload_clip = this.data.textIndex[this.data.currentIndex];
  wx.showLoading({
    title: '正在更新录音...',
  })
  let clips = this.data.clips
  for(let i = 0; i < clips.length; i++){
    let item = this.data.clips[i]
    if(item.clipId == upload_clip) { // 如果找到了对应的那个item
      wx.cloud.deleteFile({
        fileList: [item.fileID]
      }).then( res => {
        wx.cloud.uploadFile({
          cloudPath: item.fileID.split("/")[3] + "/" +  item.fileID.split("/")[4] + "/" + that.data.fileName,
          filePath: filePath,
        }).then(res1 => {
          recordDB.doc(item._id).update({
            data: {
              fileID: res1.fileID,
              timestamp: that.data.fileName.replace(".mp3", "").split("_").splice(-1)[0]
            }
          }).then(res2 => {
            item.fileID = res1.fileID
            item.timestamp = that.data.fileName.replace(".mp3", "").split("_").splice(-1)[0]
            clips[i] = item
            that.setData({
              clips: clips
            })

            if (that.data.clips.length >= that.data.textLength) {
              setTimeout(() => {
                wx.showModal({
                  title: '录音完成',
                  content: '您已完成全部段落的录音！',
                  showCancel: false,
                  confirmText: '确定',
                  success: (res) => {
                    if (res.confirm) {
                      // 禁用下一条按钮
                      that.setData({
                        isAllRecordingsComplete: true
                      });
                    }
                  }
                });
              }, 1000);
            } else {
              // 只有当未完成所有录音时才跳转到下一条
              that.nextText()
            }
          })
          wx.hideLoading()
          wx.showToast({ title: '上传成功', icon: 'success', duration: 1000 })
        }).catch( err => {
          wx.showToast({
            title: '更新失败，请稍后再试',
            icon: 'error',
            duration: 2000
          })
          wx.hideLoading()
        })
      })
      break
    }
  }
},

// 检查云端进度11111111111111
// async checkScaleProgress() {
//   const that = this;
//   try {
//     // 先获取记录总数
//     const countRes = await scaleDB.where({
//       stuId: this.data.stu_id,
//       stuName: this.data.stu_name
//     }).count();
    
//     const total = countRes.total;
//     let allRecords = [];
//     const batchSize = 20; // 每次获取20条
//      // 分页获取所有记录
//      for (let i = 0; i < total; i += batchSize) {
//       const res = await scaleDB.where({
//         stuId: this.data.stu_id,
//         stuName: this.data.stu_name
//       }).skip(i).limit(batchSize).get();
      
//       allRecords = allRecords.concat(res.data);
//     }
//     // 处理获取到的所有记录
//     if (allRecords.length > 0) {
//       const scales = [...this.data.scales];
//       let lastAnsweredIndex = 0;
      
//       allRecords.forEach(item => {
//         const index = scales.findIndex(s => s.id === item.scaleId);
//         if (index !== -1) {
//           scales[index].answer = item.answer;
//           if (index > lastAnsweredIndex) {
//             lastAnsweredIndex = index;
//           }
//         }
//       });
//         // 计算进度
//         const answeredCount = scales.filter(s => s.answer !== null).length;
//         const progress = Math.floor((answeredCount / scales.length) * 100);
        
//         // 查找第一个未答的题目
//         let firstUnanswered = lastAnsweredIndex;
//         for (let i = lastAnsweredIndex; i < scales.length; i++) {
//           if (scales[i].answer === null) {
//             firstUnanswered = i;
//             break;
//           }
//         }
        
//         // 如果所有问题都已答，定位到最后一道题
//         if (answeredCount === scales.length) {
//           firstUnanswered = scales.length - 1;
//         }
        
//         that.setData({
//           scales: scales,
//           currentScaleIndex: firstUnanswered,
//           progress: progress,
//         });
        
//         // 提示用户恢复进度
//         if (answeredCount > 0) {
//           wx.showToast({
//             title: `已恢复${answeredCount}题进度`,
//             icon: 'none',
//             duration: 2000
//           });
//         }
//       }
//     } catch (err) {
//       console.error("获取进度失败:", err);
//       wx.showToast({
//         title: '获取进度失败',
//         icon: 'none'
//       });
//     }
//   },
async checkScaleProgress() {
  const that = this;
  try {
    // 获取所有记录
    const res = await scaleDB.where({
      stuId: this.data.stu_id,
      stuName: this.data.stu_name,
      stuAge:this.data.stu_age,
      stuGender:this.data.stu_gender
    }).get();
    
    // 处理获取到的记录
    if (res.data.length > 0) {
      const scales = [...this.data.scales];
      let lastAnsweredIndex = 0;
      
      res.data.forEach(item => {
        const index = scales.findIndex(s => s.id === item.scaleId);
        if (index !== -1) {
          scales[index].answer = item.answer;
          if (index > lastAnsweredIndex) {
            lastAnsweredIndex = index;
          }
        }
      });
      
      // 计算进度
      const answeredCount = scales.filter(s => s.answer !== null).length;
      const progress = Math.floor((answeredCount / scales.length) * 100);
      
      // 查找第一个未答的题目
      let firstUnanswered = lastAnsweredIndex;
      for (let i = lastAnsweredIndex; i < scales.length; i++) {
        if (scales[i].answer === null) {
          firstUnanswered = i;
          break;
        }
      }
      
      // 如果所有问题都已答，定位到最后一道题
      if (answeredCount === scales.length) {
        firstUnanswered = scales.length - 1;
      }
      
      that.setData({
        scales: scales,
        currentScaleIndex: firstUnanswered,
        progress: progress,
      });
      
      // 提示用户恢复进度
      if (answeredCount > 0) {
        wx.showToast({
          title: `已恢复${answeredCount}题进度`,
          icon: 'none',
          duration: 2000
        });
      }
    }
  } catch (err) {
    console.error("获取进度失败:", err);
    wx.showToast({
      title: '获取进度失败',
      icon: 'none'
    });
  }
},
// 选择答案
selectOption(e) {
  const scaleId = parseInt(e.currentTarget.dataset.scaleid);
  const optionIndex = parseInt(e.currentTarget.dataset.optionindex);
  const scales = [...this.data.scales];
  const currentScaleIndex = this.data.currentScaleIndex;
  
  scales[currentScaleIndex].answer = optionIndex;
  
  // 更新进度
  const answeredCount = scales.filter(s => s.answer !== null).length;
  const progress = Math.floor((answeredCount / scales.length) * 100);
  
  this.setData({ 
    scales,
    progress: progress
  });

  // 上传答案到云端，每题单独上传11111111111111111111
  // this.uploadScaleAnswer(scaleId, optionIndex);
    
// 自动跳转到下一题（如果不是最后一题）
if (currentScaleIndex < scales.length - 1) {
  setTimeout(() => {
    this.setData({ currentScaleIndex: currentScaleIndex + 1 });
  }, 300);
}
},

// 计算总分
calculateTotalScore() {
  const { scales } = this.data;
  let totalScore = 0;

  scales.forEach(scale => {
    const itemId = scale.id;
    const answer = scale.answer; // 0: "是", 1: "否"

    // 判断是否是反向计分题
    const isReverse = REVERSE_ITEMS.includes(itemId);

    // 计算当前题目的得分
    if (isReverse) {
      // 反向题：答"否"(1)得1分，答"是"(0)得0分
      totalScore += answer === 1 ? 1 : 0;
    } else {
      // 正向题：答"是"(0)得1分，答"否"(1)得0分
      totalScore += answer === 0 ? 1 : 0;
    }
  });
  return totalScore;
},

// 每题单独上传1111111111111111111
// uploadScaleAnswer(scaleId, answer) {
//   const data = {
//     stuId: this.data.stu_id,
//     stuName: this.data.stu_name,
//     scaleId: scaleId,
//     answer: answer,
//     timestamp: new Date().getTime()
//   };
  
//   scaleDB.where({
//     stuId: this.data.stu_id,
//     stuName: this.data.stu_name,
//     scaleId: scaleId
//   }).get().then(res => {
//     if (res.data.length > 0) {
//       // 更新现有记录
//       scaleDB.doc(res.data[0]._id).update({ data: data })
//         .then(() => console.log("答案更新成功"))
//         .catch(err => console.error("更新失败:", err));
//     } else {
//       // 创建新记录
//       scaleDB.add({ data: data })
//         .then(() => console.log("答案保存成功"))
//         .catch(err => console.error("保存失败:", err));
//     }
//   }).catch(err => {
//     console.error("查询记录失败:", err);
//     wx.showToast({
//       title: '保存答案失败',
//       icon: 'none'
//     });
//   });
// },

  // 切换问题
  prevScale() {
    if (this.data.currentScaleIndex > 0) {
      this.setData({
        currentScaleIndex: this.data.currentScaleIndex - 1
      });
    }
  },
  
  nextScale() {
    const scales = this.data.scales;
    const currentIndex = this.data.currentScaleIndex;
    
    // 如果当前题目未回答，阻止跳转
    if (scales[currentIndex].answer === null) {
      wx.showToast({
        title: '请先回答当前问题',
        icon: 'none'
      });
      return;
    }
    
    if (currentIndex < scales.length - 1) {
      this.setData({
        currentScaleIndex: currentIndex + 1
      });
    } else {
      // 最后一题，检查是否全部完成
      const allAnswered = scales.every(scale => scale.answer !== null);
      this.setData({ isScaleComplete: allAnswered });
    }
  },

// 提交量表1111111111111111111111111111111
// submitScales() {
//   const allAnswered = this.data.scales.every(scale => scale.answer !== null);
  
//   if (allAnswered) {
//     wx.showModal({
//       title: '提交确认',
//       content: '您确定要提交量表吗？提交后无法修改',
//       cancelText: '取消',
//       confirmText: '确定',
//       success: (res) => {
//         if (res.confirm) {
//           this.setData({ 
//             isScaleComplete: true,
//             isScaleSubmitted: true, 
//             showRecording: true  // 显示录音界面
//           });
//           wx.showToast({
//             title: '提交成功！',
//             icon: 'success',
//             duration: 2000
//           });
//         }
//       }
//     });
//   } else {
//     wx.showToast({
//       title: '请您完成全部作答，才能提交！',
//       icon: 'none'
//     });
//   }
// },
// 修改submitScales方法，使用循环添加记录
async submitScales() {
  const allAnswered = this.data.scales.every(scale => scale.answer !== null);
  if (!allAnswered) {
    wx.showToast({ title: '请完成全部题目', icon: 'none' });
    return;
  }
  // 计算总分
  const totalScore = this.calculateTotalScore();
  console.log('量表总分:', totalScore);

  if (allAnswered) {
    wx.showModal({
      title: '提交确认',
      content: '您确定要提交量表吗？提交后无法修改',
      cancelText: '取消',
      confirmText: '确定',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({
            title: '正在提交...',
            mask: true
          });
          
          try {
            // 准备所有答案数据
            const answers = this.data.scales.map(scale => ({
              scaleId: scale.id,
              answer: scale.answer,
              answerText: scale.answer === 0 ? "是" : "否" // 方便阅读
            }));
            console.log("data:",this.data);
            const uploadData = {
              stuId: this.data.stu_id,
              stuName: this.data.stu_name,
              stuAge:this.data.stu_age,
              stuGender:this.data.stu_gender,
              answers: answers, // 所有题目的答案
              totalScore: totalScore, // 计算得到的总分
              isHighRisk: totalScore >= 12, // 是否高风险
              timestamp: new Date().getTime() // 时间戳
            };

            // 先删除旧的记录（如果有）
            const oldRecords = await scaleDB.where({
              stuId: this.data.stu_id,
              stuName: this.data.stu_name,
              stuAge:this.data.stu_age,
              stuGender:this.data.stu_gender
            }).get();
            
            if (oldRecords.data.length > 0) {
              const deletePromises = oldRecords.data.map(record => 
                scaleDB.doc(record._id).remove()
              );
              await Promise.all(deletePromises);
            }

            // 批量添加新记录 - 改用循环添加
            // const addPromises = answers.map(answer => {
            //   console.log(`正在添加量表ID: ${answer.scaleId}, 答案: ${answer.answer}`);
            //   scaleDB.add({ data: answer, totalScore});
            // }
            // );            
            console.log('上传数据：');
            console.log(uploadData);

            const result = await scaleDB.add({ data: uploadData });
            console.log('云数据库返回:', result);

            // try {
            //   const res = await scaleDB.add({ data: uploadData });
            //   console.log('云数据库返回结果:', res);
            //   console.log('数据已成功存入云数据库，文档ID:', res._id);
            // } catch (err) {
            //   console.error('上传失败:', err);
            // }

            //await Promise.all(addPromises);
            
            wx.hideLoading();
            wx.showToast({
              title: '提交成功！',
              icon: 'success',
              duration: 2000
            });
            
            this.setData({ 
              isScaleComplete: true,
              isScaleSubmitted: true, 
              showRecording: true  // 显示录音界面
            });
            console.log("提交完成，界面状态已更新");
            
          } catch (err) {
            console.error("提交失败:", err);
            wx.hideLoading();
            wx.showToast({
              title: '提交失败，请重试',
              icon: 'none',
              duration: 2000
            });
          }
        }
      }
    });
  } else {
    wx.showToast({
      title: '请您完成全部作答，才能提交！',
      icon: 'none',
      duration: 2000
    });
  }
},
  


onUnload() {
  // 清理定时器
  if (this.data.recordingTextTimer) {
    clearInterval(this.data.recordingTextTimer);
  }
  if (this.data.timer) {
    clearInterval(this.data.timer);
  }
  
  // 停止音频播放
  if (this.data.audioContext) {
    this.data.audioContext.stop();
  }
},
onShow: function() {
  wx.setKeepScreenOn({
      keepScreenOn: true,
      fail() {//如果失败 再进行调用
          wx.setKeepScreenOn({
              keepScreenOn: true
          });
      }
  });
}
})
