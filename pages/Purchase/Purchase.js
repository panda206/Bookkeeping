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
      { key: "btn10", name: "10" }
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
  getStorageSyncTable() {
    // 从本地存储中获取 tableData，若没有则初始化为空数组
    //const storedTableData = wx.getStorageSync('tableData') || [];
    // 获取当前页面的 dateValue（假设你在页面中已经定义了 dateValue）
    //const currentDateValue = this.data.dateValue;
    // 使用 filter 筛选出 dateValue 与当前页面的 dateValue 相同的项
    //const filteredTableData = storedTableData.filter(item => item.dateValue === currentDateValue);
    // 设置到页面的 data 中，渲染页面
    //this.setData({
      //tableData: filteredTableData,
    //});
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
      let { rowId, card_id, tableData } = this.data;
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
      const selectedButton = buttons.find(button => button.key === selectedKey);
      const currentTime = new Date();
      const hours = currentTime.getHours().toString().padStart(2, '0'); // 获取小时，补齐为两位
      const minutes = currentTime.getMinutes().toString().padStart(2, '0'); // 获取分钟，补齐为两位
      const sendtime = `${hours}:${minutes}`;
      console.log("dateValue",dateValue)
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
            // 获取本地存储的 tableData，若没有则初始化为空数组
            //let localTableData = wx.getStorageSync('tableData') || [];
            // 将新数据添加到现有的本地数据中
            //localTableData.unshift(dataToTable); // 插入新的数据到数组顶部
            // 将更新后的数据保存到本地存储
            //wx.setStorageSync('tableData', localTableData);
            this.setData({ tableData: updatedTableData }); // 更新页面数据
            console.log("tableData",updatedTableData)
            wx.showToast({ title: '入库成功！', icon: 'none', duration: 1000 });   
          } else {
            wx.showToast({ title: '保存失败', icon: 'none', duration: 1000 });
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
          that.deleteData(id);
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
  // 删除数据库的条数据
  deleteData: function (id) {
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