// pages/index/index.js
// 在外部定义 timeoutId
let timeoutId = null;  // 用于保存当前的定时器ID
Page({
  data: {
    value1: 0, // 第一个U2K的初始值
    value2: '0',  // 第二个U的初始值
    value3: 0, // 下方的hui值
    ben: 0,        // ben 计算值
    cha: 0,         // cha 计算值
    rows: Array(12).fill({ text: '', num1: 1, num2: 0, checked: true }),
    socketOpen: false,
    socketMessage: '',
    connected: "connecting...",
  },
  onShow() {
    const app = getApp();
    const globalRows = app.globalData.rows;
    this.setData({
      rows: globalRows,
    });
    this.updateChaColor(); // 更新颜色
    this.fetchDataFromServer();
  },
  
  onLoad: function() {
    //this.fetchUsers();
    //this.addData();  // 每次输入变化时保存数据
    console.log("加载页面成功！");  // 检查初始化时 rows 中每一项的 checked 状态
    this.fetchDataFromServer();
    this.connectWebSocket();
    this.fetchButtonsData();
  },
  // 第一个文本框的输入事件
  onInput1: function(e) {
    let inputValue = e.detail.value.trim(); // 获取输入框的值并去掉空格
    if (inputValue === '') {
      // 如果输入框为空，不进行任何操作，设置为 0
      this.setData({
        value1: 0
      });
      

      return;
    }
    // 处理值为负数或无效数字的情况
    let value = parseFloat(inputValue);
    if (isNaN(value) || value < 0) {
      wx.showModal({
        title: '提示',
        content: '第一个文本框的值不能为负数，请重新输入。',
        showCancel: false, // 不显示取消按钮
        success: () => {
          this.setData({
            value1: 0 // 恢复为初始值
          });
          this.addData();  // 每次输入变化时保存数据
        }
      });
    } else {
      // 输入有效数字时更新 value1，并去掉多余的前导 0
      this.setData({
        value1: value.toString().replace(/^0+/, '') || '0' // 去掉前导零
      });
      this.calculateBenAndCha();
      this.addData();
    }
  },

  // 第二个文本框的输入事件
  onInput2: function(e) {
    let inputValue = e.detail.value.trim(); // 获取输入框的值并去掉空格

    // 如果输入框为空，直接设置为默认值
    if (inputValue === '') {
      this.setData({
        value2: '0' // 如果输入框为空，保持默认值 '0'
      });
      return;
    }

    // 去掉首位的0，避免输入时出现多余的0
    if (inputValue.indexOf('0') === 0 && inputValue.length > 1 && inputValue[1] !== '.') {
      inputValue = inputValue.replace(/^0+/, ''); // 去除开头的0
    }
    // 如果输入的内容是有效的（数字和小数点），允许输入
    let isValid = /^(\d+(\.\d*)?)?$/.test(inputValue);

    if (isValid) {
      this.setData({
        value2: inputValue // 直接设置输入值
      });
      this.calculateBenAndCha();
      this.addData();
    } else {
      // 如果输入无效，弹出提示
      wx.showModal({
        title: '提示',
        content: '请输入合法的数字格式，最多保留两位小数。',
        showCancel: false
      });
    }
  },

  // 第二个文本框输入完成时进行格式化，保留两位小数
  onBlur2: function() {
    let value = parseFloat(this.data.value2) || 0;
    if (value <= 0) {
      value = 0.01; // 保证不为负数
    }
    // 保留两位小数
    this.setData({
      value2: value.toFixed(2)
    });
    this.calculateBenAndCha();
    this.addData();
  },
  // 第一个文本框的增加按钮点击事件
  increase1: function() {
    let value = parseInt(this.data.value1) || 0; // 获取当前值，如果不是数字则设为 0
    value += 1;
    this.setData({
      value1: value
    });
    this.addData();  // 每次输入变化时保存数据
    this.calculateBenAndCha();
  },
  // 第一个文本框的减少按钮点击事件
  decrease1: function() {
    let value = parseInt(this.data.value1) || 0; // 获取当前值，如果不是数字则设为 0
    value -= 1;
    if (value <= 0) {
      value = 1;
    }
    this.setData({
      value1: value
    });
    this.addData();  // 每次输入变化时保存数据
    this.calculateBenAndCha();
  },
  // 第二个文本框的增加按钮点击事件
  increase2: function() {
    let value = parseFloat(this.data.value2) || 0; // 获取当前值，如果不是数字则设为 0
    value += 0.01;
    this.setData({
      value2: value.toFixed(2) // 保留两位小数，防止精度问题
    });
    this.calculateBenAndCha();
    this.addData();
  },

  // 第二个文本框的减少按钮点击事件
  decrease2: function() {
    let value = parseFloat(this.data.value2) || 0; // 获取当前值，如果不是数字则设为 0
    value -= 0.01;
    // 如果增加后小于等于0，设置为最小值 0.01
    if (value <= 0) {
      value = 0.01;
    }
    this.setData({
      value2: value.toFixed(2) // 保留两位小数，防止精度问题
    });
    this.calculateBenAndCha();
    this.addData();
  },
  // 文本框输入事件
  onTextInput: function (e) {
    const index = e.target.dataset.index; // 获取当前行的索引
    const value = e.detail.value;  // 获取输入框的内容
    const rows = [...this.data.rows]; // 获取当前 rows 数据的副本

    // 确保 rows[index] 是已定义的
    if (rows[index]) {
      rows[index].text = value;  // 更新对应行的文本框内容
      this.setData({ rows });    // 更新数据
      this.addData();
    } else {
      console.error(`Index ${index} not found in rows array.`);
    }
  },
  // 数字框3的输入事件
  onNumInput3: function (e) {
    let value = e.detail.value.trim();
    this.setData({
      value3: value
    });
    this.updateNum2(); // 更新 num2
    this.calculateBenAndCha();
    
    console.log("value3",this.data.value3)
  },
  // 数字框输入事件（带按钮的数字框）
  onNumInput: function (e) {
    const index = e.target.dataset.index; // 获取当前行的索引
    let value = e.detail.value.trim();  // 获取输入框的内容，去掉两端的空
    // 防止值小于等于0
    let parsedValue = parseFloat(value);
    if (parsedValue <= 0) {
      parsedValue = 1;  // 如果输入小于等于0，则将其设为1
    }
    const rows = [...this.data.rows];
    if (index !== undefined && rows[index] !== undefined) {
      rows[index].num1 = value;  // 更新对应行的数字框内容，保留原始值
      this.setData({ rows });
    } else {
      console.error(`Index ${index} not found in rows array.`);
    }
    console.log(rows[index].num1)
  },
  // 数字框输入框失去焦点（blur）事件，保留四位小数
  onNumBlur: function (e) {
    const index = e.target.dataset.index;
    let value = e.detail.value.trim();
    // 如果输入框为空或删除了所有字符，设置为0
    if (value === '') {
      value = '0';
    }
    // 防止值小于等于0
    let parsedValue = parseFloat(value);
    if (parsedValue <= 0) {
      parsedValue = 1;  // 如果输入小于等于0，则将其设为0.0001
    }
    // 格式化为四位小数
    value = parsedValue.toFixed(4);
    const rows = [...this.data.rows];
    if (index !== undefined && rows[index] !== undefined) {
      rows[index].num1 = value;  // 更新对应行的数字框内容，保留四位小数
      this.setData({ rows });
    } else {
      console.error(`Index ${index} not found in rows array.`);
    }
    this.updateNum2(); // 更新 num2
    this.addData();
  },
  increase_discount: function (e) {
    const index = e.target.dataset.index;
    const rows = [...this.data.rows];
    if (index !== undefined && rows[index] !== undefined) {
      let newValue = parseFloat(rows[index].num1) + 0.0005;
      newValue = newValue.toFixed(4);  // 保留四位小数
      rows[index].num1 = newValue;  // 更新对应行的数字框内容
      this.setData({ rows });
      this.updateNum2(); // 更新 num2
      this.addData();
    } else {
      console.error(`Index ${index} not found in rows array.`);  // 错误提示
    }

  },

  // 减小按钮事件
  decrease_discount: function (e) {
    const index = e.target.dataset.index;
    const rows = [...this.data.rows];
    if (index !== undefined && rows[index] !== undefined) {
      let newValue = parseFloat(rows[index].num1) - 0.0005;
      // 防止值小于等于0
      if (newValue <= 0) {
        newValue = 0.0001;
      }
      newValue = newValue.toFixed(4);  // 保留四位小数
      rows[index].num1 = newValue;  // 更新对应行的数字框内容
      this.setData({ rows });
      this.updateNum2(); // 更新 num2
      this.calculateBenAndCha();
      this.addData();
    } else {
      console.error(`Index ${index} not found in rows array.`);  // 错误提示
    }
  },
  onCheckboxGroupChange(e) {
    const index = e.currentTarget.dataset.index;  // 获取复选框的index
    const checked = e.detail.value.length > 0;   // 获取复选框选中的状态
    
    // 更新对应的 item.checked 值
    const updatedRows = [...this.data.rows];
    updatedRows[index].checked = checked;
  
    this.setData({
      rows: updatedRows
    });
    this.addData();
    console.log("复选框状态已更新：", updatedRows[index].checked);
  },
 
  increase_hui: function () {
    this.setData({
      value3: (parseFloat(this.data.value3 || 0) + 0.1).toFixed(1)
    });
    this.updateNum2(); // 更新 num2
    this.calculateBenAndCha();
    this.addData();
    console.log("value3",this.data.value3)
  },
  decrease_hui: function () {
    this.setData({
      value3: (parseFloat(this.data.value3 || 0) - 0.1).toFixed(1)
    });
    this.updateNum2(); // 更新 num2
    this.calculateBenAndCha();
    this.addData();
    console.log("value3",this.data.value3)
  },


  // 更新每行的 num2，基于 value3 和 num1
  updateNum2: function() {
    const value3 = parseFloat(this.data.value3) || 0;
    const rows = this.data.rows.map(row => {
      if (row.num1 > 0) {
        row.num2 = (value3 / row.num1).toFixed(2); // 更新 num2，保留四位小数
      }
      return row;
    });
    this.setData({ rows });
    
  },
  // 计算 ben 和 cha
  calculateBenAndCha: function() {
    const ben = (this.data.value1 / this.data.value2).toFixed(1);  // 计算 ben = value1 / value2
    const cha = (ben - this.data.value3).toFixed(1);  // 计算 cha = value3 - ben
    const han = (100000/this.data.value3).toFixed(1);
    this.setData({
      ben: ben,
      cha: cha,
      han: han
    });
    this.updateChaColor();
  },
  updateChaColor: function() {
    let color = '#000'; // 默认黑色
    console.log(this.data.cha)
    // 根据 cha 的值设置颜色
    if (this.data.cha > 1) {
      color = '#00c421'; // cha > 1 时为绿色
    } else if (this.data.cha > 0 && this.data.cha <= 1) {
      color = '#e9ab02'; // cha 在 0 和 1 之间时为黄色
    } else {
      color = '#e60000'; // cha <= 0 时为红色
    }
    // 更新 value3 的颜色
    this.setData({
      value3Color: color,
    });
  },
// 发起请求将数据保存到后端
// 保存数据的函数
addData: function() {
  // 判断 value1 是否为整数，不是则设置为 0
  let value1 = this.data.value1;
  if (!Number.isInteger(value1)) {
    value1 = 0;
  }
  // 保留 value2 和 value3 两位小数
  let value2 = parseFloat(this.data.value2).toFixed(2);
  let value3 = parseFloat(this.data.value3).toFixed(2);
  // 处理 rows 数据
  const rowsToSave = this.data.rows.map((row, index) => {
    // 如果 row.text 为空，则设置为其索引值
    const text = row.text.trim() === "" ? (index + 1).toString() : row.text;
    // 保留 num1 四位小数
    const num1 = parseFloat(row.num1).toFixed(4);
    // 获取 checked 值，默认为 true
    const checked = row.checked !== undefined ? row.checked : false;
    return { text: text, num1: num1, checked: checked };
  });
  console.log("rows", rowsToSave);
  // 先清除之前的定时器（如果有的话）
  if (timeoutId) {
    clearTimeout(timeoutId);
  }
  // 设置新的定时器，延迟 4 秒执行保存操作
  timeoutId = setTimeout(() => {
    console.log("执行保存操作");
    // 发送请求
    wx.request({
      url: 'https://whitepanda.cn/addData',  // 后端 API 地址
      method: 'POST',
      header: {
        'Content-Type': 'application/json'
      },
      data: {
        value1: value1,
        value2: value2,
        value3: value3,
        rows: rowsToSave  // 只传送 rows 中的 text 和 num1
      },
      
      success: (res) => {
        if (res.statusCode === 200) {
          console.log('数据保存成功:', res.data);
          wx.showToast({
            title: '数据保存成功',
            icon: 'none'
          });
        } else {
          console.log('保存数据失败:', res.statusCode);
          wx.showToast({
            title: '保存失败',
            icon: 'error'
          });
        }
      },
      fail: (error) => {
        console.log('请求失败', error);
        wx.showToast({
          title: '请求失败',
          icon: 'none'
        });
      }
    });

  }, 4000);  // 延迟4秒执行保存操作
},
 // 从后端获取hui表数据
fetchDataFromServer: function() {
  wx.request({
    url: 'https://whitepanda.cn/getData',  // 后端API地址
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200 && res.data) {
        const data = res.data;
        // 更新小程序页面数据
        this.setData({
          value1: data.U2K, // 设置value1
          value2: data.U, // 设置value2
          value3: data.Hui, // 设置value3
          rows: data.rows.map((row, index) => ({
            text: row.text || '',
            num1: row.num1 || 0,
            checked: row.checked === 1 ? true : false
          }))
        });
        // 将 rows 设置为全局变量
        const app = getApp(); // 获取全局 App 实例
        app.globalData.rows = this.data.rows;
        this.updateNum2();
        this.calculateBenAndCha();
        console.log("获取数据库数据成功！")
      } else {
        wx.showToast({
          title: '获取数据失败',
          icon: 'error'
        });
      }
    },
    fail: (err) => {
      console.error("请求失败", err);
      wx.showToast({
        title: '请求失败',
        icon: 'none'
      });
    }
  });
},
 // 获取当前时间的小时和分钟
 getCurrentTime: function() {
  const date = new Date();
  const hours = date.getHours().toString().padStart(2, '0');  // 保证小时两位数
  const minutes = date.getMinutes().toString().padStart(2, '0');  // 保证分钟两位数
  return `${hours}:${minutes}`;
},
// 复制按钮的处理函数
copyValue: function () {
  const currentTime = new Date();
  const hours = currentTime.getHours().toString().padStart(2, '0'); // 获取小时，补齐为两位
  const minutes = currentTime.getMinutes().toString().padStart(2, '0'); // 获取分钟，补齐为两位
  const timeStr = `当前时间：${hours}:${minutes}`; // 格式化时间
  // 过滤出 checked 为 true 的行，并获取 text 和 num2 的值
  const rowsData = this.data.rows
    .filter(row => row.checked)  // 只保留 checked 为 true 的行
    .map(row => `${row.text} : ${parseFloat(row.num2).toFixed(1)}`)  // 处理符合条件的行
    .join('\n');
  // 组合要复制的内容
  const content = `${timeStr}\n${rowsData}`;
  // 将内容复制到剪贴板
  wx.setClipboardData({
    data: content,
    success: function () {
      wx.showToast({
        title: '已复制',
        icon: 'success',
        duration: 2000
      });
    }
  });
},
// 连接 WebSocket
connectWebSocket: function () {
  let that = this;  // 保存当前的 this
  const socket = wx.connectSocket({
    url: 'wss://whitepanda.cn:4000',  // WebSocket 服务端的 URL
    header: {
      'content-type': 'application/json'
    },
    success: function () {
      console.log('WebSocket 连接成功');
      
    },
    fail: function (err) {
      console.log('WebSocket 连接失败', err);
      that.setData({
        connected: "connection_failed"  // 设置为连接失败
      });
      
    }
  });

  // 监听 WebSocket 连接成功事件
  socket.onOpen(function (res) {
    console.log('WebSocket 已连接');
    that.setData({
      socketOpen: true,
      connected:"connected"
    });
    
    // 发送消息到服务器
    socket.send({
      data: 'Hello, Server!'
    });
  });

  // 监听 WebSocket 消息事件
  socket.onMessage(function (res) {
    console.log('接收到服务器消息：', res.data);
    that.setData({
      socketMessage: res.data,
      connected:"connected"
    });
    
  });

  // 监听 WebSocket 关闭事件
  socket.onClose(function () {
    console.log('WebSocket 已关闭');
    that.setData({
      socketOpen: false,
      connected:"not connected"
    });
    // 尝试重新连接 WebSocket
    console.log('尝试重新连接 WebSocket...');
    that.setData({
      connected: "connecting"  // 更新连接状态为错误
    });
    setTimeout(() => {
      that.connectWebSocket();  // 重新连接
    }, 5000);  // 5秒后重新连接
  });

  // 监听 WebSocket 错误事件
  socket.onError(function (err) {
    console.error('WebSocket 错误', err);
    that.setData({
      connected: "connection_error"  // 更新连接状态为错误
    });
    setTimeout(() => {
      that.connectWebSocket();  // 重新连接
    }, 5000);  // 5秒后重新连接
    
  });
},

