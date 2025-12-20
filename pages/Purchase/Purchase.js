// pages/Purchase/Purchase.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    dateValue: '',
    inputValue: "", // 用来存储输入的数字
    card_id:"",
    ru: "", // 存储最终确认的值
    showPopup: false,  // 弹出框是否显示
    selectedKey: "",   // 选中的按钮的 key，默认没有选中
    showNameEditPopup: false,  // 控制修改名称的虚拟框显示
    selectedButtonIndex: null, // 当前长按的按钮索引
    isDeleted: false,
    isSelected:false,
    borderColor:'#f0f0f0',
    symbol : '',
    numHeight: 40, // 默认高度
    buttons: [  // 按钮列表
      { key: "btn1", name: "1" },
      { key: "btn2", name: "2" },
      { key: "btn3", name: "3" },
      { key: "btn4", name: "4" },
      { key: "btn5", name: "5" },
      { key: "btn6", name: "6" },
      { key: "btn7", name: "7" },
      { key: "btn8", name: "8" },
      { key: "btn9", name: "9" },
      { key: "btn10", name: "10" },
      { key: "btn11", name: "11" },
      { key: "btn12", name: "12" },
      { key: "btn13", name: "13" },
      { key: "btn14", name: "14" },
      { key: "btn15", name: "15" }
    ],
    tableData: [] // 初始化表格数据为空数组
  },
  onLoad() {
    // 初始化时获取当前日期
    this.updateDate();
    // 每四个小时更新一次日期
    setInterval(() => {
      this.updateDate();
    }, 4 * 60 * 60 * 1000);  // 每4小时更新一次
    this.fetchButtonsData();
    
  },
  
  onShow() {
    const app = getApp();
    const buttons = app.globalData.buttons;
    this.setData({
      buttons : buttons,
    });
    this.getJinhuoData();
  },
  onUnload() {
  },
  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
  },
  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
  },
  

  // 计算输入框的高度，确保随内容变化
  calculateHeight: function(value) {
    // 设置行高
    const lineHeight = 20; 
    // 计算内容的行数
    const lineCount = Math.ceil(value.length / 30); // 假设每行30个字符
    // 高度随着内容增加
    return Math.max(lineCount * lineHeight + 20, 40); // 最小高度为40px
  },
  updateDate: function () {
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');
    // 设置当前日期
    const formattedDate = `${year}-${month}-${day}`;
    // 更新数据
    this.setData({
      dateValue: formattedDate
    });
    this.getJinhuoData();
    //this.getStorageSyncTable();
  },
  onDateChange: function (e) {
    // 获取用户选择的日期
    const selectedDate = e.detail.value;
    console.log('用户选择的日期:', selectedDate);
    this.setData({
      dateValue: selectedDate
    });
    this.getJinhuoData();
    //this.getStorageSyncTable();
  },
  // 处理数字按钮点击
  onKeyTap: function (e) {
    const key = e.currentTarget.dataset.key;  // 获取点击的键值
    console.log(key)
    let inputValue = this.data.inputValue;
    let card_id = this.data.card_id;
    // 检查 showPopup 是否为 true，如果是，除了确认键，其他键都不能操作
    if (this.data.showPopup && key !== "confirm") {
      return; // 退出函数，不做任何处理
    }
    
    if (key === "delete" && !this.data.showcardId && !this.data.ReveseshowcardId) {
      // 如果是删除键，删除最后一个字符
      inputValue = inputValue.slice(0, -1);  
      this.setData({
        inputValue: inputValue
      });
      console.log("点击删除：",inputValue)
    } else if (key === "delete" && this.data.showcardId) {
      card_id = card_id.slice(0, -1);  
      this.setData({
        card_id: card_id
      });
    }else if (key === "delete" && this.data.ReveseshowcardId) {
      card_id = card_id.slice(0, -1);  
      this.setData({
        card_id: card_id
      });
    }else if (key === "confirm" && !this.data.ReveseshowcardId && !this.data.showPopup && !this.data.showcardId) {
      // 如果是确认键，先检查输入的值是否为空或不是整数
    if (!inputValue || !Number.isInteger(Number(inputValue))) {
      // 如果为空或者不是整数，提示用户
      wx.showToast({
        title: '请输入有效的整数',
        icon: 'none',
        duration: 1000
      });
      return; // 终止确认操作
    }
      console.log("执行1")
      // 如果是确认键，保存输入的值为 ru
      this.setData({
        ru: inputValue,
        showPopup: true,
        
        
      });
      console.log("当前值：",this.data.ru)
      
    } else if (key === "confirm"  && !this.data.ReveseshowcardId && this.data.showPopup && !this.data.showcardId) {
      if (!this.data.selectedKey) {
        wx.showToast({
          title: '请选择一个用户',
          icon: 'none',
          duration: 1000
        });
        return;
      }
      this.setData({
        showPopup: false,
        showcardId: true,
      });
    }  
    else if (key === "confirm"  && this.data.ReveseshowcardId && !this.data.showPopup && !this.data.showcardId) {
      let { rowId, card_id, tableData, dateValue } = this.data;
      if (!card_id || card_id.trim() === '') {
        card_id = "000"; // 如果为空，赋值为 '000'
      }
      if (!rowId || !card_id) {
        wx.showToast({
          title: '缺少必要参数',
          icon: 'none',
          duration: 2000,
        });
        return;
      }
      // 发起请求修改数据
      wx.request({
        url: 'https://whitepanda.cn/updateJinhuo', // 替换为实际后端接口地址
        method: 'POST',
        data: {
          id: rowId,          // 传入 rowId 对应的 id
          card_id: card_id,   // 要修改的 card_id
        },
        success: (response) => {
          if (response.statusCode === 200 && response.data.success) {
            wx.showToast({
              title: '修改成功',
              icon: 'success',
              duration: 2000,
            });
            // 如果需要更新页面数据，可以在这里操作
            const updatedTableData = tableData.map((item) => {
              if (item.id === rowId) {
                return { ...item, card_id }; // 更新匹配行的 card_id
              }
              return item;
            });
            this.setData({
              tableData: updatedTableData,    
            });
            this.Determine_balance(card_id, dateValue)
          } else {
            wx.showToast({
              title: response.data.message || '修改失败',
              icon: 'none',
              duration: 2000,
            });
          }
        },
        fail: () => {
          wx.showToast({
            title: '请求失败，请重试',
            icon: 'none',
            duration: 2000,
          });
        },
      });
  
      this.setData({
        ReveseshowcardId: false,
        card_id:""
      });
      console.log("修改完成",this.data.rowId, this.data.card_id)
    } else if (key === "confirm" && !this.data.showPopup && this.data.showcardId && !this.data.ReveseshowcardId) {
      // 如果点击的是确认按钮，并且虚拟框已显示
      if (!this.data.selectedKey) {
        wx.showToast({
          title: '请选择一个用户',
          icon: 'none',
          duration: 1000
        });
        return;
      }
      // 隐藏虚拟框，并输出最终结果
      this.setData({
        showPopup: false,
        showcardId: false,
      });
      console.log('输入值：',this.data.ru, '选择的按钮：',this.data.selectedKey);
      // 构造需要存储的数据
      let { dateValue, ru, selectedKey, buttons, tableData, isDeleted, isSelected, card_id } = this.data;
      if (!card_id || card_id.trim() === '') {
        card_id = "000"; // 如果为空，赋值为 '000'
      }
      console.log("card_id",card_id)
      console.log('运行时 buttons:', this.data.buttons);
      console.log('运行时 keys:', this.data.buttons.map(b => b.key));

      const selectedButton = buttons.find(button => button.key === selectedKey);
      const currentTime = new Date();
      const hours = currentTime.getHours().toString().padStart(2, '0'); // 获取小时，补齐为两位
      const minutes = currentTime.getMinutes().toString().padStart(2, '0'); // 获取分钟，补齐为两位
      const sendtime = `${hours}:${minutes}`;
      console.log("dateValue",dateValue)
      console.log("selectedButton",selectedButton)
      
      const uniqueId = Date.now(); // 生成唯一 ID
      const dataToSave = {
        id: uniqueId,        // 唯一 ID
        value: ru,           // 输入的值
        user_key: selectedButton.key, // 按钮的 user_key
        name: selectedButton.name,     // 按钮的名称
        dateValue: dateValue,
        card_id: card_id,
      };  
      const dataToTable = {
        id: uniqueId,        // 唯一 ID
        value: ru,           // 输入的值
        user_key: selectedButton.key, // 按钮的 user_key
        name: selectedButton.name,     // 按钮的名称
        dateValue: dateValue,
        created_at: sendtime,
        isSelected: isSelected,
        card_id: card_id
      };
      console.log("要存储的数据：", dataToSave);
      wx.request({
        url: 'https://whitepanda.cn/saveJinhuo', // 替换为你的存储接口地址
        method: 'POST',
        data: dataToSave,
        header: {
          'Content-Type': 'application/json',
        },
        success: (res) => {
          if (res.statusCode === 200) {
            // 将存储的数据插入到表格顶部
            const updatedTableData = [dataToTable, ...tableData]; // 将新数据插入到最前面
          
            this.setData({ tableData: updatedTableData }); // 更新页面数据
            this.Determine_balance(card_id, dateValue, () => {
              if (ru < 0) {
                this.saveOverPayment(dataToSave); // 在 Determine_balance 执行完后再执行
              }
            });
            console.log("tableData",updatedTableData)
            wx.showToast({ title: '入库成功！', icon: 'none', duration: 1000 });   
          } else {
            wx.showToast({ title: '入库失败！', icon: 'none', duration: 1000 });
          }
        },
        fail: (err) => {
          wx.showToast({ title: '请求失败', icon: 'none', duration: 1000 });
          console.error('请求失败:', err);
        }
      });
      // 重置输入值和选中按钮为默认状态
      this.setData({
        ru: "",           
        selectedKey: "",  
        inputValue: "",
        card_id: "",    
      }, () => {
        console.log('Data after reset:', this.data.inputValue); // 调试
      });
    } else {
      // 其他数字或者符号按键，直接添加到 inputValue 后面
      // 如果当前值为空或者为0，且输入的值为 "0"，则不允许添加 "0"
      if ((inputValue === "" || inputValue === "0") && !this.data.ReveseshowcardId && key === "0") {
        return; // 如果输入的是 "0" 且当前值为空或为 "0"，不做任何处理
      }
      if ((card_id === "" || card_id === "0") && this.data.ReveseshowcardId && key === "0") {
        return; // 如果输入的是 "0" 且当前值为空或为 "0"，不做任何处理
      }
      if ((card_id === "" || card_id === "0") && this.data.showcardId && key === "0") {
        return; // 如果输入的是 "0" 且当前值为空或为 "0"，不做任何处理
      }
      if ( !this.data.showPopup && !this.data.showcardId && !this.data.ReveseshowcardId) {
        // 其他数字或者符号按键，直接添加到 inputValue 后面
        inputValue += key;
        // 更新 inputValue 数据
        this.setData({
          inputValue: inputValue
        });
      }
      if ( !this.data.showPopup && this.data.showcardId && !this.data.ReveseshowcardId) {
        // 其他数字或者符号按键，直接添加到 inputValue 后面
        card_id += key;
        // 更新 inputValue 数据
        this.setData({
          card_id: card_id
        });
      }
      if ( this.data.ReveseshowcardId && !this.data.showPopup && !this.data.showcardId) {
        // 其他数字或者符号按键，直接添加到 inputValue 后面
        console.log(key)
        card_id += key;
        // 更新 inputValue 数据
        this.setData({
          card_id: card_id
        });
      }
      
    }
  },
  
  

  Determine_balance: function(card_id,dateValue,callback){
    const { tableData } = this.data
    console.log("card_id,tableData",card_id, tableData)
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
          const result = tableData
            .filter(item => item.card_id === card_id && (item.isDeleted !== true)) // 匹配 card_id 且 isDeleted 不为 true
            .map(item => ({
              value: Number(item.value), // 将 value 转换为数字
              name: item.name
            }));
                                                   
          // 计算 value 的总和
          const totalValue = result.reduce((sum, item) => sum + item.value, 0);
          const result_updatedData = updatedData
            .filter(item => item.num === card_id) // 匹配 card_id
            .map(item => ({
              jine: Number(item.jine), // 将 value 转换为数字
              name: item.user_name
            }));
          // 提取 result_updatedData 中第一个 name
          const firstUserName = result_updatedData.length > 0 ? result_updatedData[0].name : "未安排";
          const totalJine = result_updatedData.reduce((sum, item) => sum + item.jine, 0);
          const balance = totalJine - totalValue
          let borderColor = '#ffffff'; // 默认灰色边框
          let symbol = ''; // 默认灰色边框
          if (balance === 0) {
            borderColor = '#5AF22C'; // balance 为 0 时，边框为绿色
            symbol = '❇️';
          } else if (balance < 0) {
            borderColor = '#FC3008';
            symbol = '🅾️' ; // balance 小于 0 时，边框为红色
          } else if (balance > 0) {
            borderColor = '#D9D4C7'; // balance 小于 0 时，边框为红色❇️✴️🅾
            symbol = '✴️';
          }
          const displayBalance = "=" + balance;
          // 处理 result 中的每个 value，前面加上 - 号
          const updatedResult = result.map(item => {
            // 判断 value 是否为负数
            const formattedValue = item.value >= 0 ? `-${item.value}` : `+${Math.abs(item.value)}`;
            
            // 返回更新后的 item
            return {
              ...item,
              value: formattedValue // 根据条件修改 value
            };
          });
          const valueString = updatedResult
            .map(item => item.value) // 提取 value
            .reverse() // 倒序排列
            .join(""); // 将 value 用空字符串连接成一个长字符串

          console.log("应付", totalJine);
          console.log("已付款:", valueString);
          console.log("余款", balance);
          console.log("客户", firstUserName);
          console.log("symbol", symbol);
          
          // 将返回的数据存储到页面的 cardData 中
          this.setData({
            cardData: updatedData,
            totalJine: totalJine,
            valueString: valueString,
            balance: balance,
            firstUserName: firstUserName,
            displayBalance: displayBalance,
            borderColor: borderColor,
            card_number: card_id,
            symbol:symbol,
          });
          // 操作完成后执行回调
          if (callback && typeof callback === 'function') {
             callback(); // 回调执行
          } 
          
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
      }
    });
    
  },
  saveOverPayment: function(dataToSave){
    const { totalJine } = this.data
    console.log("存储的值为负数，确认是否需要登记多付！")
    console.log("dataToSave_totalJine", dataToSave, totalJine)
    const card_id = "🆔" + dataToSave.card_id
    const value = "多付" + dataToSave.value
    const Jine = "卡总额" + totalJine
    this.setData({
      showpOverPayment:true,
      over_card_id : card_id,
      over_value : value,
      over_name : dataToSave.name,
      over_totalJine : Jine,
      over_data: dataToSave,


    });

  },
  onNotesChange: function(e) {
    let value = e.detail.value;
    console.log(value)
    // 获取文本框内容的高度
    let numHeight = this.calculateHeight(value);
    
    // 更新 num 和 numHeight
    this.setData({
      notes: value,
      numHeight: numHeight
    });
  },
  onConfirm: function() {
    const {over_data, totalJine, notes} = this.data
    console.log(over_data,totalJine,notes)
    // 准备要发送的数据
    const dataToSave = {
      card_id: over_data.card_id,
      dateValue: over_data.dateValue,
      id: over_data.id,
      name: over_data.name,
      user_key: over_data.user_key,
      value: over_data.value,
      totalJine: totalJine, // 数字类型数据
      notes: notes // 文本类型数据
    };
    // 发送 POST 请求到服务器
    wx.request({
      url: 'https://whitepanda.cn/saveOverData',
      method: 'POST',
      data: dataToSave,
      success: (res) => {
        console.log('服务器响应:', res);
        if (res.statusCode === 200) {
          if (res.data.message === '数据保存成功') {
            wx.showToast({
              title: '已保存到待追！',
              icon: 'success',
            });
            this.setData({
              showpOverPayment: false,
              notes: "",
            });
          } else {
            wx.showToast({
              title: '保存失败，请重试',
              icon: 'none',
            });
          }
        } else {
          wx.showToast({
            title: `请求失败: ${res.statusCode}`,
            icon: 'none',
          });
        }
      },
      fail: (error) => {
        console.error('请求失败:', error);
        wx.showToast({
          title: '请求失败',
          icon: 'none',
        });
      }
    });
  },
  onCancel: function() {
    this.setData({
      showpOverPayment:false,
      notes:"",
    });
  },
  CopyCardData:function() {
    const {firstUserName,card_number,symbol,totalJine,valueString,displayBalance} = this.data
    // 组合要复制的文本
    const textToCopy = `${firstUserName}\n${card_number}${symbol}${totalJine}${valueString}${displayBalance}`;

    // 调用 wx.setClipboardData 将文本复制到剪贴板
    wx.setClipboardData({
      data: textToCopy,
      success: function(res) {
        wx.showToast({
          title: `复制 ${card_number}号 成功!`,
          icon: 'none',
          duration: 1000,
        });
      },
      fail: function(err) {
        console.error('复制失败:', err);
        wx.showToast({
          title: '复制失败!',
          icon: 'none',
          duration: 1500,
        });
      }
    });
  },
  getJinhuoData() {
    const {dateValue} = this.data
    console.log('dateValue:', dateValue);
    wx.request({
      url: 'https://whitepanda.cn/getJinhuoByDate', // 替换为你的后端接口地址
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
              const jinhuoTotable = this.updatedtableData(jinhuoRes.data);
              console.log("服务器获取的jinhuoData",this.data.jinhuoData)
            } else {
              console.error('获取进货数据失败:', jinhuoRes.data);
              wx.showToast({
                  title: '获取进货数据失败',
                  icon: 'none',
                  duration: 1000
              });
          }
      },
      fail: (jinhuoErr) => {
          console.error('获取进货数据请求失败:', jinhuoErr);
          wx.showToast({
              title: '获取进货数据失败',
              icon: 'none',
              duration: 1000
          });
      }
  });
  },
  formatTime(datetime) {
    const date = new Date(datetime);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  },
  updatedtableData(jinhuoData){
    const { isSelected } = this.data
    const sortedData = jinhuoData.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    console.log("updatedtableData_jinhuoData",sortedData)
    const tableData = sortedData.map(item => ({
      id: item.id,
      card_id: item.card_id,
      value: item.value,
      user_key: item.user_key,
      name: item.name,
      dateValue: item.dateValue,
      created_at: this.formatTime(item.created_at),
      isSelected: isSelected,
    }));
    console.log("tableData",tableData)
    this.setData({
      tableData: tableData
    });
  },
  onLongPress: function(e) {
    var that = this;
    const id = e.currentTarget.dataset.id; // 获取长按行的 id
    const card_id = e.currentTarget.dataset.cardid;  // 获取当前行的id
    const updatedTableData = that.data.tableData.map(item => 
      item.id === id ? { ...item, isSelected: true } : item
    );
    console.log('长按的行 ID:', id);
    console.log('长按的行 updatedTableData:', updatedTableData);
    this.setData({
      tableData: updatedTableData
    });
    wx.showModal({
      title: '提示',
      content: '您确定要删除这条数据吗？',
      success: function(res) {
        if (res.confirm) {
          //that.deleteData(itemToDelete, index); // 如果用户确认，调用删除数据的函数
          // 调用删除函数，传递 ID
          that.deleteData(id,card_id);
          that.deleteOverData(id);
          console.log('删除成功！');
        }else if (res.cancel) {
          // 用户点击了取消，重置所有行的 isSelected 状态
          var updatedTableData = that.data.tableData.map(item => ({
            ...item,
            isSelected: false
          }));
          that.setData({
            tableData: updatedTableData
          });
        }
      }
    });
    console.log('长按的行 ID:', id);

  },
  //删除多付信息的数据
  deleteOverData: function(id){
    console.log("删除多付信息的数据",id)
    wx.request({
      url: 'https://whitepanda.cn/deleteOverData', // 替换为实际的删除 API URL
      method: 'POST',
      data: { id: id }, // 发送的删除数据，包含要删除的 id
      success: (res) => {
        console.log('删除响应:', res);
        if (res.statusCode === 200 && res.data.message === '数据删除成功') {
          wx.showToast({
            title: '多付信息删除成功',
            icon: 'none',
          });
          consol.log("多付信息删除成功！")
          // 可以在这里更新数据列表，或者刷新页面
          // 比如可以调用更新数据的函数来重新获取表格数据
        } else {
          wx.showToast({
            title: '删除失败，请重试',
            icon: 'none',
          });
        }
      },
      fail: (error) => {
        console.error('请求失败:', error);
        wx.showToast({
          title: '请求失败',
          icon: 'none',
        });
      }
    });
  },
  // 删除进货数据库的条数据
  deleteData: function (id,card_id) {
    const { dateValue } = this.data
    console.log("dateValue",dateValue)
    const that = this;
    // 调用后端删除接口
    wx.request({
      url: 'https://whitepanda.cn/deleteJinhuo', // 替换为你的删除接口地址
      method: 'POST',
      data: { id }, // 传递 ID
      header: {
        'Content-Type': 'application/json',
      },
      success: function (res) {
        if (res.statusCode === 200) {
          let storedTableData = wx.getStorageSync('tableData') || [];
          const updatedstoredTableData = storedTableData.map(item => 
            item.id === id ? { ...item, isDeleted: true } : item
          );
          // 更新 tableData 中对应行的 isDeleted 值
          const updatedTableData = that.data.tableData.map(item => 
            item.id === id ? { ...item, isDeleted: true } : item
          );
          var afterData = updatedTableData.map(item => ({
            ...item,
            isSelected: false
          }));
          
          that.setData({
            tableData: afterData
          });
          //@@@重新计算卡状态数据@@@//
          that.Determine_balance(card_id,dateValue);
          // 将更新后的数据保存回本地存储
          wx.setStorageSync('tableData', updatedstoredTableData);
  
          wx.showToast({
            title: '删除成功！',
            icon: 'success',
            duration: 1000,
          });
        } else {
          wx.showToast({
            title: '删除失败！',
            icon: 'none',
            duration: 1000,
          });
          console.error('删除失败:', res.data);
        }
      },
      fail: function (err) {
        wx.showToast({
          title: '请求失败！',
          icon: 'none',
          duration: 1000,
        });
        console.error('请求失败:', err);
      }
    });
  },
  // 按钮点击处理
  onPopupBtnTap: function (e) {
    const key = e.currentTarget.dataset.key;  // 获取点击的按钮 key
    this.setData({
      selectedKey: key,  // 更新选中按钮的 key
    });

    console.log("选中了按钮：" + key);
  },
  // 长按事件处理，显示修改名称的虚拟框
  onPopupBtnLongPress: function (e) {
    const index = e.currentTarget.dataset.index;  // 获取长按的按钮索引
    const key = e.currentTarget.dataset.key;  // 获取点击的按钮 key
    const app = getApp();
    const buttons = app.globalData.buttons;
    const selectedButton = buttons.find(button => button.key === key);  // 查找对应的按钮
    console.log("selectedButton",selectedButton)
    this.setData({
      selectedButtonIndex: index,  // 保存长按的按钮索引
      selectedButtonKey: key,  // 保存长按的按钮key
      newButtonName: selectedButton ? selectedButton.name : "",  // 将当前按钮的名称显示在输入框中
      showNameEditPopup: true  // 显示修改名称的虚拟框
    });
    console.log("selectedButtonIndex:",this.data.selectedButtonIndex)
    console.log("selectedButtonKey:",this.data.selectedButtonKey)
  },

  // 修改名称的虚拟框输入
  onNameInputChange: function (e) {
    this.setData({
      newButtonName: e.detail.value  // 获取输入的新名称
    });
  },
  // 确认修改名称
  onConfirmNameChange: function () {
    const { selectedButtonKey, selectedButtonIndex, newButtonName, buttons } = this.data;
    console.log("newButtonName", this.data.newButtonName);
    console.log("selectedButtonKey", this.data.selectedButtonKey);
  
    // 使用 find 查找对应的按钮对象
    const selectedButton = buttons.find(button => button.key === selectedButtonKey);
    if (selectedButton) {
      if (newButtonName) {
        // 更新按钮的名称
        selectedButton.name = newButtonName;
  
        // 更新 buttons 数据
        this.setData({
          buttons: [...buttons],  // 更新按钮列表，重新设置 buttons 数组
          showNameEditPopup: false,  // 隐藏修改名称的虚拟框
          newButtonName: ""  // 清空输入框
        });
        const app = getApp();
        app.globalData.buttons = [...buttons];  // 同步全局变量
        console.log("Updated buttons", this.data.buttons);
  
        // 发送请求到服务器保存更新后的按钮数据
        wx.request({
          url: 'https://whitepanda.cn/saveButtons',  // 替换成你的服务器地址
          method: 'POST',
          data: {
            buttons: this.data.buttons  // 发送更新后的按钮数据
          },
          header: {
            'Content-Type': 'application/json',  // 设置请求头
          },
          success: function (res) {
            if (res.statusCode === 200) {
              wx.showToast({
                title: '用户名称已更新',
                icon: 'success',
                duration: 1000
              });
            } else {
              wx.showToast({
                title: '保存失败',
                icon: 'none',
                duration: 1000
              });
            }
          },
          fail: function (err) {
            wx.showToast({
              title: '请求失败',
              icon: 'none',
              duration: 1000
            });
            console.error('请求失败:', err);
          }
        });
  
      } else {
        wx.showToast({
          title: '名称不能为空',
          icon: 'none',
          duration: 1000
        });
      }
    } else {
      wx.showToast({
        title: '按钮未找到',
        icon: 'none',
        duration: 1000
      });
    }
  },
  // 取消修改名称
  onCancelNameChange: function () {
    this.setData({
      showNameEditPopup: false  // 隐藏修改名称的虚拟框
    });
  },
  //获取数据库user表的buttons的数据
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
  handleRowClick: function (e) {
    const rowId = e.currentTarget.dataset.key;  // 获取当前行的id
    const rowName = e.currentTarget.dataset.name;  // 获取当前行的id
    const dateValue = this.data.dateValue;     // 获取页面上的日期值

    console.log('Clicked row id:', rowId);
    console.log('Page dateValue:', dateValue);
    // 显示加载中提示框
    wx.showLoading({
      title: '加载中...',
      mask: true // 防止触摸事件
    });
    // 调用服务器接口获取数据
    this.fetchDataFromServer(rowId, dateValue, rowName);
  },
  // 从服务器获取 jinhuo 和 chuhuo 数据
