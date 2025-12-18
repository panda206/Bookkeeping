// pages/calculation/calculation.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    dateValue: '',
    facbuttons: [], // 按钮数据
    selectedKeys: [], // 已选中的 fac_key
    tablechuhuoData:[],
    selectedRowIds: [], // 存储选中行的 ID
    secendchuhuoData:[],
    isModalVisible: false,
    currentDiscount: "0.0000", // 或者直接初始化为数字 0.0000
    selectedRowId: null, // 当前选中行的 ID
    selectedTotalDiscount: 0,
    selectedTotalQuantity: 0,

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const chuhuoData = JSON.parse(options.chuhuoData || '[]');
    const rowName = JSON.parse(options.rowName || '[]');
    const dateValue = JSON.parse(options.dateValue || '[]');
    console.log("chuhuoData",chuhuoData)
    console.log("rowName",rowName)
    console.log("dateValue",dateValue)
    const addisslected = chuhuoData.map(item => ({
      ...item,
      isselect: item.isselect || false, // 如果已有 isselect，则保持原值；否则设为 false
    }));
    this.setData({
      chuhuoData:addisslected
    });
    this.processChuhuoData(this.data.chuhuoData);
    this.fetchfacrecord(dateValue);

  },
  onShow() {
    const app = getApp();
    const globalRows = app.globalData.rows;
    console.log("globalRows",globalRows)
    this.setData({
      globalRows:globalRows,
    });
  },
  fetchfacrecord: function (dateValue ){

    wx.request({
      url: 'https://whitepanda.cn/getFacRecordData',  // 服务器的接口地址
      method: 'GET',
      data: {
        dateValue: dateValue  // 要查询的日期
      },
      success: (response) => {
        if (response.data.success) {
          const { facselectbuttonData, facorderData } = response.data.data;
          this.ProcessRecord(facselectbuttonData, facorderData);
          // 根据返回的数据进行处理
        } else {
          wx.showToast({
            title: response.data.message,
            icon: 'none',
            duration: 2000
          });
        }
      },
      fail: (error) => {
        console.error('请求失败:', error);
        wx.showToast({
          title: '请求失败',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },
  ProcessRecord: function (facselectbuttonData, facorderData){
    let { facbuttons, chuhuoData, globalRows} = this.data
    console.log("facselectbuttonData",facselectbuttonData)
    console.log("facorderData",facorderData)
    console.log("facbuttons",facbuttons)
    console.log("chuhuoData",chuhuoData)
    chuhuoData.forEach(item => {
      // 在 globalRows 中查找匹配的行
      const matchedRow = globalRows.find(row => row.text === item.type_name);
    
      // 如果找到匹配的行，取 num1 的值，否则赋默认值（例如 0）
      item.discount = matchedRow ? matchedRow.num1 : 0;
    });
    const updatedfacselectbuttonData = facselectbuttonData.map(order => {
      order.isselect = order.isselect === 1; // 1 -> true, 0 -> false
      return order;
    });
    // 遍历 facbuttons 并根据 fac_key 匹配 facselectbuttonData
    facbuttons.forEach(button => {
      // 查找匹配的 fac_key
      const matchedData = updatedfacselectbuttonData.find(item => item.fac_key === button.fac_key);
      
      // 如果找到了匹配的项，则将 isselect 的值添加到 facbuttons 中
      if (matchedData) {
          button.isselect = matchedData.isselect;
      } else {
          // 如果没有匹配项，默认是 0 或者其他逻辑
          button.isselect = false;
      }
    });
    const selectedKeys = facbuttons
      .filter(item => item.isselect)  // 过滤出 isselect 为 true 的项
      .map(item => item.fac_key);     // 提取 fac_key 值

    console.log("选中的fackey集合:", selectedKeys);
    console.log("更新后的 facbuttons:", facbuttons);
    // 第一步：转换 facorderData 中的 isselect 值 0 或 1 转为 false 或 true
    const updatedFacorderData = facorderData.map(order => {
      order.isselect = order.isselect === 1; // 1 -> true, 0 -> false
      return order;
    });
    console.log("更新后的 facorderData", updatedFacorderData);

    // 第二步：根据 fac_order_id 在 chuhuoData 中找到匹配项，并替换 isselect 值
    const updatedChuhuoData = chuhuoData
    .filter(item => updatedFacorderData.some(order => order.fac_order_id == item.id)) // 筛选出匹配的项
    .map(item => {
        // 查找匹配的 fac_order_id
        const matchedOrder = updatedFacorderData.find(order => order.fac_order_id == item.id);

        // 如果找到了匹配项，则返回更新后的数据
        if (matchedOrder) {
            return { ...item, isselect: matchedOrder.isselect };
        } else {
            return item; // 不会发生，因为我们已经使用 filter 筛选出匹配的数据
        }
    })
    .sort((a, b) => {
        // 根据 updatedFacorderData 中 fac_order_id 的顺序排序
        const aIndex = updatedFacorderData.findIndex(order => order.fac_order_id == a.id);
        const bIndex = updatedFacorderData.findIndex(order => order.fac_order_id == b.id);

        // 按照 updatedFacorderData 中 fac_order_id 的顺序排列
        return aIndex - bIndex;
    }); 

    console.log("更新后的 updatedChuhuoData", updatedChuhuoData);
    function formatNumberToThousands(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }
    const formattedData = updatedChuhuoData.map(item => {
      item.out_quantity = formatNumberToThousands(item.out_quantity);
      return item;
    });
    const selectedTotalQuantity = formattedData
    .filter(item => item.isselect) // 筛选 isselect 为 true 的项
    .reduce((total, item) => {
      const quantity = parseFloat((item.out_quantity || "0").replace(/,/g, ""));
      return total + quantity;
    }, 0);
    const selectedTotalDiscount = formattedData
    .filter(item => item.isselect) // 筛选 isselect 为 true 的项
    .reduce((total, item) => {
      const quantity = parseFloat((item.out_quantity || "0").replace(/,/g, "")); // 解析出数量
      const discount = parseFloat(item.discount || "0"); // 解析出折扣
      return total + quantity * discount; // 计算总和
    }, 0);
    

    // 在这里你可以将更新后的 facbuttons 数据进行处理或存储
    this.setData({
        facbuttons: facbuttons,
        tablechuhuoData: formattedData,
        selectedKeys: selectedKeys,
        selectedTotalQuantity: selectedTotalQuantity,
        selectedTotalDiscount: selectedTotalDiscount,
    });

  },
  processChuhuoData(chuhuoData){
    //const {chuhuoData} = this.data
    console.log("chuhuoData-----",chuhuoData)
    const result = {};
    // 遍历出货数据
    chuhuoData.forEach(item => {
      const fac_key = item.fac_key;
      // 如果该 user_key 尚未记录，或者当前项的 id 比已有的最大 id 大，则更新
      if (!result[fac_key] || item.id > result[fac_key].id) {
        result[fac_key] = item; // 存储 user_key 对应的最大 id 项
      }
    });
    const fac_keys = Object.keys(result);
    // 输出每类 user_key 的 user_name 和总类数
    const summary = fac_keys.map(fac_key => ({
      fac_key: fac_key,
      fac_name: result[fac_key].fac_name, // 最大 id 对应的 user_name
    }));
    this.setData({
      facbuttons: summary,
    });
    console.log("summary",summary)
    return {
      totalfac_keys: fac_keys.length,  // 统计总类数
      userNamesByKey: summary,         // 每类的最大 id 的 user_name
    };
  },
  handleUserButtonTap(e) {
    const fac_key = e.currentTarget.dataset.key; // 获取绑定的 userKey
    console.log("fac_key",fac_key)
    const { selectedKeys, facbuttons, chuhuoData  } = this.data;
    console.log("selectedKeys",selectedKeys)
    console.log("facbuttons",facbuttons)
    console.log("chuhuoData",chuhuoData)
    const index = selectedKeys.indexOf(fac_key);
    if (index === -1) {
      selectedKeys.push(fac_key);
    } else {
      selectedKeys.splice(index, 1);
    }
    const updatedButtons = facbuttons.map(item => {
      if (item.fac_key === fac_key) {
        return {
          ...item,
          isselect: !item.isselect, // 切换选中状态
        };
      }
      return item;
    });
    console.log("updatedButtons",updatedButtons)
    this.filteredChuhuoData(selectedKeys)

    // 更新选中状态
    this.setData({
      selectedKeys,
      facbuttons: updatedButtons,
    });
    this.saveFacButton(updatedButtons);

    console.log('当前选中的 fac_key:', selectedKeys);
    console.log('selectedKeys:', selectedKeys);
    console.log('updatedButtons:', updatedButtons);
    
  },
  saveFacButton: function(updatedButtons){
    // 提取 fac_key 和 isselect，如果没有 isselect，则默认值为 false
    const extractedData = updatedButtons.map(item => ({
      fac_key: item.fac_key,
      isselect: item.hasOwnProperty('isselect') ? item.isselect : false  // 检查 isselect 是否存在，如果没有则默认为 false
    }));
    console.log("extractedData",extractedData)
    wx.request({
      url: 'https://whitepanda.cn/saveFacselectData',
      method: 'POST',
      data: extractedData,
      success: (response) => {
        console.log('数据保存成功:', response.data);
        wx.showToast({
          title: '数据保存成功',
          icon: 'success',
          duration: 1000
        });
      },
      fail: (error) => {
        console.error('数据保存失败:', error);
        wx.showToast({
          title: '数据保存失败',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },
  filteredChuhuoData(selectedKeys){
    function formatNumberToThousands(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }
    const { chuhuoData, secendchuhuoData, globalRows } = this.data;
    chuhuoData.forEach(item => {
      // 在 globalRows 中查找匹配的行
      const matchedRow = globalRows.find(row => row.text === item.type_name);
    
      // 如果找到匹配的行，取 num1 的值，否则赋默认值（例如 0）
      item.discount = matchedRow ? matchedRow.num1 : 0;
    });
    console.log(chuhuoData);
    const filteredChuhuoData = chuhuoData.filter(item => 
      selectedKeys.includes(item.fac_key)
    );
    const processedData = filteredChuhuoData.map(item => {
      // 匹配 tablechuhuoData 中的 isselect 状态
      const matchedItem = secendchuhuoData.find(data => data.id === item.id);
      return {
        ...item,
        out_quantity:item.out_quantity, // 转换并保留两位小数
        isselect: matchedItem ? matchedItem.isselect : false, // 添加 isselect 字段
      };
    });
    processedData.sort((a, b) => {
      if (b.isselect !== a.isselect) {
        return b.isselect - a.isselect;
      }
      if (b.id !== a.id) {
        return b.id - a.id;
      }
      // 按 fac_key 升序排列
      

    });
    const formattedData = processedData.map(item => {
      item.out_quantity = formatNumberToThousands(item.out_quantity);
      return item;
    });
    const selectedTotalQuantity = formattedData
    .filter(item => item.isselect) // 筛选 isselect 为 true 的项
    .reduce((total, item) => {
      const quantity = parseFloat((item.out_quantity || "0").replace(/,/g, ""));
      return total + quantity;
    }, 0);
    console.log("选中项的 out_quantity 总值:", selectedTotalQuantity);
    this.saveFacOrder(formattedData);
    this.setData({
      tablechuhuoData:formattedData,
      selectedTotalQuantity:selectedTotalQuantity,
    });
    console.log('filteredChuhuoData:', this.data.tablechuhuoData);
  },
  onRowTap(e) {
    const rowId = e.currentTarget.dataset.id;
    let { tablechuhuoData } = this.data;
    console.log("tablechuhuoData",tablechuhuoData)
    // 更新 isselect 状态
    const updateisselect = tablechuhuoData.map(item => {
      if (item.id === rowId) {
        return {
          ...item,
          isselect: !item.isselect, // 切换选中状态
        };
      }
      return item;
    });

    // 重新排序，选中数据排到上方
    updateisselect.sort((a, b) => {
      if (b.isselect !== a.isselect) {
        return b.isselect - a.isselect;
      }
      if (b.id !== a.id) {
        return b.id - a.id;
      }
      // 优先按 isselect 排序
      
    });
    const selectedTotalQuantity = updateisselect
    .filter(item => item.isselect) // 筛选 isselect 为 true 的项
    .reduce((total, item) => {
      const quantity = parseFloat((item.out_quantity || "0").replace(/,/g, ""));
      return total + quantity;
    }, 0);
    const selectedTotalDiscount = updateisselect
    .filter(item => item.isselect) // 筛选 isselect 为 true 的项
    .reduce((total, item) => {
      const quantity = parseFloat((item.out_quantity || "0").replace(/,/g, "")); // 解析出数量
      const discount = parseFloat(item.discount || "0"); // 解析出折扣
      const itemDiscount = Math.floor(quantity * discount); // 向下取整
      return total + itemDiscount; // 累加
    }, 0);

    console.log("选中项的 out_quantity 总值:", selectedTotalQuantity);
    this.setData({
      tablechuhuoData:updateisselect,
      secendchuhuoData:updateisselect,
      selectedTotalQuantity:selectedTotalQuantity,
      selectedTotalDiscount:selectedTotalDiscount,
    });
    this.saveFacOrder(updateisselect);

    console.log("更新后的数据:", updateisselect);
  },
  saveFacOrder: function (updateisselect){
    const dataToSend = updateisselect.map(item => ({
      id: item.id,
      isselect: item.isselect
    }));    
    // 调试输出提取的数据
    console.log("提取后的数据:", dataToSend);
    wx.request({
      url: 'https://whitepanda.cn/saveFacOrder',  // 替换为你实际的 API 地址
      method: 'POST',
      data: {
        facOrderData: dataToSend  // 将提取的 id 和 isselect 数据传到服务器
      },
      success: (response) => {
        if (response.statusCode === 200 && response.data.success) {
          wx.showToast({
            title: '数据保存成功',
            icon: 'success',
          });
        } else {
          wx.showToast({
            title: '保存失败',
            icon: 'none',
          });
        }
      },
      fail: (error) => {
        wx.showToast({
          title: '请求失败',
          icon: 'none',
        });
        console.error('请求失败:', error);
      }
    });
  },
  cauDiscount(){
    const { tablechuhuoData } = this.data
    const selectedTotalDiscount = tablechuhuoData
    .filter(item => item.isselect) // 筛选 isselect 为 true 的项
    .reduce((total, item) => {
      const quantity = parseFloat((item.out_quantity || "0").replace(/,/g, "")); // 解析出数量
      const discount = parseFloat(item.discount || "0"); // 解析出折扣
      return total + quantity * discount; // 计算总和
    }, 0);
    this.setData({
      selectedTotalDiscount:selectedTotalDiscount,
    });
  },
  onDiscountTap(e) {
    const { id } = e.currentTarget.dataset;
    const selectedRow = this.data.tablechuhuoData.find(row => row.id === id);
    this.setData({
        isModalVisible: true,
        currentDiscount: selectedRow.discount,
        selectedRowId: id
    });
},

// 增加折扣
increaseDiscount: function () {
  // 确保 currentDiscount 是数字
  let currentDiscount = parseFloat(this.data.currentDiscount) || 0;
  currentDiscount += 0.0005;
  this.setData({
    currentDiscount: currentDiscount.toFixed(4) // 保留四位小数
  });
},

// 减少折扣
decreaseDiscount: function () {
  // 确保 currentDiscount 是数字
  let currentDiscount = parseFloat(this.data.currentDiscount) || 0;
  currentDiscount -= 0.0005;
  this.setData({
    currentDiscount: currentDiscount.toFixed(4) // 保留四位小数
  });
},

// 关闭虚拟框并更新数据
closeModal() {
    const { selectedRowId, currentDiscount, tablechuhuoData } = this.data;
    const updatedData = tablechuhuoData.map(row => {
        if (row.id === selectedRowId) {
            return { ...row, discount: currentDiscount };
        }
        return row;
    });
    console.log("修改折扣后的出货数据",updatedData)

    this.setData({
        tablechuhuoData: updatedData,
        isModalVisible: false,
        currentDiscount: 0,
        selectedRowId: null
    });
    this.cauDiscount();
 },
})