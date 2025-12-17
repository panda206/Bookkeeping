// pages/compute/compute.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    dateValue: '',
    facbuttons: [], // 按钮数据
    selectedKeys: [], // 已选中的 fac_key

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
  },
  onDateChange: function (e) {
    // 获取用户选择的日期
    const selectedDate = e.detail.value;
    console.log('用户选择的日期:', selectedDate);
    this.setData({
      dateValue: selectedDate
    });
    this.getStorageSyncTable();
  },
 
  onLoad(options) {
    this.updateDate();
  },
  onShow() {
    this.fetchChuhuoData();

  },
  fetchChuhuoData: function () {
    const { dateValue } = this.data;
    const app = getApp();
    const buttons = app.globalData.buttons;
    
    // 设置按钮数据到页面
    this.setData({
        buttons: buttons
    });
    console.log("buttons", this.data.buttons);

    // 获取出货数据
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
                const result = this.processChuhuoData(chuhuoRes.data);
                this.setData({
                    chuhuoData: chuhuoRes.data,
                });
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
  processChuhuoData(chuhuoData){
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
    return {
      totalfac_keys: fac_keys.length,  // 统计总类数
      userNamesByKey: summary,         // 每类的最大 id 的 user_name
    };
  },
  handleUserButtonTap(e) {
    const fac_key = e.currentTarget.dataset.key; // 获取绑定的 userKey
    console.log("fac_key",fac_key)
    const { selectedKeys, facbuttons  } = this.data;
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

    // 更新选中状态
    this.setData({
      selectedKeys,
      facbuttons: updatedButtons,
    });

    console.log('当前选中的 fac_key:', selectedKeys);
    console.log('selectedKeys:', selectedKeys);
    console.log("fac_key 类型:", typeof fac_key);
    console.log("selectedKeys 类型:", typeof selectedKeys[0]);
  },

})