fetchDataFromServer: function (rowId, dateValue, rowName) {
  // 请求获取 jinhuo 表数据
  wx.request({
    url: 'https://whitepanda.cn/getJinhuoData', // 替换为你的 jinhuo 数据接口地址
    method: 'POST',
    data: {
      id: rowId,
      dateValue: dateValue
    },
    success: (res) => {
      if (res.statusCode === 200) {
        console.log('jinhuo 数据:', res.data);
        const jinhuoData = res.data; // 保存 jinhuo 数据
        this.getChuhuoData(rowId, dateValue, jinhuoData, rowName); // 获取 chuhuo 数据，并传递 jinhuoData
      } else {
        console.error('获取 jinhuo 数据失败:', res.data);
        wx.hideLoading(); // 隐藏加载中提示框
      }
    },
    fail: (err) => {
      console.error('请求失败:', err);
      wx.hideLoading(); // 隐藏加载中提示框
    }
  });
},

// 请求获取 chuhuo 表数据并跳转页面
getChuhuoData: function (rowId, dateValue, jinhuoData, rowName) {
  // 请求获取 chuhuo 表数据
  wx.request({
    url: 'https://whitepanda.cn/getChuhuoData', // 替换为你的 chuhuo 数据接口地址
    method: 'POST',
    data: {
      id: rowId,
      dateValue: dateValue
    },
    success: (res) => {
      if (res.statusCode === 200) {
        console.log('chuhuo 数据:', res.data);
        const chuhuoData = res.data; // 保存 chuhuo 数据

        // 获取 yue 数据
        this.getYueData(rowId, dateValue, jinhuoData, chuhuoData, rowName);
      } else {
        console.error('获取 chuhuo 数据失败:', res.data);
        wx.hideLoading(); // 隐藏加载中提示框
      }
    },
    fail: (err) => {
      console.error('请求失败:', err);
      wx.hideLoading(); // 隐藏加载中提示框
    }
  });
},
 // 计算前一天的日期
 getPreviousDate: function (currentDate) {
  const date = new Date(currentDate);
  date.setDate(date.getDate() - 1);
  return date.toISOString().split('T')[0];
},
// 请求获取 yue 表数据
getYueData: function (rowId, dateValue, jinhuoData, chuhuoData, rowName) {
  wx.request({
    url: 'https://whitepanda.cn/getYueData', // 替换为你的 yue 数据接口地址
    method: 'POST',
    data: {
      id: rowId,
      dateValue: this.getPreviousDate(dateValue),
    },
    success: (res) => {
      if (res.statusCode === 200) {
        console.log('yue 数据:', res.data);
        const yueData = res.data; // 保存 yue 数据

        // 跳转到目标页面，并传递所有数据
        wx.hideLoading(); // 隐藏加载中提示框
        wx.navigateTo({
          url: `/pages/userbill/userbill?jinhuoData=${JSON.stringify(jinhuoData)}&chuhuoData=${JSON.stringify(chuhuoData)}
          &yueData=${JSON.stringify(yueData)}&rowName=${JSON.stringify(rowName)}
          &rowId=${JSON.stringify(rowId)}&dateValue=${JSON.stringify(dateValue)}`
        });
      } else {
        console.error('获取 yue 数据失败:', res.data);
        wx.hideLoading(); // 隐藏加载中提示框
      }
    },
    fail: (err) => {
      console.error('请求失败:', err);
      wx.hideLoading(); // 隐藏加载中提示框
    }
  });
},
reviseCardid:function(e){
  const rowId = e.currentTarget.dataset.id;  // 获取当前行的id
  const card_num = e.currentTarget.dataset.cardid;  // 获取当前行的id
  const card_id = card_num === '000' ? '' : card_num; // 判断并设置为空
  this.setData({
    card_id: card_id,
    rowId: rowId,
    ReveseshowcardId: true,
  });
  console.log(card_id,rowId)
},
})