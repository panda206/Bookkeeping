// pages/userbill/userbill.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    jinhuoData: [],   // 存放获取的 jinhuo 数据
    chuhuoData: [],   // 存放获取的 chuhuo 数据
    formattedData:[],
    yueData: [],
    grouped: [] // 确保初始化为空数组
  },
  
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    function formatDate(dateValue) {
      // 先将传入的字符串转为 Date 对象
      const date = new Date(dateValue);
      // 获取月和日，确保两位数
      const month = (date.getMonth() + 1).toString().padStart(2, '0'); // getMonth() 返回 0-11，所以要加 1
      const day = date.getDate().toString().padStart(2, '0'); // getDate() 返回 1-31
      // 拼接成 "MM-DD" 格式
      return `${month}-${day}`;
    }
    function formatNumberToThousands(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }
    // 获取传递过来的数据
    const jinhuoData = JSON.parse(options.jinhuoData || '[]');
    const chuhuoData = JSON.parse(options.chuhuoData || '[]');
    const yueData = JSON.parse(options.yueData || '[]');
    const rowName = JSON.parse(options.rowName || '[]');
    const rowId = JSON.parse(options.rowId || '[]');
    let dateValue = JSON.parse(options.dateValue || '[]');
    
    const formattedDate = formatDate(dateValue);
    this.fetchCardData(dateValue, rowId, jinhuoData); // 调用 fetchCardData 函数并传递 dateValue
    
    console.log("接收到的jinhuoData",jinhuoData)
    console.log("接收到的dateValue",rowId)
    console.log("接收到的rowName",rowName)
    const processedData = chuhuoData.map(item => ({
      ...item,
      out_quantity: (item.out_quantity / 10000) // 除以 10000 并保留两位小数
    }));
    const formattedData = processedData.map(item => {
      item.out_quantity = formatNumberToThousands(item.out_quantity);
      return item;
    });
    
    const { grouped, totalValue } = this.processJinhuoData(jinhuoData);
    // 统计出货cny总和
    const totalCny = formattedData.reduce((sum, item) => {
      return sum + (item.cny || 0);
    }, 0);
    // 提取 balance 值
    const balance = yueData.length > 0 ? yueData[0].balance : 0;
    const today_balance = totalValue + balance - totalCny


    // 设置数据
    this.setData({

      jinhuoData: grouped,
      totalValue:totalValue,
      chuhuoData: formattedData,
      totalCny: totalCny,
      yesterday_balance: balance,
      today_balance: today_balance,
      rowName: rowName,
      formattedDate:formattedDate,
    });

    console.log('user_billjinhuoData:', jinhuoData);
    console.log('更新后的chuhuoData:', this.data.chuhuoData);
    console.log('yueData:', yueData);
    console.log('totalCny:', totalCny);
  },
  processJinhuoData: function (data) {
    const valueCounts = {}; // 用于存储每个值的出现次数
    data.forEach(item => {
        valueCounts[item.value] = (valueCounts[item.value] || 0) + 1;
    });
    data = data.map(item => {
      let color = '#000000'; // 默认字体颜色为黑色
      console.log("valueCounts",valueCounts[item.value])
      if (valueCounts[item.value] > 1) {
          color = '#1AA122'; // 重复值的字体颜色为绿色
      }
      if (item.value < 0) {
          color = '#FC3008'; // 负数的字体颜色为红色
      }
      //console.log(`值: ${item.value}, 出现次数: ${valueCounts[item.value]}, 设置颜色: ${color}`); // 输出调试信息
      return { ...item, color }; // 为每个数据项增加 color 属性
    });
    console.log("data",data)
    const grouped = [];
    const totalValue = data.reduce((sum, item) => sum + item.value, 0);  // 计算总和
    // 按 5 个分组
    for (let i = 0; i < data.length; i += 5) {
      const group = data.slice(i, i + 5).map(item => ({
        id: item.id,       // 绑定 id
        value: item.value,  // 对应的 value
        color: item.color, // 保留颜色属性
      }));
  
      // 如果不满 5 个，补充空白值
      while (group.length < 5) {
        group.push({ id: '', value: '' , color: '#000000'}); // 空字符串表示空白值
      }
  
      grouped.push(group);
    }
    console.log("grouped",grouped)
  
    return { grouped, totalValue };
  },
  onLongPress: function(e) {
    var that = this;
    const id = e.currentTarget.dataset.id; // 获取长按行的 id
    console.log('长按的行 ID:', id);
    wx.showModal({
      title: '提示',
      content: '您确定要删除这条数据吗？',
      success: function(res) {
        if (res.confirm) {
          //that.deleteData(itemToDelete, index); // 如果用户确认，调用删除数据的函数
          // 调用删除函数，传递 ID
          that.deletejinhuoData(id);
          console.log('删除成功！');
        }else if (res.cancel) {
          
        }
      }
    });
    console.log('长按的行 ID:', id);

  },
  // 删除数据库的条数据
  deletejinhuoData: function (id) {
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
          that.updateGroupedData(id);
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
  updateGroupedData: function (id) {
    const that = this;
    console.log("id",id)
    // 更新 grouped 数组，删除指定 id 的项
    that.setData({
      temporaryData: that.data.jinhuoData.map(jinhuoData => {
        return jinhuoData.filter(item => item.id !== id); // 删除匹配 id 的项
      })
    });
    console.log("temporaryData",this.data.temporaryData)
    let allItems = [];
    that.data.temporaryData.forEach(group => {
      allItems = allItems.concat(group); // 合并每组数据
    });
    // 设置合并后的数据
    console.log("data", allItems);
    const { grouped } = this.processJinhuoData(allItems);
    this.setData({
      jinhuoData: grouped
    });
  },

  onLongPresschuhuo: function(e) {
    var that = this;
    const id = e.currentTarget.dataset.id; // 获取长按行的 id 
    console.log('要删除的ID:', id);
    wx.showModal({
      title: '提示',
      content: '您确定要删除这条数据吗？',
      success: function(res) {
        if (res.confirm) {
          //that.deleteData(itemToDelete, index); // 如果用户确认，调用删除数据的函数
          // 调用删除函数，传递 ID
          that.deletechuhuoData(id);
          console.log('删除成功！');
        }else if (res.cancel) {
          
        }
      }
    });
    console.log('长按的行 ID:', id);

  },
  // 删除数据库的条数据
  deletechuhuoData: function (id) {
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
          that.updatechuhuoData(id);
  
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
  updatechuhuoData: function (id) {
    const that = this;
    console.log("id",id)
    if (Array.isArray(that.data.chuhuoData)) {
      // 使用 filter 直接删除匹配的 id
      const updatedChuhuoData = that.data.chuhuoData.filter(item => item.unique_id !== id);
      // 更新数据
      that.setData({
          chuhuoData: updatedChuhuoData
      });
      console.log("chuhuoData (after update):", updatedChuhuoData);
    } else {
        console.error('chuhuoData 不是一个数组', that.data.chuhuoData);
    }
  },
  ShowchuhuoTable(){
    if(this.data.isshowchuhuoData){
      this.setData({
        isshowchuhuoData: false,
      });
    }else{
      this.setData({
        isshowchuhuoData: true,
      });
    }
  },
  fetchCardData: function(dateValue, rowId, jinhuoData) {
    
    console.log("jinhuoData", jinhuoData);
    console.log("dateValue", dateValue);
    console.log("rowId", rowId);
  
    return new Promise((resolve, reject) => {
      wx.request({
        url: 'https://whitepanda.cn/getCardData', // 替换为实际后端接口地址
        method: 'POST',
        data: { dateValue }, // 传递日期参数
        success: (res) => {
          if (res.statusCode === 200 && res.data.success) {
            // 对获取到的数据进行倒序
            const reversedData = res.data.data.reverse();
            console.log(reversedData)
            const matchingItems = reversedData.filter(item => item.user_key === rowId);
            console.log("matchingItems:", matchingItems);
            // 计算 jine 的总和
            const totalJine = matchingItems.reduce((sum, item) => sum + (item.jine || 0), 0);
            console.log("总和 jine:", totalJine);
            matchingItems.forEach(item => {
              if (item.isCancel === 1) {
                  const cardId = item.num;  // 假设 num 对应 jinhuoData 中的 card_id
                  // 找到 jinhuoData 中所有与 cardId 匹配的项
                  const matchingJinhuoItems = jinhuoData.filter(jinhuoItem => jinhuoItem.card_id === cardId);  
                  // 计算 matchingJinhuoItems 的 value 总和
                  const totalValue = matchingJinhuoItems.reduce((sum, jinhuoItem) => sum + (jinhuoItem.value || 0), 0);
                  // 计算 cha
                  const cha = (item.jine || 0) - totalValue;
                  // 将 cha 添加到该项数据中
                  item.cha = cha;
                  console.log(`更新 item ${item.id} 的 cha 为:`, cha);
              }
            });
            // 计算 isCancel 为 1 的所有项的 cha 总和
            const totalCha = matchingItems
              .filter(item => item.isCancel === 1)
              .reduce((sum, item) => sum + (item.cha || 0), 0);

            console.log("所有 isCancel 为 1 的 cha 总和:", totalCha);
            const totalarrange = totalJine - totalCha
            // 将返回的数据存储到页面的 cardData 中
            this.setData({
              cardData: reversedData,
              totalJine: totalJine,
              totalCha: totalCha,  // 将总和存储到 totalCha
              totalarrange: totalarrange
            });
            console.log(this.data.cardData)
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
  
  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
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

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})