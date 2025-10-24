// const { PostProcess } = require("XrFrame/xrFrameSystem");

const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'
const db = wx.cloud.database().collection("audio")
Page({
  data: {
    motto: 'Hello World',
    textLength: 18 ,
    textIndex: Array.from({length: 16}, (_, i) => i+1),
    textList: {
            0: "感谢您打开语音量表，这将是一次有趣的探索。\n本次测评设置有隐私保护，您的所有数据信息都已被严格加密保护，仅用于为同学们提供更好的心理发展服务。\n请朗读“我愿意参与本次语音测评”，开始您的朗读任务。",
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
    audioContext: null,
    isPlaying: false, //是否播放
    audioFile: '', //文件地址
    fileName:'',
    duration: 0, //音频时长
    currentTime: 0, //进度
    timer: null,
    isRecording: false,
    currentIndex: 0, //当前段落标签
    currentText: "",  //当前显示段落
    clips:[], // 已经完成的数据集
    isUpload: false,
    stu_id: undefined,
    stu_name: undefined,
    recordingText: '正在录音',
    recordingBtnText: '录音',
  },
  getRandomPermutation: function () {
        // 创建包含 0 到 16 的数组
        let arr = Array.from({length: 16}, (_, i) => i+1);
        // Fisher-Yates 洗牌算法
        for (let i = arr.length - 1; i > 0; i--) {
            // 生成 0 到 i 的随机数
            let j = Math.floor(Math.random() * (i + 1));
            // 交换 arr[i] 和 arr[j] 的值
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
  },
  onLoad: function () {
    const that = this;
    setInterval(function () {
        that.setData({
            recordingText: that.data.recordingText.substr(0,4) + '.'.repeat((that.data.recordingText.length - 3) % 4)
        })
    },500)
    this.setData({
        textIndex: [0, 17].concat(this.getRandomPermutation())
    })
    
    // 获取从登录页面传递过来的用户名和密码
    const stu_id = wx.getStorageSync('stu_id'); //  获取学号
    const stu_name = wx.getStorageSync('stu_name'); // 获取姓名
    this.setData({
        stu_id: stu_id,
        stu_name: stu_name,
        currentText: this.data.textList[0]
    });
    this.checkProgress(stu_id,stu_name)
    this.data.recorderManager = wx.getRecorderManager();
    
    // 初始化录音管理器事件
    this.data.recorderManager.onStart(() => {
      console.log('录音开始');
      this.setData({
        isRecording: true
      });
      this.startTimer();
    });

    this.data.recorderManager.onStop((res) => {
      console.log('录音结束', res.tempFilePath);
      this.stopTimer();
      // 使用用户名和密码组合成文件名
      const fileName = `${this.data.stu_id}_${this.data.stu_name}_${this.data.textIndex[this.data.currentIndex]}_${new Date().getTime()}.mp3`;
      // 修改保存文件的路径为本地地址，确保路径唯一
      const localFilePath = `${wx.env.USER_DATA_PATH}/${fileName}`;

      wx.getFileSystemManager().saveFile({
        tempFilePath: res.tempFilePath,
        filePath: localFilePath,
        success: (saveRes) => {
          console.log('保存录音文件成功', saveRes.savedFilePath);

          // 使用 setData 更新音频文件路径，确保页面数据同步更新
          this.setData({
            audioFile: saveRes.savedFilePath,
            fileName: fileName,
            duration: (res.duration/1000).toFixed(3),   //修改更新录音时长的时间
            recordingBtnText: '重录',
          });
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

      this.setData({
        isRecording: false
      });
    });

    // 初始化音频上下文
    this.setData({
      audioContext: wx.createInnerAudioContext()
    });

    // 添加音频加载完成事件监听
    this.data.audioContext.onCanplay(() => {
      console.log("音频可以播放了，加载完成");
      // 确保音频文件加载完成后获取 duration
      this.data.audioContext.duration;  // 触发音频时长加载
    });

    this.data.audioContext.onPlay(() => {
      console.log('开始播放');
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
  startRecord: function () {
    if (!this.data.isRecording) {
      this.data.recorderManager.start({
        duration: 3600000,
        format: 'mp3',
        sampleRate: 44100,
        encodeBitRate: 128000
      });
    }
  },

  stopRecord: function () {
    if (this.data.isRecording) {
      this.data.recorderManager.stop();
    }
  },
  changeStatus: function() {
      if(!this.data.isRecording) {
          this.startRecord()
      } else {
          this.stopRecord()
      }
  },

  // 计时器
  startTimer: function () {
    if (this.data.isRecording){
        this.data.duration = 0;
    }
    this.data.timer = setInterval(() => {
      if (this.data.isPlaying) {
        this.setData({
          currentTime: (this.data.audioContext.currentTime).toFixed(3)
        });
      } else if(this.data.isRecording) {
        this.setData({
            duration: this.data.duration + 1,
        })
      } else {
        this.stopTimer();
      }
    }, 1000); // 更新频率，以毫秒为单位
  },

  stopTimer: function () {
      if (this.data.timer != null) {
        clearInterval(this.data.timer);
        this.data.timer = null;
      }
  },

  playRecordedAudio: function () {
    // 每次播放时更新音频源
    console.log(this.data.audioFile ? "录音存在" : "录音不存在");
    if (this.data.audioFile) {
      this.data.audioContext.stop(); // 停止之前的播放，确保每次播放从头开始
      this.data.audioContext.src = this.data.audioFile;  // 确保最新的文件路径被设置
      this.data.audioContext.play();
      this.setData({
        isPlaying: true
      });
    } else {
      wx.showToast({
        title: '请先录音',
        icon: 'none',
        duration: 2000
      });
    }
  },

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
    } else if (this.checkIsUpload(this.data.clips, this.data.textIndex[this.data.currentIndex])) {
        console.log("更新文件", filePath)
        this.updateFile(filePath)
    } else {
        this.uploadFile(filePath)
    }
  },
  // 查询进度
  checkProgress: function (stuId, stuName) {
    db.where({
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
  checkIsUpload(item_list, target) {
      var isUpload = false
      for (var item of item_list){
          if (item.clipId == target){
            isUpload = true
          }
      }
      return isUpload
  },
  uploadFile (filePath) {
    const that = this;
    const upload_clip = this.data.textIndex[this.data.currentIndex];
    const date = new Date().toISOString().substring(0, 10);
    wx.showLoading({
        title: '正在上传中…'
    })
    wx.cloud.uploadFile({
        cloudPath: date + "/" +this.data.stu_id + "_" + this.data.stu_name + "/" +"语音量表1"+ "/" + this.data.fileName,        
        filePath: filePath,
        success: (res) => {
            console.log('上传成功', res);
            wx.hideLoading()
            wx.showToast({ title: '上传成功', icon: 'success', duration: 1000 })
            let item = {
                stuId: that.data.stu_id,
                stuName: that.data.stu_name,
                clipId: upload_clip,
                timestamp: that.data.fileName.replace(".mp3", "").split("_").splice(-1)[0],
                fileID: res.fileID
            }
            db.add({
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
                    db.doc(item._id).update({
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
                        that.nextText()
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
});
