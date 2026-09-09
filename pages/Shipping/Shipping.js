// pages/Purchase/Purchase.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    dateValue: '',
    inputValue: "", // 用来存储输入的数字
    Price: "", // 用来存储输入的数字
    ru: "", // 存储最终确认的值
    out: "", // 存储最终确认的值
    showPopup: false,  // 弹出框是否显示
    selectedKey: "",   // 选中的按钮的 key，默认没有选中
    showNameEditPopup: false,  // 控制修改名称的虚拟框显示
    selectedButtonIndex: null, // 当前长按的按钮索引
    isDeleted: false,
    isSelected:false,
    types: [  // 按钮列表
      { tp_key: "1", name: "1" },
      { tp_key: "2", name: "2" },
      { tp_key: "3", name: "3" },
      { tp_key: "4", name: "4" },
      { tp_key: "5", name: "5" },
      { tp_key: "6", name: "6" },
      { tp_key: "7", name: "7" },
      { tp_key: "8", name: "8" },
      { tp_key: "9", name: "9" },
      { tp_key: "10", name: "10" },
      { tp_key: "11", name: "11" },
      { tp_key: "12", name: "12" },
    ],
    factorys:[
      { fac_key: "1", name: "1" },
      { fac_key: "2", name: "2" },
      { fac_key: "3", name: "3" },
      { fac_key: "4", name: "4" },
      { fac_key: "5", name: "5" },
    ],
    tableData: [] // 初始化表格数据为空数组
  },

  onLoad() {
    // 初始化时获取当前日期
    this.updateDate();
    const app = getApp();
    const rows = app.globalData.rows;
    const buttons = app.globalData.buttons;
    // 每四个小时更新一次日期
    setInterval(() => {
      this.updateDate();
    }, 4 * 60 * 60 * 1000);  // 每4小时更新一次
    this.fetchButtonsData();
    this.fetchFactorysData();
  },
  getStorageSyncTable() {
    // 从本地存储中获取 tableData，若没有则初始化为空数组
    const storedTableData = wx.getStorageSync('chuhuotableData') || [];
    console.log("storedTableData",storedTableData)
    // 获取当前页面的 dateValue（假设你在页面中已经定义了 dateValue）
    const currentDateValue = this.data.dateValue;

    // 使用 filter 筛选出 dateValue 与当前页面的 dateValue 相同的项
    const filteredTableData = storedTableData.filter(item => item.dateValue === currentDateValue);
    // 设置到页面的 data 中，渲染页面
    this.setData({
      tableData: filteredTableData,
    });
  },
  onShow() {
    const app = getApp();
    const rows = app.globalData.rows;
    const buttons = app.globalData.buttons;
    this.setData({
      buttons: buttons,
    });
    console.log("rows",rows);
    console.log("buttons",this.data.buttons);
    console.log('buttons length:', this.data.buttons.length)

    // 按 tp_key 顺序更新 types 的 name 值
    const updatedTypes = this.data.types.map((type) => {
      const index = parseInt(type.tp_key, 10) - 1; // tp_key 是字符串，需要转为数字并减 1 获取对应索引
      if (index >= 0 && index < rows.length) {
        type.name = rows[index]?.text || type.name; // 设置 name 为对应 rows 的 text
      }
      return type;
    });
    // 更新页面数据
    this.setData({
      types: updatedTypes
    });
    console.log("types",this.data.types)
    this.getchuhuoData()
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
    //this.getStorageSyncTable();
  },
  onDateChange: function (e) {
    // 获取用户选择的日期
    const selectedDate = e.detail.value;
    console.log('用户选择的日期:', selectedDate);
    this.setData({
      dateValue: selectedDate
    });
    //this.getStorageSyncTable();
  },
  // 处理数字按钮点击
  onKeyTap: function (e) {
    const key = e.currentTarget.dataset.key;  // 获取点击的键值
    let inputValue = this.data.inputValue;
    let Price = this.data.Price;
    console.log("按钮被点击")

    // 检查 showPopup 是否为 true，如果是，除了确认键，其他键都不能操作
    if (this.data.showPopup && key !== "confirm") {
      return; // 退出函数，不做任何处理
    }
    
    if (key === "delete") {
      if (!this.data.showPrice) {
        // 如果是删除键，删除最后一个字符
        inputValue = inputValue.slice(0, -1);  
        this.setData({
          inputValue: inputValue
        });
      }
      if (this.data.showPrice) {
        // 如果是删除键，删除最后一个字符
        Price = Price.slice(0, -1);  
        this.setData({
          Price: Price
        });
      }
      
      
      console.log("点击删除：",inputValue)
    } else if (key === "confirm" && !this.data.showPopup && !this.data.showPrice && !this.data.showUser && !this.data.showFac) {
      // 如果是确认键，先检查输入的值是否为空或不是整数
    if (!inputValue) {
      // 如果为空或者不是整数，提示用户
      wx.showToast({
        title: '请输入有效的数',
        icon: 'none',
        duration: 1000
      });
      return; // 终止确认操作
    }
      // 如果是确认键，保存输入的值为 ru
      this.setData({
        ru: inputValue,
        showPopup: true,
        showX_type: true,
      });
      console.log("当前值：",this.data.ru)
      
    } else if (key === "confirm" && this.data.showPopup) {
      // 如果点击的是确认按钮，并且虚拟框已显示
      if (!this.data.selectedKey) {
        wx.showToast({
          title: '请选择一个按钮',
          icon: 'none',
          duration: 1000
        });
        return;
      }
      // 隐藏虚拟框，并输出最终结果
      this.setData({
        showPopup: false,
        showPrice: true,    // 显示 showPrice
        showX_type: false
      });
      const selectedKey = this.data.selectedKey; // 获取 selectedKey
      const app = getApp();
      const rows = app.globalData.rows;
      if (selectedKey && selectedKey >= 1 && selectedKey <= rows.length) {
        // 获取对应行的 num2 值
        const num2Value = rows[selectedKey - 1].num2; // selectedKey - 1 转换为数组索引
        console.log('选择的按钮:', selectedKey, '对应行的 num2 值:', num2Value);
        // 如果需要，可以存储或使用 num2Value
        this.setData({
          Price: parseFloat(num2Value).toFixed(1), // 将 num2Value 保存到数据中（可选）
        });
      }
      console.log('输入值：',this.data.ru, '选择的按钮：',this.data.selectedKey);
      console.log("对应的价格值",this.data.Price)
      
    } else if (key === "confirm" && !this.data.showPopup && this.data.showPrice) {
      if (!this.data.Price) {
        wx.showToast({
          title: '请输入价格',
          icon: 'none',
          duration: 1000
        });
        return;
      }
      this.setData({
        showPrice: false,    // 显示 showPrice
        showUser :true,
        showX_user :true
      });
      
      console.log("开始输入价格",this.data.Price)
    }else if (key === "confirm" && !this.data.showPopup && !this.data.showPrice && this.data.showUser) {
      if (!this.data.selectedUserKey) {
        wx.showToast({
          title: '请选择一个按钮',
          icon: 'none',
          duration: 1000
        });
        return;
      }
      
      this.setData({
        showUser : false,
        showX_user :false,
        showFac : true,
        showX_fac :true
      });
      const app = getApp();
      const rows = app.globalData.rows;
      const buttons = app.globalData.buttons;
      const factorys = app.globalData.factorys;
      console.log("factorys",factorys)
      
    } else if (key === "confirm" && !this.data.showPopup && !this.data.showPrice && !this.data.showUser && this.data.showFac) {
      //console.log("factorys",this.data.factorys)
      if (!this.data.selectedFacKey) {
        wx.showToast({
          title: '请选择一个工厂',
          icon: 'none',
          duration: 1000
        });
        return;
      }
      this.saveShipData();
      this.setData({
        showFac : false,
        showX_fac :false,
      });

    } else {
      // 其他数字或者符号按键，直接添加到 inputValue 后面
      // 如果当前值为空或者为0，且输入的值为 "0"，则不允许添加 "0"
      if ((inputValue === "" || inputValue === "0") && key === "0") {
        return; // 如果输入的是 "0" 且当前值为空或为 "0"，不做任何处理
      }
      // 其他数字或者符号按键，直接添加到 inputValue 后面
      
      // 更新 inputValue 数据
      if (!this.data.showPopup && !this.data.showPrice && !this.data.showUser) {
        inputValue += key;
        this.setData({
          inputValue: inputValue
        });
      }
      // 更新 inputValue 数据
      if (!this.data.showPopup && this.data.showPrice && !this.data.showUser) {
        Price += key;
        this.setData({
          Price: Price
        });
      }
      console.log("设置值")
    }
  },
  onCircleButtonTap(){
    this.setData({
      showPopup: false,
      showPrice: false,
      showUser:  false,
      showFac:   false,
      showX_type: false,
      showX_user: false,
      showX_fac: false,
      selectedUserKey: "",
      selectedBtnname: "",
      selectedKey: "",
      selectedTypename: "",
      ru: "",
      Price: "",
      selectedFacKey: "",
      selectedFacname: "",
      uniqueId: "",
      inputValue:""

    });
  },
  saveShipData: function () {
    const { selectedUserKey, selectedBtnname, selectedKey, selectedTypename, ru, Price, selectedFacKey, selectedFacname, dateValue, tableData, isDeleted, isSelected } = this.data;
    
    const uniqueId = Date.now(); // 生成唯一 ID
    // 数据处理
    //const ruInt = parseInt(ru, 10); // 将 ru 转换为整数
    const ruInt = (ru * 10000).toFixed(0); // 将 ru 转换为整数
    const priceFloat = parseFloat(Price).toFixed(1); // 将 Price 转换为保留一位小数的数
    const cny = (ruInt / priceFloat).toFixed(0); // 计算 cny 并保留两位小数
    console.log("cny",cny)
    const dataToTable = {
      id: uniqueId,        // 唯一 ID
      user_key: selectedUserKey,
      name: selectedBtnname,
      type: selectedTypename,
      value: ruInt,
      price: Price,
      facname: selectedFacname,
      dateValue: dateValue,
      isSelected: isSelected,
    };
    wx.request({
      url: 'https://whitepanda.cn/saveChuhuo',  // 替换成你的服务器 URL
      method: 'POST',
      data: {
        selectedUserKey: selectedUserKey,
        selectedBtnname: selectedBtnname,
        selectedKey: selectedKey,
        selectedTypename: selectedTypename,
        ru: ruInt,
        cny: cny,
        Price: Price,
        selectedFacKey: selectedFacKey,
        selectedFacname: selectedFacname,
        dateValue: dateValue,
        uniqueId: uniqueId  // 使用当前时间戳生成唯一 ID
      },
      header: {
        'Content-Type': 'application/json'  // 设置请求头
      },
      success: (res) => {
        if (res.statusCode === 200) {
          wx.showToast({
            title: '保存成功',
            icon: 'success',
            duration: 1000
          });

          this.setData({
            selectedUserKey: "",
            selectedBtnname: "",
            selectedKey: "",
            selectedTypename: "",
            ru: "",
            Price: "",
            selectedFacKey: "",
            selectedFacname: "",
            uniqueId: "",
            inputValue:""
          });
          const updatedTableData = [dataToTable, ...tableData]; // 将新数据插入到最前面
          // 获取本地存储的 tableData，若没有则初始化为空数组
          //let localTableData = wx.getStorageSync('chuhuotableData') || [];
          // 将新数据添加到现有的本地数据中
          //localTableData.unshift(dataToTable); // 插入新的数据到数组顶部
          // 将更新后的数据保存到本地存储
          //wx.setStorageSync('chuhuotableData', localTableData);
          this.setData({ tableData: updatedTableData }); // 更新页面数据
          
        } else {
          wx.showToast({
            title: '保存失败',
            icon: 'none',
            duration: 1000
          });
          console.error('Save failed:', res.data.message);
        }
      },
      fail: (err) => {
        wx.showToast({
          title: '请求失败',
          icon: 'none',
          duration: 1000
        });
        console.error('Request failed:', err);
      }
    });
  },
  increaseValue: function () {
    this.setData({
      Price: (parseFloat(this.data.Price || 0) + 0.1).toFixed(1)
    });
    console.log("value3",this.data.Price)
  },
  decreaseValue: function () {
    this.setData({
      Price: (parseFloat(this.data.Price || 0) - 0.1).toFixed(1)
    });
    console.log("value3",this.data.Price)
  },
  getchuhuoData(){
    const { dateValue } = this.data
    wx.request({
      url: 'https://whitepanda.cn/getChuhuoByDate', // 替换为你的后端接口地址
      method: 'POST',
      data: { date_Value: dateValue },
      header: {
          'Content-Type': 'application/json'
      },
      success: (chuhuoRes) => {
          if (chuhuoRes.statusCode === 200) {
              console.log('获取出货数据成功:', chuhuoRes.data);
              this.setData({
                  chuhuoData: chuhuoRes.data,
              });
              const chuhuoTotable = this.updatedtableData(chuhuoRes.data);
              console.log("facbuttons",this.data.facbuttons)
            } else {
              console.error('获取出货数据失败:', chuhuoRes.data);
              wx.showToast({
                  title: '获取出货数据失败',
                  icon: 'none',
                  duration: 1000
              });
          }
      },
      fail: (chuhuoErr) => {
          console.error('获取出货数据请求失败:', chuhuoErr);
          wx.showToast({
              title: '获取出货数据失败',
              icon: 'none',
              duration: 1000
          });
      }
  });
  },
  updatedtableData(chuhuoData){
    const { isSelected } = this.data
    const sortedData = chuhuoData.sort((a, b) => new Date(b.id) - new Date(a.id));
    console.log("sortedData",sortedData)
    const tableData = sortedData.map(item => ({
      id: item. unique_id,
      user_key: item.user_key,
      name: item.user_name,
      type: item.type_name,
      value: item.out_quantity,
      price: item.price,
      facname: item.fac_name,
      dateValue: item.dateValue,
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
      url: 'https://whitepanda.cn/deleteChuhuo', // 替换为你的删除接口地址
      method: 'POST',
      data: { id }, // 传递 ID
      header: {
        'Content-Type': 'application/json',
      },
      success: function (res) {
        if (res.statusCode === 200) {
          let storedTableData = wx.getStorageSync('chuhuotableData') || [];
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
          // 将更新后的数据保存回本地存储
          wx.setStorageSync('chuhuotableData', updatedstoredTableData);
          that.setData({
            tableData: afterData
          });
  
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
    const selectedType = this.data.types.find(type => type.tp_key === key);  // 查找对应的按钮
    this.setData({
      selectedKey: key,  // 更新选中按钮的 key
      selectedTypename: selectedType.name
    });

    console.log("选中按钮：" + key + this.data.selectedTypename);
  },
  // 长按事件处理，显示修改名称的虚拟框
  onPopupBtnLongPress: function (e) {
    const index = e.currentTarget.dataset.index;  // 获取长按的按钮索引
    const key = e.currentTarget.dataset.key;  // 获取点击的按钮 key
    const selectedType = this.data.types.find(type => type.tp_key === key);  // 查找对应的按钮
    console.log("selectedType",selectedType)
    this.setData({
      selectedTypeIndex: index,  // 保存长按的按钮索引
      selectedTypeKey: key,  // 保存长按的按钮key
      newTypeName: selectedType ? selectedType.name : "",  // 将当前按钮的名称显示在输入框中
      showNameEditPopup: true  // 显示修改名称的虚拟框
    });
    console.log("selectedTypeIndex:",this.data.selectedTypeIndex)
    console.log("selectedTypeKey:",this.data.selectedTypeKey)
  },

  // 修改名称的虚拟框输入
  onNameInputChange: function (e) {
    this.setData({
      newTypeName: e.detail.value  // 获取输入的新名称
    });
  },
  // 确认修改名称
  onConfirmNameChange: function () {
    const { selectedTypeKey, selectedTypeIndex, newTypeName, types } = this.data;
    const app = getApp();
    const globalRows = app.globalData.rows;
    console.log("newTypeName", this.data.newTypeName);
    console.log("selectedTypeKey", this.data.selectedTypeKey);
    // 使用 find 查找对应的按钮对象
    const selectedType = types.find(type => type.tp_key === selectedTypeKey);
    if (selectedType) {
      if (newTypeName) {
        // 更新按钮的名称
        selectedType.name = newTypeName;
        // 更新 rows 的 name 值
        app.globalData.rows = globalRows.map((row, index) => {
          const matchingType = types.find(type => parseInt(type.tp_key) === index + 1);
          if (matchingType) {
            row.text = matchingType.name; // 同步 text 字段
          }
          return row;
        });
        // 更新 buttons 数据
        this.setData({
          types: [...types],  // 更新按钮列表，重新设置 buttons 数组
          rows: [...app.globalData.rows],      // 更新 rows 数据
          showNameEditPopup: false,  // 隐藏修改名称的虚拟框
          newTypeName: ""  // 清空输入框
        });
        console.log("Updated buttons", this.data.types);
        console.log("Updated global rows", app.globalData.rows);
        // 提取 types 中的 name 值为 type_name
        const type_name = types.map(type => type.name);
        wx.request({
          url: 'https://whitepanda.cn/updateJuan', // 替换为你的服务器路由
          method: 'POST',
          data: { type_name }, // 发送的 payload 数据
          header: {
            'Content-Type': 'application/json' // 根据服务器需求设置
          },
          success: (res) => {
            console.log("数据发送成功:", res.data);
            if (res.data.success) {
              wx.showToast({
                title: '更新成功',
                icon: 'success',
                duration: 1000
              });
            } else {
              wx.showToast({
                title: res.data.message || '服务器更新失败',
                icon: 'none',
                duration: 1000
              });
            }
          },
          fail: (err) => {
            console.error("数据发送失败:", err);
            wx.showToast({
              title: '网络错误',
              icon: 'none',
              duration: 1000
            });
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
    console.log("获取buttons数据")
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
  onUserBtnTap: function (e) {
    const key = e.currentTarget.dataset.key;  // 获取点击的按钮 key
    const selectedBtn = this.data.buttons.find(button => button.key === key);  // 查找对应的按钮
    this.setData({
      selectedUserKey: key,  // 更新选中按钮的 key
      selectedBtnname: selectedBtn.name
    });
    console.log("选中了按钮：" + key + this.data.selectedBtnname);
  },
  onUserBtnLongPress: function (e) {
    const index = e.currentTarget.dataset.index;  // 获取长按的按钮索引
    const key = e.currentTarget.dataset.key;  // 获取点击的按钮 key
    const app = getApp();
    const buttons = app.globalData.buttons;
    const selectedButton = this.data.buttons.find(button => button.key === key);  // 查找对应的按钮
    console.log("selectedButton",selectedButton)
    this.setData({
      selectedButtonIndex: index,  // 保存长按的按钮索引
      selectedButtonKey: key,  // 保存长按的按钮key
      newButtonName: selectedButton ? selectedButton.name : "",  // 将当前按钮的名称显示在输入框中
      showUserNameEditPopup: true  // 显示修改名称的虚拟框
    });
    console.log("selectedButtonIndex:",this.data.selectedButtonIndex)
    console.log("selectedButtonKey:",this.data.selectedButtonKey)
  },
  onCancelUserNameChange: function () {
    this.setData({
      showUserNameEditPopup: false  // 隐藏修改名称的虚拟框
    });
  },
  onUserNameInputChange: function (e) {
    this.setData({
      newButtonName: e.detail.value  // 获取输入的新名称
    });
    console.log("newButtonName",this.data.newButtonName)
  },
  onConfirmUserNameChange: function () {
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
          showUserNameEditPopup: false,  // 隐藏修改名称的虚拟框
          newButtonName: ""  // 清空输入框
        });
        // 更新全局变量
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
  onFacBtnTap: function (e) {
    const key = e.currentTarget.dataset.key;  // 获取点击的按钮 key
    const selectedFac = this.data.factorys.find(factory => factory.fac_key === key);  // 查找对应的按钮
    this.setData({
      selectedFacKey: key,  // 更新选中按钮的 key
      selectedFacname: selectedFac.name,
    });
    console.log("选中了按钮：" + key + this.data.selectedFacname);
  },
  onFacBtnLongPress: function (e) {
    const index = e.currentTarget.dataset.index;  // 获取长按的按钮索引
    const key = e.currentTarget.dataset.key;  // 获取点击的按钮 key
    
    console.log("factorys",this.data.factorys)
    const selectedFactory = this.data.factorys.find(factory => factory.fac_key === key);  // 查找对应的按钮
    console.log("selectedFactory",selectedFactory)
    this.setData({
      selectedFactoryIndex: index,  // 保存长按的按钮索引
      selectedFactoryKey: key,  // 保存长按的按钮key
      newFactoryName: selectedFactory ? selectedFactory.name : "",  // 将当前按钮的名称显示在输入框中
      showFacNameEditPopup: true  // 显示修改名称的虚拟框
    });
    console.log("selectedFactoryIndex:",this.data.selectedFactoryIndex)
    console.log("selectedFactoryKey:",this.data.selectedFactoryKey)
  },
  onFacNameInputChange: function (e) {
    this.setData({
      newFactoryName: e.detail.value  // 获取输入的新名称
    });
    console.log("newFactoryName",this.data.newFactoryName)
  },
  onCancelFacNameChange: function () {
    this.setData({
      showFacNameEditPopup: false  // 隐藏修改名称的虚拟框
    });
  },
  onConfirmFacNameChange: function () {
    const { selectedFactoryKey, selectedButtonIndex, newFactoryName, factorys } = this.data;
    console.log("newFactoryName", this.data.newFactoryName);
    console.log("selectedFactoryKey", this.data.selectedFactoryKey);
  
    // 使用 find 查找对应的按钮对象
    const selectedFactory = factorys.find(factory => factory.fac_key === selectedFactoryKey);
    if (selectedFactory) {
      if (newFactoryName) {
        // 更新按钮的名称
        selectedFactory.name = newFactoryName;
        // 更新 buttons 数据
        this.setData({
          factorys: [...factorys],  // 更新按钮列表，重新设置 buttons 数组
          showFacNameEditPopup: false,  // 隐藏修改名称的虚拟框
          newFactoryName: ""  // 清空输入框
        });
        // 更新全局变量
        const app = getApp();
        app.globalData.factorys = [...factorys];  // 同步全局变量
        console.log("Updated factorys", this.data.factorys);
  
        // 发送请求到服务器保存更新后的按钮数据
        wx.request({
          url: 'https://whitepanda.cn/saveFactorys',  // 替换成你的服务器地址
          method: 'POST',
          data: {
            factorys: this.data.factorys  // 发送更新后的按钮数据
          },
          header: {
            'Content-Type': 'application/json',  // 设置请求头
          },
          success: function (res) {
            if (res.statusCode === 200) {
              wx.showToast({
                title: '工厂名称已更新',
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
  fetchFactorysData: function () {
    wx.request({
      url: 'https://whitepanda.cn/getFactorys',
      method: 'GET',
      success: (res) => {
        if (res.statusCode === 200 && Array.isArray(res.data.data)) {
          console.log('Factory data:', res.data.data);
    
          // 提取 fac_key 和 name
          const factorys = res.data.data.map(({ fac_key, name }) => ({ fac_key, name }));
    
          // 更新本地 factorys
          this.setData({
            factorys: factorys // 更新 data 中的 factorys 数据
          });
    
          // 更新全局变量
          const app = getApp();
          app.globalData.factorys = factorys;
          console.log('Updated factorys in local data and global variable:', factorys);
        } else {
          console.error('Failed to fetch valid factory data:', res.data.message);
        }
      },
      fail: (err) => {
        console.error('Request failed:', err);
      }
    });
  },
  handleRowClick: function (e) {
    const rowId = e.currentTarget.dataset.userKey;  // 获取当前行的id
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



})