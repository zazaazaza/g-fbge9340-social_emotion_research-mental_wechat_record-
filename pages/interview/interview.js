// pages/interview/interview.js
const db = wx.cloud.database().collection("interview")
Page({
  /**
   * 页面的初始数据
   */
    data: {
        isRecording: false, // 是否正在录音
        recordingText: '正在录音',
        recordingBtnText: '录音',
        audioFile: '', // 存放录音文本的本地地址
        audioContext: null, // 音频播放器
        recorderManager: null, // 音频录制器
        stu_id: "", // 学生ID
        stu_name: '', // 学生姓名
        fileName: '', // 文件名称
        duration: 0, // 录音时长
        isPlaying: false, // 录音进度
        currentTime: 0, //播放进度
        timer: null, // 时间计时器
        clip_idx: 0,
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad(options) {
        const that = this;
        this.setData({
            stu_id: wx.getStorageSync('stu_id'),
            stu_name: wx.getStorageSync('stu_name')
        })

        /* 设置正在录音这个动态字幕 */
        setInterval(function () {
            that.setData({
                recordingText: that.data.recordingText.substr(0,4) + '.'.repeat((that.data.recordingText.length - 3) % 4)
            })
        },500)
        /**设置一个录音管理器 */
        this.data.recorderManager = wx.getRecorderManager();
        this.data.recorderManager.onStart(() => {
            this.startTimer();
        })
        this.data.recorderManager.onStop((res) => {
            console.log('录音片段', this.data.clip_idx,"结束",res.tempFilePath);
            const that = this;
            // 使用用户名和密码组合成文件名
            const fileName = `${this.data.stu_id}_${this.data.stu_name}_${this.data.clip_idx}_${new Date().getTime()}.mp3`;
            // 修改保存文件的路径为本地地址，确保路径唯一
            const localFilePath = `${wx.env.USER_DATA_PATH}/${fileName}`;
            wx.getFileSystemManager().saveFile({ // 录制好的音频保存到本地
                tempFilePath: res.tempFilePath,
                filePath: localFilePath,
                success: (saveRes) => {
                    console.log('录音片段', that.data.clip_idx, "保存成功。",saveRes.savedFilePath);
                    that.setData({
                        audioFile: saveRes.savedFilePath,
                        fileName: fileName,
                    })
                    if(that.data.isRecording){
                        that.uploadFile(false)
                    } else {
                        that.uploadFile(true)
                    }
                }, 
                fail: (saveError) => {
                    console.error('保存录音文件失败', saveError);
                    wx.showToast({
                        title: '网络失败，无法录音',
                        icon: 'none',
                        duration: 1000
                    });
                }
            });
        })
        this.setData({
            audioContext: wx.createInnerAudioContext()
        });
        
        this.data.audioContext.onCanplay(() => {
            console.log("音频可以播放了，加载完成");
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
            //   currentTime: 0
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
    changePlayStatus: function (){
        console.log(this.data.audioFile ? "录音存在" : "录音不存在");
        if(this.data.audioFile) {
            if (this.data.isPlaying) {
                this.data.audioContext.stop();  // 停止播放
              } else {
                this.data.audioContext.stop(); // 停止播放
                this.data.audioContext.src = this.data.audioFile;
                this.data.audioContext.play();
              }
        } else {
            wx.showToast({
                title: '请先录音',
                icon: 'none',
                duration: 2000
            });
        }
    },
    startTimer: function () {
        const that = this;
        if (this.data.timer == null) {
            if (this.data.isRecording) {
                this.data.clip_idx = 0;
                this.data.duration = 0;
            }
            this.data.timer = setInterval(() => { // 不在播放不在录音就会自动删除计时器
                if (this.data.isPlaying) {
                  this.setData({
                    currentTime: (this.data.audioContext.currentTime).toFixed(3)
                  });
                } else if (this.data.isRecording) {
                  this.setData({
                      duration: this.data.duration + 1,
                  })
                  if(that.data.duration > (that.data.clip_idx + 1) * 300){
                    that.setData({
                        clip_idx: that.data.clip_idx + 1,
                    })
                    console.log((that.data.clip_idx + 1) * 300, "Stop")
                    that.data.recorderManager.stop()
                  }
                } else {
                  this.stopTimer();
                }
              }, 1000); // 更新频率，以毫秒为单位
        }
    },
    stopTimer: function () {
        if (this.data.timer != null) {
            clearInterval(this.data.timer);
        }
        this.data.timer = null;
    },
    changeStatus: function () {
        console.log(this.data.isRecording)
        if(this.data.isRecording == false) {
            this.setData({
                isRecording: true,
            });
            this.data.recorderManager.start({
                duration: 600000,
                format: 'mp3',
                sampleRate: 44100,
                encodeBitRate: 128000
            });
        } else {
            this.setData({
                clip_idx: this.data.clip_idx + 1,
            })
            this.stopTimer();
            this.setData({
                isRecording: false,
                recordingBtnText: '重录'
            });
            this.data.recorderManager.stop();
        }
    },
    uploadAudio: function (){
        if(this.data.audioFile) {
            wx.showLoading({
                title: '正在上传中…'
            })
            // this.uploadFile(true);
            setTimeout(() => {
                wx.hideLoading()
                wx.showToast({ title: '上传成功', icon: 'success', duration: 1000 })
            }, 2000)
        } else {
            wx.showToast({
                title: '未找到音频文件',
                icon: 'none',
            });
        }
    },
    uploadFile: function (showTip) {
        console.log("上传文件")
        const that = this;
        const date = new Date().toISOString().substring(0, 10);
        const cloudPath = 'interview/recording/' + date + "_" +this.data.fileName
        wx.cloud.uploadFile({
            cloudPath: cloudPath,
            filePath: that.data.audioFile,
            success: (res) => {
                db.add({
                    data: {
                        stuId: that.data.stu_id,
                        stuName: that.data.stu_name,
                        fileID: res.fileID    
                    }
                })
                if (showTip == false){
                    console.log("上传成功继续录制")
                    that.data.recorderManager.start({
                        duration: 600000,
                        format: 'mp3',
                        sampleRate: 44100,
                        encodeBitRate: 128000
                    })
                }
            },
            fail: (err) => {
                console.error('上传失败', err);
                // 上传失败
                wx.showToast({
                    title: '网络不正常，录音无法上传',
                    icon: 'error',
                    duration: 2000
                })
                wx.hideLoading()
            }
        })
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