// 发送消息
sendMessage: function () {
  if (this.data.socketOpen) {
    wx.sendSocketMessage({
      data: 'Hello, this is a test message!'
    });
  } else {
    console.log('WebSocket 尚未连接');
  }
},
// 页面卸载时关闭 WebSocket
onUnload: function () {
  wx.closeSocket();
},
fetchButtonsData() {
  wx.request({
    url: 'https://whitepanda.cn/getButtons', // 替换为你的后端接口地址
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200 && Array.isArray(res.data.buttons)) {
        // 将 user_key 修改为 key，并按照 user_key 的顺序排序
        const formattedButtons = res.data.buttons
          .map(button => ({
            key: button.user_key, // 将 user_key 改为 key
            name: button.name,
          }))
          .sort((a, b) => {
            // 提取数字部分进行排序
            const numA = parseInt(a.key.replace('btn', ''), 10);
            const numB = parseInt(b.key.replace('btn', ''), 10);
            return numA - numB;
          });
  
        this.setData({ buttons: formattedButtons }); // 更新到小程序的数据绑定
        const app = getApp(); // 获取全局 App 实例
        app.globalData.buttons = this.data.buttons;
        console.log("排序后的buttons",this.data.buttons)
      } else {
        console.error("获取按钮数据失败:", res.data.error || "未知错误");
      }
    },
    fail: (err) => {
      console.error("请求失败:", err);
    }
  });
},

});
