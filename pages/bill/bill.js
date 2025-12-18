// pages/bill/bill.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    dateValue: '', // 当前日期
    chuhuoData: [], // 获取的出货数据
    cnySums: {}, // 按 user_key 统计的 cny 总和
    buttons: [],
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 初始化时获取当前日期
    this.updateDate();
    
    // 每四个小时更新一次日期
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

    // 更新数据
    this.setData({
      dateValue: formattedDate,
      selectedTotalOutQuantity: 0
    });
    this.fetchChuhuoData();
  },
  onDateChange: function (e) {
    // 获取用户选择的日期
    const selectedDate = e.detail.value;
    console.log('用户选择的日期:', selectedDate);
    this.setData({
      dateValue: selectedDate,
      selectedTotalOutQuantity: 0
    });
    this.fetchChuhuoData();
  },
  onShow() {
    this.fetchChuhuoData();
    this.fetchOverData();

  },
  fetchOverData: function (){
    wx.request({
      url: 'https://whitepanda.cn/getAllOverData', // 替换为实际的 API URL
      method: 'GET',
      success: (res) => {
        console.log('获取数据响应:', res);
        if (res.statusCode === 200 && res.data.message === '获取数据成功') {
          // 处理返回的数据
          const allData = res.data.data; // 这里是所有的数据
          // 计算所有数据中 value 字段的绝对值总和
          const totalOverValue = allData.reduce((sum, item) => {
            return sum + Math.abs(Number(item.value)); // 计算 value 的绝对值并累加
          }, 0);
          console.log('获取到的所有数据:', allData);
          // 将获取的数据保存到页面数据中，显示在列表或其他视图中
          this.setData({
            overDataList: allData, // 假设你用 overDataList 存储所有数据
            totalOverValue: totalOverValue,
          });
        } else {
          wx.showToast({
            title: '获取数据失败，请重试',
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
  // 点击行，跳转到新的页面并传递数据
  Jumpoverdata: function() {
    const { overDataList } = this.data
    overDataList.forEach(item => {
      if (item.notes) {
        item.notes = item.notes.replace(/[\n\r]/g, ''); // 清理换行符和回车符
      }
    });
    console.log("清理后的数据:", overDataList);
    wx.showLoading({
      title: '加载中...', // 显示加载中的提示
    });
    
    // 跳转到新的页面，并将 overDataList 数据传递过去
    wx.navigateTo({
      url: '/pages/overdata/overdata?overDataList=' + JSON.stringify(overDataList),
      success: () => {
        wx.hideLoading(); // 跳转成功后隐藏加载提示
      },
      fail: (err) => {
        console.error('跳转失败:', err);
        wx.hideLoading(); // 跳转失败后隐藏加载提示
      }
    });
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
                this.setData({
                    chuhuoData: chuhuoRes.data
                });

                // 获取进货数据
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

                            // 获取 yue 表前一天的数据
                            wx.request({
                                url: 'https://whitepanda.cn/getYueByDate', // 替换为你的后端接口地址
                                method: 'POST',
                                data: { date_Value: this.getPreviousDate(dateValue) },
                                //data: { date_Value: "2024-12-12" },
                                header: {
                                    'Content-Type': 'application/json'
                                },
                                
                                success: (yueRes) => {
                                    if (yueRes.statusCode === 200) {
                                        console.log('获取余额数据成功:', yueRes.data);
                                        this.setData({
                                            yueData: yueRes.data
                                        });

                                        // 调用处理函数，传递出货、进货、按钮数据和余额数据
                                        const cnySums = this.calculateCnySums(
                                            chuhuoRes.data, 
                                            jinhuoRes.data, 
                                            buttons, 
                                            yueRes.data
                                        );
                                        const chuhuoSums = this.calculateChuhuoSums(chuhuoRes.data);

                                        this.setData({
                                            cnySums: cnySums,
                                            chuhuoSums,
                                        });
                                        console.log('统计结果:', cnySums);
                                        console.log('出货统计结果:', chuhuoSums);

                                    } else {
                                        console.error('获取余额数据失败:', yueRes.data);
                                        wx.showToast({
                                            title: '获取余额数据失败',
                                            icon: 'none',
                                            duration: 1000
                                        });
                                    }
                                },
                                fail: (yueErr) => {
                                    console.error('获取余额数据请求失败:', yueErr);
                                    
                                    wx.showToast({
                                        title: '获取余额数据失败',
                                        icon: 'none',
                                        duration: 1000
                                    });
                                }
                            });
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
  // 计算前一天的日期
  getPreviousDate: function (currentDate) {
    const date = new Date(currentDate);
    date.setDate(date.getDate() - 1);
    return date.toISOString().split('T')[0];
  },
  calculateCnySums: function (chuhuoData, jinhuoData, buttons, yueData) {
    const sums = {}; // 用于存储 btn1 到 btn10 的总和和对应名称
    console.log("btn", buttons);
    // 初始化 sums 对象，设置初始值和名称
    for (let i = 1; i <= 10; i++) {
        const btnKey = `btn${i}`;
        const button = buttons.find(b => b.key === btnKey);
        sums[btnKey] = {
            total_out: 0,    // 出货的总和
            total_in: 0,     // 进货的总和
            yesterday_balance: 0,      // 来自 yue 的余额
            name: button ? button.name : `未定义(${btnKey})` // 如果没找到对应名称，则显示未定义
        };
    }
    // 遍历出货数据，统计 cny 总和
    chuhuoData.forEach(item => {
        const { user_key, cny } = item;
        if (sums.hasOwnProperty(user_key)) {
            sums[user_key].total_out += parseFloat(cny) || 0; // 确保 cny 是数字
        }
    });
    // 遍历进货数据，统计进货的 cny 总和
    jinhuoData.forEach(item => {
        const { user_key, value } = item;
        if (sums.hasOwnProperty(user_key)) {
            sums[user_key].total_in += parseFloat(value) || 0; // 进货的 cny 总和
        }
    });
    // 遍历 yueData，整合余额数据到 sums
    yueData.forEach(item => {
        const { btn, balance } = item;
        if (sums.hasOwnProperty(btn)) {
            sums[btn].yesterday_balance = parseFloat(balance) || 0; // 确保 balance 是数字
        }
    });
    // 计算 balance 并添加到 sums 中
    for (let key in sums) {
      const item = sums[key];
      item.balance = item.total_in + item.yesterday_balance - item.total_out; // 计算 balance
    }
    // 存储数据到服务器
    this.saveYueDataToServer(sums);
    const filteredSums = Object.entries(sums)
    .filter(([, value]) => !(value.total_out === 0 && value.total_in === 0 && value.yesterday_balance === 0)) // 过滤条件
    .sort(([, a], [, b]) => a.balance - b.balance) // 按 balance 排序
    .map(([key, value]) => ({ id: key, ...value })); // 转换为带 id 的数组
    // 计算总和
    const totalStats = filteredSums.reduce((totals, item) => {
      totals.total_out += item.total_out;
      totals.total_in += item.total_in;
      totals.yesterday_balance += item.yesterday_balance;
      totals.balance += item.balance;
      return totals;
  }, { total_out: 0, total_in: 0, yesterday_balance: 0, balance: 0 });
    const app = getApp(); // 获取全局 App 实例
    app.globalData.totalStats = totalStats;
    this.setData({
       tableSums: filteredSums, // 设置到小程序的 data 中
       totalStats,
    });
    console.log("tableSums",this.data.tableSums)
    console.log("totalStats",this.data.totalStats)
    return sums;
  },
  calculateChuhuoSums(chuhuoData) {
    // 初始化结果对象
    const typeSums = {};

    // 遍历数据
    chuhuoData.forEach(item => {
        const { fac_key, fac_name, cny, out_quantity, id } = item;

        // 如果 type_key 尚未记录，则初始化
        if (!typeSums[fac_key]) {
            typeSums[fac_key] = {
                total_cny: 0,
                total_out_quantity: 0,
                max_id: id,
                fac_name: fac_name, // 初始化 type_name
            };
        }

        // 累加 cny 和 out_quantity
        typeSums[fac_key].total_cny += cny;
        typeSums[fac_key].total_out_quantity += out_quantity;

        // 更新 type_name 为 id 最大的值
        if (id > typeSums[fac_key].max_id) {
            typeSums[fac_key].max_id = id;
            typeSums[fac_key].fac_name = fac_name;
        }
    });

    // 将结果返回为一个数组以便排序或其他操作
    return Object.entries(typeSums).map(([fac_key, sums]) => ({
      fac_key,
        total_cny: sums.total_cny,
        total_out_quantity: sums.total_out_quantity.toLocaleString(), // 格式化为千分位
        fac_name: sums.fac_name, // 返回最终的 type_name
    }));
  },


  saveYueDataToServer: function (sums) {
    const { dateValue } = this.data; // 当前页面的日期值
    const yueData = [];
  
    // 准备需要发送的数据
    for (let key in sums) {
      const item = sums[key];
      yueData.push({
        btn: key,            // 按钮值，例如 btn1, btn2
        balance: item.balance, // 计算的余额
        dateValue: dateValue  // 当前日期值
      });
    }
    //console.log("yue",yueData)
  
    // 发送数据到服务器
    wx.request({
      url: 'https://whitepanda.cn/saveYue', // 替换为你的服务器接口地址
      method: 'POST',
      data: { yueData }, // 将数据打包成数组发送
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        if (res.statusCode === 200) {
          console.log('余额数据保存成功:', res.data);
          wx.showToast({
            title: '加载成功',
            icon: 'none',
            duration: 1000
          });
        } else {
          console.error('余额数据保存失败:', res.data);
          wx.showToast({
            title: '保存失败',
            icon: 'none',
            duration: 1000
          });
        }
      },
      fail: (err) => {
        console.error('请求失败:', err);
        wx.showToast({
          title: '请求失败',
          icon: 'none',
          duration: 1000
        });
      }
    });
  },
  // 点击行事件处理函数
  handleRowClick: function (e) {
    const rowId = e.currentTarget.dataset.id;  // 获取当前行的id
    const rowName = e.currentTarget.dataset.name;  // 获取当前行的id
    const dateValue = this.data.dateValue;     // 获取页面上的日期值

    console.log('Clicked row id:', rowId);
    console.log('Page dateValue:', dateValue);
    console.log('Page rowName:', rowName);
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
          url: `/pages/userbill/userbill?jinhuoData=${JSON.stringify(jinhuoData)}&chuhuoData=${JSON.stringify(chuhuoData)}&yueData=${JSON.stringify(yueData)}
          &rowName=${JSON.stringify(rowName)}&rowId=${JSON.stringify(rowId)}&dateValue=${JSON.stringify(dateValue)}`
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
Jumpcalculation: function (e) {
  const rowId = e.currentTarget.dataset.id;  // 获取当前行的id
  const rowName = e.currentTarget.dataset.name;  // 获取当前行的id
  const dateValue = this.data.dateValue;     // 获取页面上的日期值
  const { chuhuoData } = this.data
  
  console.log('Clicked row id:', rowId);
  console.log('Page dateValue:', dateValue);
  console.log('Page rowName:', rowName);
  console.log("chuhuoData", chuhuoData)
  // 显示加载中提示框
  //wx.showLoading({
  //  title: '加载中...',
  //  mask: true // 防止触摸事件
  //});
  wx.navigateTo({
    url: `/pages/calculation/calculation?chuhuoData=${JSON.stringify(chuhuoData)}&rowId=${JSON.stringify(rowId)}&rowName=${JSON.stringify(rowName)}&dateValue=${JSON.stringify(dateValue)}`
  });
  // 调用服务器接口获取数据
  //this.fetchDataFromServer(rowId, dateValue, rowName);
},
copyRowData() {
  const { totalStats } = this.data
  console.log("totalStats",totalStats)
  const dataToCopy = `昨日余额: ${totalStats.yesterday_balance}\n今日应付: ${totalStats.total_out}\n今日已付: ${totalStats.total_in}\n今日余额: ${totalStats.balance}`;

  wx.setClipboardData({
    data: dataToCopy,
    success: () => {
      wx.showToast({
        title: '数据已复制',
        icon: 'success',
        duration: 2000
      });
    },
    fail: (err) => {
      wx.showToast({
        title: '复制失败',
        icon: 'none',
        duration: 2000
      });
      console.error('复制失败:', err);
    }
  });
},
copyFacData() {
  const { chuhuoSums } = this.data
  console.log("chuhuoSums",chuhuoSums)
  const dataToCopy = chuhuoSums.map(item => {
    return `${item.fac_name} W：${item.total_out_quantity} Y：${item.total_cny}`;
  }).join('\n'); // 每组数据用换行分隔
  wx.setClipboardData({
    data: dataToCopy.trim(),
    success: () => {
      wx.showToast({
        title: '复制工厂总量',
        icon: 'success',
        duration: 2000
      });
    },
    fail: (err) => {
      wx.showToast({
        title: '复制失败',
        icon: 'none',
        duration: 2000
      });
      console.error('复制失败:', err);
    }
  });
},
onCheckboxChange(e) {
  console.log("点击勾选？")
  const selectedValues = e.detail.value; // 获取选中的 value 值
  const { chuhuoSums } = this.data;

  // 更新选中状态
  const updatedData = chuhuoSums.map((item) => ({
    ...item,
    isSelected: selectedValues.includes(item.fac_key),
  }));

  this.setData({
    chuhuoSums: updatedData,
  });
  this.calculateSelectedChuhuo();

  console.log("选中的值：", selectedValues);
  console.log("更新后的数据：", updatedData);
},
calculateSelectedChuhuo(){
  const { chuhuoSums } = this.data;

  // 千分位字符串转为数值
  function parseThousandStringToNumber(thousandStr) {
    return parseInt(thousandStr.replace(/,/g, ''), 10) || 0;
  }

  // 筛选 isSelected 为 true 的数据并计算总和
  const totalOutQuantity = chuhuoSums
    .filter((item) => item.isSelected) // 筛选选中项
    .reduce((sum, item) => sum + parseThousandStringToNumber(item.total_out_quantity), 0); // 累加 total_out_quantity

  // 格式化为千分位字符串
  function formatNumberToThousands(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  // 更新总和到页面
  this.setData({
    selectedTotalOutQuantity: formatNumberToThousands(totalOutQuantity),
  });

  console.log("选中项的 total_out_quantity 总和:", formatNumberToThousands(totalOutQuantity));
},
copySelectedData() {
  const { chuhuoSums, selectedTotalOutQuantity } = this.data;

  // 千分位字符串转为数值
  function parseThousandStringToNumber(thousandStr) {
    return parseInt(thousandStr.replace(/,/g, ''), 10) || 0;
  }
  function formatTotalToTwo(num) {
    return (num / 100000000).toFixed(2);
  }
  // 格式化数值为两位小数，并根据正负添加符号
  function formatToTwoDecimalWithSign(num) {
    const formatted = (num / 100000000).toFixed(2); // 转换为亿，保留两位小数
    return num > 0 ? `+${formatted}` : formatted; // 正数前加 +
  }

  // 筛选出 isSelected 为 true 的数据
  const selectedData = chuhuoSums.filter((item) => item.isSelected);

  // 拼接数据
  let  copiedText = selectedData
    .map((item) => {
      const totalOutQuantity = parseThousandStringToNumber(item.total_out_quantity);
      return `${formatToTwoDecimalWithSign(totalOutQuantity)}`;
    })
    .join(''); // 使用空字符串拼接，没有逗号
  if (copiedText.startsWith('+')) {
    copiedText = copiedText.substring(1); // 从第一个字符开始切割，去掉开头的 "+"
  }
  // 附加总量信息
  const totalFormatted = formatTotalToTwo(parseThousandStringToNumber(selectedTotalOutQuantity));
  const finalCopiedText = `‼️${copiedText}=${totalFormatted}`;

  // 复制到剪贴板
  wx.setClipboardData({
    data: finalCopiedText,
    success: () => {
      wx.showToast({
        title: '复制选中数量',
        icon: 'success',
        duration: 2000,
      });
    },
    fail: (err) => {
      wx.showToast({
        title: '复制失败',
        icon: 'none',
        duration: 2000,
      });
      console.error("复制失败：", err);
    },
  });

  console.log("复制的内容：", finalCopiedText);
},






  
  
})