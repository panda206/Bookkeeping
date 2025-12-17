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
  },
  onShow() {

    const app = getApp();
    const buttons = app.globalData.buttons;
    this.setData({
      buttons: buttons,
    });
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
    console.log("buttons",buttons)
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

  // 关闭虚拟框
  closePopup() {
    this.setData({ showPopup: false });
  },

  // 输入框修改事件
  onNumChange(e) {
    this.setData({ num: e.detail.value });
  },

  onJineChange(e) {
    this.setData({ jine: e.detail.value });
  },

  onBishuChange(e) {
    this.setData({ bishu: e.detail.value });
  },

  // 解析粘贴板内容
  parseClipboardContent(content) {
    const numMatch = content.match(/(\d+)\u{1F7E5}/u); // 匹配🟥之前的数字  39🟥转124（2笔） 
    const jineMatch = content.match(/转([\d\.万wW]+)/); // 匹配转之后的数值
    const bishuMatch = content.match(/[\（\(](\d+)笔/); // 匹配中文或英文括号中的数字


    let jine = jineMatch ? jineMatch[1] : "";
    if (/万|w|W/.test(jine)) {
      jine = parseFloat(jine) * 10000;
    }

    return {
      num: numMatch ? numMatch[1] : "",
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
  onConfirm: function() {
    let { num, jine, bishu, cardData } = this.data; // 获取 num, jine, bishu 的值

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
    let { num, jine, bishu, user_key, dateValue, user_name } = this.data;
    const unique_id = Date.now(); // 使用时间戳作为唯一 ID
    if (!user_key || user_key.trim() === '') {
      user_key = "000"; // 如果为空，赋值为 '000'
    }
    if (!user_name || user_name.trim() === '') {
      user_name = "0"; // 如果为空，赋值为 '000'
    }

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
      },  
      success: (res) => {
        // 假设API请求成功后，关闭虚拟框并清空数据
        if (res.statusCode === 200) {
          wx.showToast({
            title: '保存成功',
            icon: 'success'
          });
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
            cardData: [{ num, jine, bishu, user_key, user_name, unique_id, dateValue }, ...this.data.cardData]
          });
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
            // 对获取到的数据进行倒序
            const reversedData = res.data.data.reverse();
            // 将返回的数据存储到页面的 cardData 中
            this.setData({
              cardData: reversedData
            });
            const app = getApp(); // 获取全局 App 实例
            app.globalData.cardData = this.data.cardData;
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
    const { cardData, jinhuoData } = this.data;
    if (!cardData || !jinhuoData) {
      console.error('cardData 或 jinhuoData 数据缺失');
      return;
    }
  
    // 遍历 cardData，计算每个卡片的差值
    const updatedCardData = cardData.map((card) => {
      const { num, jine, unique_id } = card;
      const numStr = String(num);
      console.log("num",numStr)
      // 筛选出 jinhuoData 中匹配 unique_id 的所有数据
      const matchingJinhuo = jinhuoData.filter(item => item.card_id === numStr);
      // 提取所有的 value 值组成数组
      const valueArray = matchingJinhuo.map(item => item.value || 0);
      console.log("matchingJinhuo",matchingJinhuo)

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
  
    // 更新页面数据
    this.setData({
      cardData: updatedCardData,
    });
  
    console.log('更新后的 cardData:', updatedCardData);
  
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
  
  
  
});
