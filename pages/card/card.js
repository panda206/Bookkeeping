Page({
  data: {
      dateValue: '',
      showPopup: false, // 控制虚拟框显示
      clipboardContent: "", // 复制的内容
      num: '',    // 🟥之前的数值
      jine: '',   // 转 之后 ( 之前的数值（处理万、W、w）
      bishu: '',   // ) 之后 笔之前的数值
      user_key:"000",
      user_name:"123",
      cardData: [],  // 存储表格数据
      user_name:"0",
      selectedKey:"",
      sort:"",
      isCancel: false,
      isDeal: false
  },
  onShow() {
    
    const app = getApp();
    const buttons = app.globalData.buttons;
    const totalStats = app.globalData.totalStats;
    this.setData({
      buttons: buttons,
      totalStats:totalStats,
    });
    console.log("totalStats",this.data.totalStats)
    Promise.all([this.fetchCardData(), this.getJinhuoData()])
    .then(() => {
      this.Calculate_balance(); // 两个函数都成功后调用
    })
    .catch((error) => {
      console.error("数据加载失败:", error);
    });
    console.log("buttons",buttons)
  },
  onLoad() {
    this.updateDate();
    setInterval(() => {
      this.updateDate();
    }, 4 * 60 * 60 * 1000);  // 每4小时更新一次
  },
  updateDate: function () {
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');

    // 设置当前日期
    const formattedDate = `${year}-${month}-${day}`;
    console.log("当前日期：",formattedDate)
    // 更新数据
    this.setData({
      dateValue: formattedDate
    });
    //this.getStorageSyncTable();
  },
  onDateChange: function (e) {
    // 获取用户选择的日期
    const selectedDate = e.detail.value;
    console.log('用户选择的日期:', selectedDate);
    this.setData({
      dateValue: selectedDate
    });
    Promise.all([this.fetchCardData(), this.getJinhuoData()])
    .then(() => {
      this.Calculate_balance(); // 两个函数都成功后调用
    })
    .catch((error) => {
      console.error("数据加载失败:", error);
    });
    
    //this.getStorageSyncTable();
  },
  onButtonClick() {
    wx.getClipboardData({
      success: (res) => {
        const content = res.data;
        const parsed = this.parseClipboardContent(content);
        this.setData({
          clipboardContent: content,
          num: parsed.num,
          jine: parsed.jine,
          bishu: parsed.bishu,
          showPopup: true
        });
      }
    });
  },

  // 解析粘贴板内容
  parseClipboardContent(content) {
    const numMatch = content.match(/(\d+)\u{1F7E5}/u); // 匹配🟥之前的数字
    const jineMatch = content.match(/转([\d\.万wW]+)/); // 匹配转之后的数值
    const bishuMatch = content.match(/[\（\(](\d+)笔/); // 匹配中文或英文括号中的数字
  
    let num = ""; // 提升 num 的作用域
    let jine = jineMatch ? jineMatch[1] : "";
    
    if (/万|w|W/.test(jine)) {
      jine = parseFloat(jine) * 10000;
    }
  
    if (numMatch && numMatch[1]) {
      // 获取匹配到的数字
      num = numMatch[1];
      
      // 删除首位的0
      num = num.replace(/^0+/, "");
      
      console.log("处理后的数字:", num);
    } else {
      console.log("未找到匹配的数字");
    }
  
    return {
      num: num,
      jine: jine ? jine.toString() : "",
      bishu: bishuMatch ? bishuMatch[1] : ""
    };
  },
  
  onCancel: function() {
    this.setData({
      showPopup: false,
      num: '',
      jine: '',
      bishu: '',
      
    });
  },
  onJineChange: function(e){
    this.setData({
      jine: e.detail.value,
    });
  },
  onNumChange: function(e){
    this.setData({
      num: e.detail.value,
    });
  },
  onBishuChange: function(e){
    this.setData({
      bishu: e.detail.value,
    });
  },
  onConfirm: function() {
    let { num, jine, bishu, cardData } = this.data; // 获取 num, jine, bishu 的值
    console.log("解析的数据",num,jine,bishu)
    // 判断是否有值为空
    if (!num || !jine || !bishu) {
      wx.showToast({
        title: '请填写完整信息', // 提示信息
        icon: 'none', // 不显示图标
        duration: 2000 // 提示持续时间
      });
      return; // 阻止后续操作
    }
    console.log(cardData)
    console.log(num)
    while (cardData.some(item => item.num === String(num))) {
      num = (parseFloat(num) + 0.1).toFixed(1);
    }
    console.log(num)
  
    this.setData({
      num: num, // 保留一位小数
      showUserButton: true,
      showPopup: false,
      
    });
  },
  onCancelTap: function() { 
    console.log("点击取消")
    this.setData({
      showUserButton: false,
      selectedKey: "",
      user_name: "",
    });
  },
  // 确定按钮点击事件
  onConfirmTap: function() { 
    let { num, jine, bishu, user_key, dateValue, user_name, isCancel, isDeal, totalJine, totalChaForCancel, totalStats   } = this.data;
    const unique_id = Date.now(); // 使用时间戳作为唯一 ID
    if (!user_key || user_key.trim() === '') {
      user_key = "000"; // 如果为空，赋值为 '000'
    }
    if (!user_name || user_name.trim() === '') {
      user_name = "0"; // 如果为空，赋值为 '000'
      user_key = "9"
    }
    
    console.log("isCancel",isCancel)
    // 将数据存储到数据库
    wx.request({
      url: 'https://whitepanda.cn/saveCard', // 替换为你的API端点
      method: 'POST',
      data: {
        num: num,
        jine: jine,
        bishu: bishu,
        user_key: user_key,
        user_name: user_name,
        unique_id: unique_id, // 将生成的唯一 ID 一起发送
        dateValue: dateValue,
        isCancel: isCancel,
        isDeal: isDeal,
      },  
      success: (res) => {
        // 假设API请求成功后，关闭虚拟框并清空数据
        if (res.statusCode === 200) {
          wx.showToast({
            title: '保存成功',
            icon: 'success'
          });
          const currentTotalJine = totalJine || 0;
          const newJine = parseFloat(jine) || 0;
          const updatedTotalJine = currentTotalJine + newJine;
          const currentTotalChaForCancel = totalChaForCancel || 0;
          const arrange = updatedTotalJine - currentTotalChaForCancel ;
          
          this.setData({
            showPopup: false,
            num: '',
            jine: '',
            bishu: '',
            user_key:'',
            user_name:"",
            unique_id: '', // 将生成的唯一 ID 一起发送 52.22🟥转124563（2笔 52.22🟥转124563（2笔
            selectedKey:'',
            showUserButton: false,
            updatedTotalJine: updatedTotalJine,
            arrange: arrange,
            
            cardData: [{ num, jine, bishu, user_key, user_name, unique_id, dateValue, isCancel, isDeal }, ...this.data.cardData]
          });  
          console.log("jine/++++++++++++++++++++++++++++");
          console.log("jine/还需排款", totalJine, needarrange);
          
          const app = getApp(); // 获取全局 App 实例
          app.globalData.cardData = this.data.cardData;

        } else {
          wx.showToast({
            title: '保存失败',
            icon: 'none'
          });
        }
      },
      fail: () => {
        console.log(data)
        wx.showToast({
          title: '请求失败',
          icon: 'none'
        });
      }
    });
  },
  fetchCardData() {
    const { dateValue } = this.data;
    console.log("dateValue", dateValue);
  
    return new Promise((resolve, reject) => {
      wx.request({
        url: 'https://whitepanda.cn/getCardData', // 替换为实际后端接口地址
        method: 'POST',
        data: { dateValue }, // 传递日期参数
        success: (res) => {
          if (res.statusCode === 200 && res.data.success) {
            // 对获取到的数据进行倒序，并且转换isCancel的1为true 0为 false
            const reversedData = res.data.data.reverse().map(item => ({
              ...item,
              isCancel: item.isCancel === 1, // 转换 isCancel 的值
              isDeal: item.isDeal === 1 ? true : (item.isDeal !== undefined ? item.isDeal : false), // 如果没有 isDeal 或 undefined 则设置为 false
            }));
            const updatedData = reversedData.map(item => ({
              ...item,
              isDeal: item.isDeal === true ? true : false // 只有 isDeal 为 true 时保留 true，其他都设置为 false
            }));
            console.log("降序后的",updatedData)
            
            // 将返回的数据存储到页面的 cardData 中
            this.setData({
              cardData: updatedData
            });
            
            resolve(); // 请求成功，执行 resolve
          } else {
            wx.showToast({
              title: '获取数据失败',
              icon: 'none'
            });
            reject(new Error('fetchCardData 失败')); // 请求失败，执行 reject
          }
        },
        fail: (error) => {
          wx.showToast({
            title: '请求失败',
            icon: 'none'
          });
          reject(error); // 网络错误时执行 reject
        }
      });
    });
  },
  
   // 按钮点击处理
   onPopupBtnTap: function (e) {
    const { buttons } = this.data;
    const key = e.currentTarget.dataset.key;  // 获取点击的按钮 key
    const selectedButton = buttons.find(button => button.key === key);
    const selectedName = selectedButton ? selectedButton.name : "000";
    this.setData({
      selectedKey: key,  // 更新选中按钮的 key
      user_name: selectedName,
      user_key: key
    });
  },
  onLongPress: function(e) {
    const uniqueId = e.currentTarget.dataset.uniqueId; // 获取 unique_id
    const that = this;
    this.setData({
      uniqueId:uniqueId,
    });
    // 提示用户确认是否删除
    wx.showModal({
      title: '删除确认',
      content: '确定要删除该条数据吗？',
      success(res) {
          if (res.confirm) {
              console.log("删除card数据");
              // 调用删除函数
              that.deleteCardData(uniqueId);
          } else if (res.cancel) {
              // 用户点击取消
              wx.showToast({
                  title: '已取消操作',
                  icon: 'none',
                  duration: 2000,
              });
          }
      },
      fail: () => {
          wx.showToast({
              title: '弹窗失败',
              icon: 'none',
              duration: 2000,
          });
      },
      complete: () => {
          console.log("Modal生命周期结束");
      },
  });
  },
  onCardCancel: function(e) {
    const uniqueId = e.currentTarget.dataset.uniqueId; // 获取 unique_id
    const isCancel = e.currentTarget.dataset.cardcancel; // 当前的 isCancel 状态
    console.log("当前卡片的 ID:", uniqueId);
    console.log("当前卡片的取消状态:", isCancel);
    if(isCancel) {
      this.setData({
        CancelMessage : "确定要恢复账户？",
        canceltital: "恢复确认"
      });
        
    } else {
      this.setData({
        CancelMessage : "确定要取消账户？",
        canceltital: "取消确认"
      });
    }
    // 提示用户确认是否删除
    wx.showModal({
        title: this.data.canceltital,
        content: this.data.CancelMessage,
        success: (res) => { // 使用箭头函数
            if (res.confirm) {
                // 计算新的 isCancel 状态
                const newIsCancel = !isCancel;
                console.log("取消该卡");
                // 调用更新函数
                this.updateCardisCancel(uniqueId, newIsCancel);
            } else if (res.cancel) {
                // 用户点击取消
                wx.showToast({
                    title: '已取消操作',
                    icon: 'none',
                    duration: 2000,
                });
            }
        },
        fail: () => {
            wx.showToast({
                title: '弹窗失败',
                icon: 'none',
                duration: 2000,
            });
        },
        complete: () => {
            console.log("Modal生命周期结束");
        },
    });
},
onCheckboxChange: function (e) {
    const {cardData} = this.data
    const uniqueId = e.currentTarget.dataset.uniqueid;  
    
    // 判断复选框是否被选中
    const currentItem = cardData.find(item => item.unique_id === uniqueId);
    const currentIsDeal = currentItem ? currentItem.isDeal : false; // 如果找到该行，获取 isDeal 值，否则默认为 false

    // 切换 isDeal 状态
    const newIsDeal = currentIsDeal === true ? false : true; // 如果当前为 true，设置为 false，反之亦然

    console.log('当前行的 unique_id:', uniqueId);
    console.log('当前行的选中状态:', currentIsDeal);
    console.log('切换后的选中状态:', newIsDeal);
    wx.request({
      url: 'https://whitepanda.cn/updateCardisDeal', // 替换为实际后端接口地址
      method: 'POST',
      data: {
        unique_id: uniqueId,
        isDeal: newIsDeal,
      },
      success: (response) => {
        if (response.statusCode === 200 && response.data.success) {
          // 更新页面数据
          const updatedCardData = cardData.map(item => {
            if (item.unique_id === uniqueId) {
              return {
                ...item,
                isDeal: newIsDeal,
              };
            }
            return item;
          });
          console.log(updatedCardData)
          this.setData({
            cardData: updatedCardData,
          });  
          wx.showToast({
            title: newIsDeal ? '已处理' : '设为待办',
            icon: 'none',
            duration: 1000
          });
        } else {
          wx.showToast({
            title: '更新失败',
            icon: 'none',
            duration: 2000
          });
        }
      },
      fail: () => {
        wx.showToast({
          title: '请求失败',
          icon: 'none',
          duration: 2000
        });
      }
    });
},

  updateCardisCancel: function(uniqueId, isCancel){
    const { cardData } = this.data
    console.log("准备发送的信息：",uniqueId,isCancel)
    wx.request({
      url: 'https://whitepanda.cn/updateCardisCancel', // 替换为实际后端接口地址
      method: 'POST',
      data: {
        unique_id: uniqueId,
        isCancel: isCancel,
      },
      success: (response) => {
        if (response.statusCode === 200 && response.data.success) {
          // 更新页面数据
          const updatedCardData = cardData.map(item => {
            if (item.unique_id === uniqueId) {
              return {
                ...item,
                isCancel: isCancel,
              };
            }
            return item;
          });
          console.log(updatedCardData)
          this.setData({
            cardData: updatedCardData,
          });  
          wx.showToast({
            title: '修改成功',
            icon: 'none',
            duration: 1000
          });
        } else {
          wx.showToast({
            title: '更新失败',
            icon: 'none',
            duration: 2000
          });
        }
      },
      fail: () => {
        wx.showToast({
          title: '请求失败',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },

  deleteCardData: function (uniqueId) {
    
    wx.request({
      url: 'https://whitepanda.cn/deleteCardData', // 替换为实际后端接口地址
      method: 'POST',
      data: { unique_id: uniqueId }, // 发送 unique_id 到后端
      success: (response) => {
        if (response.statusCode === 200 && response.data.success) {
          // 更新页面数据
          const updatedData = this.data.cardData.filter(item => item.unique_id !== uniqueId);
          this.setData({
            cardData: updatedData
          });
          
          const app = getApp(); // 获取全局 App 实例
          app.globalData.cardData = this.data.cardData;
          wx.showToast({
            title: '删除成功',
            icon: 'success',
            duration: 2000
          });
        } else {
          wx.showToast({
            title: '删除失败',
            icon: 'none',
            duration: 2000
          });
        }
      },
      fail: () => {
        wx.showToast({
          title: '请求失败',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },
  onUserNameClick: function(e) {
    const uniqueId = e.currentTarget.dataset.uniqueId; // 获取当前点击项的 unique_id
    this.setData({
        showUserButton_2: true, // 显示虚拟框
        selectedUniqueId: uniqueId // 保存当前的 unique_id，方便后续操作
    });
  },
  onNumClick: function(e) {
    const num = e.currentTarget.dataset.num; // 获取当前点击项的 unique_id
    const uniqueId = e.currentTarget.dataset.uniqueId; // 获取当前点击项的 unique_id
    this.setData({
        showcardId: true, // 显示虚拟框
        showkeyboard: true,
        selectedUniqueId: uniqueId,
        num: num, // 保存当前的 unique_id，方便后续操作
        nownum: num
    });
  },
  onKeyTap: function (e) {
    const key = e.currentTarget.dataset.key;  // 获取点击的键值
    console.log(key)
    let num = this.data.num;
    const { selectedUniqueId, cardData, nownum } = this.data
    // 检查 showPopup 是否为 true，如果是，除了确认键，其他键都不能操作
    if (key === "delete" && this.data.showcardId) {
      // 如果是删除键，删除最后一个字符
      num = num.slice(0, -1);  
      this.setData({
        num: num
      });
      console.log("点击删除：",num)
    } else if (key === "confirm" && this.data.showcardId) {
      // 如果是确认键，先检查输入的值是否为空或不是整数
    if (!num ) {
      // 如果为空提示用户
      wx.showToast({
        title: '请输入有效的数',
        icon: 'none',
        duration: 1000
      });
      return; // 终止确认操作
    }
      console.log("执行1")
      // 如果是确认键，保存输入的值为 ru
      
      console.log("当前值：", num)
      if (num !== nownum){
        wx.request({
          url: 'https://whitepanda.cn/updateCardNum', // 替换为实际后端接口地址
          method: 'POST',
          data: {
            unique_id: selectedUniqueId,
            num: num,
          },
          success: (response) => {
            if (response.statusCode === 200 && response.data.success) {
              // 更新页面数据
              const updatedCardData = cardData.map(item => {
                if (item.unique_id === selectedUniqueId) {
                  return {
                    ...item,
                    num: num,
                  };
                }
                return item;
              });
      
              this.setData({
                cardData: updatedCardData,
                num: num,
                showcardId: false,
                showkeyboard: false,
              });  
              wx.showToast({
                title: '修改成功',
                icon: 'none',
                duration: 1000
              });
            } else {
              wx.showToast({
                title: '更新失败',
                icon: 'none',
                duration: 2000
              });
            }
          },
          fail: () => {
            wx.showToast({
              title: '请求失败',
              icon: 'none',
              duration: 2000
            });
          }
        });
      } else {
        this.setData({
          showcardId: false,
          showkeyboard: false,
        });
      } 
    } else {
      num += key;
      this.setData({
        num: num,
      });
    }
    
    
  },
  onSortButtonClick() {
    // 切换排序方式
    const nextSortType = this.data.currentSortType === 1 ? 2 : 1;
    this.setData({ currentSortType: nextSortType });

    // 根据当前排序方式选择对应的排序函数
    let sortedData;
    if (nextSortType === 1) {
      sortedData = this.sortByChaAndNum();
    } else {
      sortedData = this.sortByUserKeyAndCha();
    }

    // 更新排序后的数据
    this.setData({
      cardData: sortedData,
    });
  },

  // 第一种排序方式：先按 cha 排序，再按 num 排序
  sortByChaAndNum() {
    this.setData({
      sort: 1
    });
    return this.data.cardData.sort((a, b) => {
      // 先按照 isDeal 排序，isDeal 为 false 的排在前面
      if (a.isDeal !== b.isDeal) {
        return a.isDeal ? 1 : -1;
      }
  
      if (a.isDeal === true && b.isDeal === true) {
        // A: cha < 0 的部分
        const aIsA = a.cha < 0;
        const bIsA = b.cha < 0;
    
        // B: isCancel = true 的部分
        const aIsB = a.isCancel === true;
        const bIsB = b.isCancel === true;
    
        // C: 其余部分（cha >= 0 且 isCancel = false）
        // C1: cha > 0 且 isCancel = false 的部分
        const aIsC1 = a.cha > 0 && a.isCancel === false;
        const bIsC1 = b.cha > 0 && b.isCancel === false;

        // C2: cha === 0 且 isCancel = false 的部分
        const aIsC2 = a.cha === 0 && a.isCancel === false;
        const bIsC2 = b.cha === 0 && b.isCancel === false;
        // 先判断 A 部分
        if (aIsA && !bIsA) return -1;
        if (!aIsA && bIsA) return 1;
    
        // 然后判断 B 部分
        if (aIsB && !bIsB) return -1;
        if (!aIsB && bIsB) return 1;
    
        // 最后判断 C 部分
        // 接着判断 C1 部分
        if (aIsC1 && !bIsC1) return -1;
        if (!aIsC1 && bIsC1) return 1;

        // 最后判断 C2 部分
        if (aIsC2 && !bIsC2) return -1;
        if (!aIsC2 && bIsC2) return 1;
    
        // 内部按 num 降序排序
        return b.num - a.num;  // 按 num 降序排列
      }
      
      // isDeal 为 false 时：
      if (!a.isDeal && !b.isDeal) {
        
        // 将数据划分为四个部分 A, B, C, D
        const aIsA = a.cha < 0; // cha < 0 的为 A 部分
        const bIsA = b.cha < 0;
        const aIsB = a.isCancel === true; // isCancel = true 的为 B 部分
        const bIsB = b.isCancel === true;
        const aIsC = a.cha === 0; // cha = 0 的为 C 部分
        const bIsC = b.cha === 0;
        const aIsD = a.cha > 0 && !a.isCancel; // cha > 0 且 isCancel = false 的为 D 部分
        const bIsD = b.cha > 0 && !b.isCancel;
        // A 部分排在最前面，内部按 num 降序
        if (aIsA && !bIsA) {
          return -1;
        }
        if (!aIsA && bIsA) {
          return 1;
        }
  
        // B 部分排在 A 之前，内部按 num 降序
        if (aIsB && !bIsB) {
          return -1;
        }
        if (!aIsB && bIsB) {
          return 1;
        }
  
        // C 部分排在 B 后面，内部按 num 降序
        if (aIsC && !bIsC) {
          return -1;
        }
        if (!aIsC && bIsC) {
          return 1;
        }
  
        // D 部分排在最后，内部按 num 降序
        if (aIsD && !bIsD) {
          return -1;
        }
        if (!aIsD && bIsD) {
          return 1;
        }
  
        // A, B, C, D 内部按 num 降序排序
        return b.num - a.num;
      }
  
      // isDeal 为 true 时：
      if (a.isDeal && b.isDeal) {
        // 按 num 降序排序
        return b.num - a.num;
      }
  
      return 0; // 如果上述条件没有命中，保持原顺序
    });
  },

  // 第二种排序方式：先按 user_key 升序排序，再按 cha 负数排在上方，其余按 cha 降序排列
  sortByUserKeyAndCha() {
    this.setData({
      sort: 2
    });
    return this.data.cardData.sort((a, b) => {
      if (a.user_key !== b.user_key) {
        // user_key 升序排序
        return a.user_key.localeCompare(b.user_key);
      } else if ((a.cha < 0 && b.cha >= 0) || (a.cha >= 0 && b.cha < 0)) {
        // 负数优先
        return a.cha - b.cha;
      } else {
        // cha 降序
        return b.cha - a.cha;
      }
    });
  },
  onConfirmTap_2(){
    const{ selectedKey, user_name, selectedUniqueId, cardData} = this.data
    console.log("当前选中的按钮及名称为",selectedKey, user_name, selectedUniqueId)
    if (!selectedKey || !user_name || !selectedUniqueId) {
      wx.showToast({
        title: '未选择按钮!',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    wx.request({
      url: 'https://whitepanda.cn/updateCardData', // 替换为实际后端接口地址
      method: 'POST',
      data: {
        unique_id: selectedUniqueId,
        user_key: selectedKey,
        user_name: user_name
      },
      success: (response) => {
        if (response.statusCode === 200 && response.data.success) {
          // 更新页面数据
          const updatedCardData = cardData.map(item => {
            if (item.unique_id === selectedUniqueId) {
              return {
                ...item,
                user_key: selectedKey,
                user_name: user_name
              };
            }
            return item;
          });
  
          this.setData({
            cardData: updatedCardData,
            showUserButton_2: false,
            selectedKey: "",
            user_name: "",
          });
          const app = getApp(); // 获取全局 App 实例
          app.globalData.cardData = this.data.cardData;
  
          wx.showToast({
            title: '修改成功',
            icon: 'none',
            duration: 1000
          });
        } else {
          wx.showToast({
            title: '更新失败',
            icon: 'none',
            duration: 2000
          });
        }
      },
      fail: () => {
        wx.showToast({
          title: '请求失败',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },
  onCancelTap_2(){
    console.log("点击取消")
    this.setData({
      showUserButton_2: false,
      selectedKey: "",
      user_name: "",
    });
  },
  getJinhuoData() {
    const { dateValue } = this.data;
    console.log("dateValue:", dateValue);
    return new Promise((resolve, reject) => {
      wx.request({
        url: 'https://whitepanda.cn/getJinhuoByDate', // 替换为实际后端接口地址
        method: 'POST',
        data: { date_Value: dateValue },
        header: {
          'Content-Type': 'application/json'
        },
        success: (jinhuoRes) => {
          if (jinhuoRes.statusCode === 200) {
            console.log('获取进货数据成功:', jinhuoRes.data);
            this.setData({
              jinhuoData: jinhuoRes.data
            });
            console.log("服务器获取的jinhuoData", this.data.jinhuoData);
            resolve(); // 请求成功，执行 resolve
          } else {
            console.error('获取进货数据失败:', jinhuoRes.data);
            wx.showToast({
              title: '获取进货数据失败',
              icon: 'none',
              duration: 1000
            });
            reject(new Error('getJinhuoData 失败')); // 请求失败，执行 reject
          }
        },
        fail: (jinhuoErr) => {
          console.error('获取进货数据请求失败:', jinhuoErr);
          wx.showToast({
            title: '获取进货数据失败',
            icon: 'none',
            duration: 1000
          });
          reject(jinhuoErr); // 网络错误时执行 reject
        }
      });
    });
  },
  Calculate_balance(){
    const { cardData, jinhuoData, totalStats } = this.data;
    if (!cardData || !jinhuoData) {
      console.error('cardData 或 jinhuoData 数据缺失');
      return;
    }
  
    // 遍历 cardData，计算每个卡片的差值
    const updatedCardData = cardData.map((card) => {
      const { num, jine, unique_id } = card;
      const numStr = String(num);
      //console.log("num",numStr)
      // 筛选出 jinhuoData 中匹配 unique_id 的所有数据
      const matchingJinhuo = jinhuoData.filter(item => item.card_id === numStr);
      // 提取所有的 value 值组成数组
      const valueArray = matchingJinhuo.map(item => item.value || 0);
      //console.log("matchingJinhuo",matchingJinhuo)

      // 计算 matchingJinhuo 的 value 总和
      const totalValue = matchingJinhuo.reduce((sum, item) => sum + (item.value || 0), 0);
      // 计算差值 cha
      const cha = (jine || 0) - totalValue;
  
      // 返回更新后的 card 数据
      return {
        ...card,
        cha, // 添加 cha 字段
        valueArray,
      };
    });
    const totalJine = updatedCardData.reduce((sum, item) => sum + (item.jine || 0), 0);

    // 计算 isCancel 为 true 的 cha 的总和
    const totalChaForCancel = updatedCardData
      .filter(item => item.isCancel === true) // 筛选 isCancel 为 true 的项
      .reduce((sum, item) => sum + (item.cha || 0), 0);
    console.log("jine 总和:", totalJine);
    console.log("isCancel 为 true 的 cha 总和:", totalChaForCancel);
    const arrange = totalJine - totalChaForCancel
    
    
    const sortedData = updatedCardData.sort((a, b) => {
      // 先按照 isDeal 排序，isDeal 为 false 的排在前面
      if (a.isDeal !== b.isDeal) {
        return a.isDeal ? 1 : -1;
      }
  
      if (a.isDeal === true && b.isDeal === true) {
        // A: cha < 0 的部分
        const aIsA = a.cha < 0;
        const bIsA = b.cha < 0;
    
        // B: isCancel = true 的部分
        const aIsB = a.isCancel === true;
        const bIsB = b.isCancel === true;
    
        // C: 其余部分（cha >= 0 且 isCancel = false）
        const aIsC1 = a.cha > 0 && a.isCancel === false;
        const bIsC1 = b.cha > 0 && b.isCancel === false;

        // C2: cha === 0 且 isCancel = false 的部分
        const aIsC2 = a.cha === 0 && a.isCancel === false;
        const bIsC2 = b.cha === 0 && b.isCancel === false;
    
        // 先判断 A 部分
        if (aIsA && !bIsA) return -1;
        if (!aIsA && bIsA) return 1;
    
        // 然后判断 B 部分
        if (aIsB && !bIsB) return -1;
        if (!aIsB && bIsB) return 1;
    
        // 最后判断 C 部分
        if (aIsC1 && !bIsC1) return -1;
        if (!aIsC1 && bIsC1) return 1;

        // 最后判断 C2 部分
        if (aIsC2 && !bIsC2) return -1;
        if (!aIsC2 && bIsC2) return 1;
    
        // 内部按 num 降序排序
        return b.num - a.num;  // 按 num 降序排列
      }
      
      // isDeal 为 false 时：
      if (!a.isDeal && !b.isDeal) {
        
        // 将数据划分为四个部分 A, B, C, D
        const aIsA = a.cha < 0; // cha < 0 的为 A 部分
        const bIsA = b.cha < 0;
        const aIsB = a.isCancel === true; // isCancel = true 的为 B 部分
        const bIsB = b.isCancel === true;
        const aIsC = a.cha === 0; // cha = 0 的为 C 部分
        const bIsC = b.cha === 0;
        const aIsD = a.cha > 0 && !a.isCancel; // cha > 0 且 isCancel = false 的为 D 部分
        const bIsD = b.cha > 0 && !b.isCancel;
        // A 部分排在最前面，内部按 num 降序
        if (aIsA && !bIsA) {
          return -1;
        }
        if (!aIsA && bIsA) {
          return 1;
        }
  
        // B 部分排在 A 之前，内部按 num 降序
        if (aIsB && !bIsB) {
          return -1;
        }
        if (!aIsB && bIsB) {
          return 1;
        }
  
        // C 部分排在 B 后面，内部按 num 降序
        if (aIsC && !bIsC) {
          return -1;
        }
        if (!aIsC && bIsC) {
          return 1;
        }
  
        // D 部分排在最后，内部按 num 降序
        if (aIsD && !bIsD) {
          return -1;
        }
        if (!aIsD && bIsD) {
          return 1;
        }
  
        // A, B, C, D 内部按 num 降序排序
        return b.num - a.num;
      }
  
      // isDeal 为 true 时：
      if (a.isDeal && b.isDeal) {
        // 按 num 降序排序
        return b.num - a.num;
      }
  
      return 0; // 如果上述条件没有命中，保持原顺序
    });
    if (totalStats && totalStats.total_out !== undefined && totalStats.yesterday_balance !== undefined) {
      const needarrange = totalStats.total_out - totalStats.yesterday_balance - arrange;
      this.setData({
        needarrange: needarrange,
      });
    } else {
      this.setData({
        needarrange: "未知",
      });
    }
    const updatedData = sortedData.map(item => ({
      ...item,
      isDeal: item.isDeal === true ? true : false // 只有 isDeal 为 true 时保留 true，其他都设置为 false
    }));
    // 更新页面数据
    this.setData({
      cardData: updatedData,
      arrange: arrange,
      totalChaForCancel: totalChaForCancel,
      totalJine: totalJine,
    });
  
    console.log('更新后的 cardData:', updatedData);
  
    console.log("开始计算表格的数据",this.data.cardData)
  },
  onCopyValueArray(e) {
    const unique_id = e.currentTarget.dataset.uniqueId;
    console.log(unique_id)
    // 获取 cardData
    const { cardData } = this.data;
  
    // 查找匹配的项
    const targetItem = cardData.find(item => item.unique_id === unique_id);
    if (!targetItem) {
      wx.showToast({
        title: '未找到匹配数据',
        icon: 'none',
      });
      return;
    }
  
    let { jine, valueArray, cha, num } = targetItem;
  
    // 如果 valueArray 为空，设置为 [0]
    if (!valueArray || valueArray.length === 0) {
      valueArray = [0];
    }
    let symbol = '';
    if (cha === 0) {
      symbol = '❇️';
    } else if (cha > 0) {
      symbol = '✴️';
    } else {
      symbol = '🅾️';
    }
    // 处理复制内容：jine valueArray = cha
    const formattedValues = valueArray.map(value => `-${value}`).join('');
    const copyContent = `${num}${symbol}${jine}${formattedValues}=${cha}`;
  
    // 复制到剪贴板
    wx.setClipboardData({
      data: copyContent,
      success: () => {
        wx.showToast({
          title: '复制成功',
          icon: 'success',
        });
      },
      fail: () => {
        wx.showToast({
          title: '复制失败',
          icon: 'none',
        });
      },
    });
  
  },
  onUserCopy(e) {
    const { cardData } = this.data
    // 获取当前行的 unique_id
    const userkey = e.currentTarget.dataset.userkey;
    const username = e.currentTarget.dataset.username;
    console.log(userkey)
    // 在 cardData 中查找对应的项，并筛选出 cha > 0 且 isCancel 为 false 的数据
    const filteredData = cardData.filter(item => 
      item.user_key === userkey && item.cha > 0 && item.isCancel === false
    );
    filteredData.sort((a, b) => parseFloat(a.num) - parseFloat(b.num));
  
    if (filteredData.length > 0) {
      // 遍历所有符合条件的数据，格式化每条数据
      const formattedContents = filteredData.map(item => {
        let { jine, valueArray, cha, num } = item;
  
        // 如果 valueArray 为空，设置为 [0]
        if (!valueArray || valueArray.length === 0) {
          valueArray = [0];
        }
  
        // 根据 cha 的值设置 symbol
        let symbol = '';
        if (cha === 0) {
          symbol = '❇️';
        } else if (cha > 0) {
          symbol = '✴️';
        } else {
          symbol = '🅾️';
        }
  
        // 格式化复制内容
        const formattedValues = valueArray.map(value => `-${value}`).join('');
        return `${num}${symbol}${jine}${formattedValues}=${cha}`;
      });
  
      // 拼接所有格式化内容，用换行符分隔
      const copyContent = formattedContents.join('\n');
  
      // 调用 wx.setClipboardData 设置复制内容
      wx.setClipboardData({
        data: copyContent,
        success: () => {
          wx.showToast({
            title: `复制${username}未付`,
            icon: 'success',
            duration: 2000
          });
        },
        fail: () => {
          wx.showToast({
            title: '复制失败',
            icon: 'error',
            duration: 2000
          });
        }
      });
    } else {
      wx.showToast({
        title: '无符合条件的数据',
        icon: 'none',
        duration: 2000
      });
    }
  },
  
  onCopyCancelData() {
    const { arrange, totalJine, totalChaForCancel} = this.data;
    // 筛选出 isCancel 为 true 的数据项
    const cancelItems = this.data.cardData.filter(item => item.isCancel);
    // 按照 num 字段升序排列
    cancelItems.sort((a, b) => parseFloat(a.num) - parseFloat(b.num));
    // 计算 cancelItems 中所有 cha 的总和
    const totalCha = cancelItems.reduce((sum, item) => sum + (item.cha || 0), 0);
    console.log("cancelItems",cancelItems)
    // 创建一个数组来保存所有格式化的复制内容
    const copyContents = cancelItems.map(targetItem => {
      let { jine, valueArray, cha, num } = targetItem;
  
      // 如果 valueArray 为空，设置为 [0]
      if (!valueArray || valueArray.length === 0) {
        valueArray = [0];
      }
  
      // 根据 cha 值决定 symbol
      let symbol = '';
      if (valueArray.length === 0 || valueArray[0] === 0) {
        symbol = '🅾️';
      } else {
        symbol = '✴️';
      }

  
      // 处理复制内容：jine valueArray = cha
      const formattedValues = valueArray.map(value => `-${value}`).join('');
      const copyContent = `${num}${symbol}${jine}${formattedValues}= ${cha}`;
  
      return copyContent;
    });
    const copyContent = `⚛️总  安  排: ${totalJine}⚛️\n⚛️实际安排: ${arrange}⚛️`;
    // 将总和 cha 作为第一行
    const totalChaLine = `↪️退货总额: ${totalCha}↩️`;
    const Line = `====================`;
    // 将所有复制内容合并成一个字符串
    const finalCopyContent = [copyContent, totalChaLine, Line , ...copyContents].join('\n'); // 每个条目换行显示
  
    // 将最终的内容复制到剪贴板
    wx.setClipboardData({
      data: finalCopyContent,
      success: () => {
        wx.showToast({
          title: '已复制内容到剪贴板',
          icon: 'success',
          duration: 2000
        });
      },
      fail: () => {
        wx.showToast({
          title: '复制失败',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },
  copyTotals() {
    // 从页面数据中获取需要复制的值
    const { arrange, totalJine, totalChaForCancel, totalStats } = this.data;
    if (!totalStats || totalStats === '') {
      wx.showToast({
        title: '需打开账单页重新复制！',
        icon: 'none',
      });
      return; // 如果为空，终止函数执行
    }
    const total_out = Math.floor(totalStats.total_out / 10000);
    const yesterday_balance = Math.floor(totalStats.yesterday_balance / 10000);
    const floor_arrange = Math.floor(arrange / 10000);
    const needarrange = total_out - yesterday_balance - floor_arrange
    let yesterdayBalanceFormatted = '';
    if (yesterday_balance > 0) {
      yesterdayBalanceFormatted = `-${yesterday_balance}`;  // 如果是正数，前面加上-
    } else if (yesterday_balance < 0) {
      yesterdayBalanceFormatted = `+${Math.abs(yesterday_balance)}`;  // 如果是负数，转换为正数并前面加上+
    }
    console.log("needarrange",needarrange)
    // 格式化需要复制的内容
    const copyContent = `还需🛄${total_out}${yesterdayBalanceFormatted}-${floor_arrange}=${needarrange}`;
  
    // 使用微信小程序的 `wx.setClipboardData` 方法复制内容
    wx.setClipboardData({
      data: copyContent,
      success: () => {
        wx.showToast({
          title: '复制成功',
          icon: 'success'
        });
      },
      fail: (error) => {
        console.error('复制失败:', error);
        wx.showToast({
          title: '复制失败',
          icon: 'none'
        });
      }
    });
  },
  
  
  
  
});
