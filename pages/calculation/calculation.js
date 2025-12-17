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
    console.log("chuhuoData",chuhuoData)
    console.log("rowName",rowName)
    const addisslected = chuhuoData.map(item => ({
      ...item,
      isselect: item.isselect || false, // 如果已有 isselect，则保持原值；否则设为 false
    }));
    this.setData({
      chuhuoData:addisslected
    });
    this.processChuhuoData(this.data.chuhuoData);


  },
  onShow() {
    const app = getApp();
    const globalRows = app.globalData.rows;
    console.log("globalRows",globalRows)
    this.setData({
      globalRows:globalRows,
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
    this.filteredChuhuoData(selectedKeys)
    // 更新选中状态
    this.setData({
      selectedKeys,
      facbuttons: updatedButtons,
    });

    console.log('当前选中的 fac_key:', selectedKeys);
    console.log('selectedKeys:', selectedKeys);
    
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
    this.setData({
      tablechuhuoData:formattedData,
      selectedTotalQuantity:selectedTotalQuantity,
    });
    console.log('filteredChuhuoData:', this.data.tablechuhuoData);
  },
  onRowTap(e) {
    const rowId = e.currentTarget.dataset.id;
    let { tablechuhuoData } = this.data;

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

    console.log("更新后的数据:", updateisselect);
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