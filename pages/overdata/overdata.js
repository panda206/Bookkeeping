// pages/overdata/overdata.js
Page({


  data: {
    overDataList: [],
    showModal: false,  // 控制虚拟框是否显示
    name: '',
    card_id: '',
    value: '',
    dateValue: '',
    notes: '',
    buttons: '',
    formattedDate: '',  // 格式化后的日期，显示用
    ReviseUser: false,
    showcardIdModal: false,  // 控制弹出框显示
    showJineModal: false,  // 控制弹出框显示

  },

  onLoad: function (options) {
    this.fetchOverData();
    this.fetchButtonsData();
    this.updateDate();
    this.updateNowDate();
  },
  updateNowDate: function () {
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');
    // 设置当前日期
    const formattedDate = `${year}-${month}-${day}`;
    // 更新数据
    this.setData({
      nowdateValue: formattedDate
    });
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
          const formattedList = allData.map(item => {
            const formattedDate = this.formatDate(item.dateValue); // 格式化日期为 "MM-DD"
            const formattedValue = Math.abs(item.value); // 将 value 转为绝对值
            return { 
              ...item, 
              dateValue: formattedDate,
              value: formattedValue // 设置绝对值后的 value
            };
          });
          console.log("formattedList",formattedList)
          // 将获取的数据保存到页面数据中，显示在列表或其他视图中
          this.setData({
            overDataList: formattedList, // 假设你用 overDataList 存储所有数据
            totalOverValue: totalOverValue,
            dataList: allData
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
  onShow() {

  },
  updateDate: function () {
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');
    // 设置当前日期
    const formattedDate = `${month}-${day}`;
    const dateValue = `${year}-${month}-${day}`;
    // 更新数据
    this.setData({
      formattedDate:formattedDate,
      dateValue: dateValue,
    });
    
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
  formatDate: function (date) {
    const dateObj = new Date(date); // 将日期字符串转换为 Date 对象
    const month = dateObj.getMonth() + 1; // 获取月份（0-11，需要加 1）
    const day = dateObj.getDate(); // 获取日（1-31）
    return `${month < 10 ? '0' + month : month}-${day < 10 ? '0' + day : day}`; // 格式化为 MM-DD
  },
  onLongPress: function(e) {
    var that = this;
    const id = e.currentTarget.dataset.id; // 获取长按行的 id
    console.log("id",id)
    const updatedoverDataList = that.data.overDataList.map(item => 
      item.id === id ? { ...item, isSelected: true } : item
    );
    this.setData({
      overDataList: updatedoverDataList
    });
    wx.showModal({
      title: '提示',
      content: '您确定要删除这条数据吗？',
      success: function(res) {
        if (res.confirm) {
          //that.deleteData(itemToDelete, index); // 如果用户确认，调用删除数据的函数
          // 调用删除函数，传递 ID
          that.deleteOverData(id);
          console.log('删除成功！');
        }else if (res.cancel) {
          // 用户点击了取消，重置所有行的 isSelected 状态
          var updatedoverDataList = that.data.overDataList.map(item => ({
            ...item,
            isSelected: false
          }));
          console.log("用户取消")
          that.setData({
            overDataList: updatedoverDataList
          });
        }
      }
    });
  },
  ReviseUser: function(e) {
    const id = e.currentTarget.dataset.id; // 获取长按行的 id
    const userkey = e.currentTarget.dataset.userkey; // 获取长按行的 id
    console.log(id,userkey)
    this.setData({
      showUserButton_2: true,
      selectedKey: userkey,
      ReviseUser: true,
      selectId: id,
    });
  },
  deleteOverData: function(id){
    console.log("删除多付信息的数据",id)
    var that = this;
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
          console.log("多付信息删除成功！")
          // 可以在这里更新数据列表，或者刷新页面
          // 删除成功后，从 overDataList 中移除该项数据
          const updatedOverDataList = that.data.overDataList.filter(item => item.id !== id);
        
           // 更新页面数据，刷新表格
           that.setData({
             overDataList: updatedOverDataList,
           });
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
  onAddOverData: function() {
    this.setData({
      showModal: true,  // 显示弹出框
    });
  },

  // 关闭虚拟框
  onCancel: function() {
    this.setData({
      showModal: false,  // 隐藏弹出框
    });
  },

  onUserNameClick: function(e) {
    
    this.setData({
        showUserButton_2: true, // 显示虚拟框
    });
  },

  // 获取用户输入的 card_id
  onCardIdAdd: function(e) {
    this.setData({
      card_id: e.detail.value,
    });
    console.log(this.data.card_id)
  },

  // 获取用户输入的 value
  onValueInput: function(e) {
    this.setData({
      value: e.detail.value,
    });
  },

  // 获取用户输入的 notes
  onNotesInput: function(e) {
    this.setData({
      notes: e.detail.value,
    });
  },

  // 确认按钮点击事件，保存数据
  onConfirm: function() {
    const { selectedKey, user_name, card_id, value, dateValue, notes, overDataList } = this.data;
    const formattedDate = dateValue.substring(5); // 提取 "MM-DD" 部分
    const dataTotable = {
      card_id: card_id,
      dateValue: formattedDate,
      id: Date.now(),
      name: user_name,
      user_key: selectedKey,
      value: value,
      totalJine: 0, // 数字类型数据
      notes: notes // 文本类型数据
    };
    const dataToSave = {
      card_id: card_id,
      dateValue: dateValue,
      id: Date.now(),
      name: user_name,
      user_key: selectedKey,
      value: value,
      totalJine: 0, // 数字类型数据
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
            const updatedOverDataList = [...overDataList, dataTotable];

            // 更新页面数据
            this.setData({
              overDataList: updatedOverDataList,
              showModal: false,
              notes: "", // 清空备注
              selectedKey:"",
              user_name:"",
              card_id:"",
              value:"",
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
  onCancelTap_2(){
    console.log("点击取消")
    this.setData({
      showUserButton_2: false,
      selectedKey: "",
      user_name: "",
    });
  },
  onConfirmTap_2(){
    const{ selectId, selectedKey, user_name, ReviseUser} = this.data
    console.log("当前选中的按钮及名称为",selectedKey, user_name)
    if (!selectedKey || !user_name) {
      wx.showToast({
        title: '未选择按钮!',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    this.setData({
      showUserButton_2: false,
    });
    if ( ReviseUser ) {
        console.log("selectId:", selectId, selectedKey, user_name)
        console.log("可以修改用户名称！")
        wx.request({
          url: 'https://whitepanda.cn/updateOverData',  // 替换为你的API地址
          method: 'POST',
          data: {
              id: selectId,        // 要修改的记录的 id
              user_key: selectedKey,  // 新的 user_key
              name: user_name      // 新的用户名称
          },
          success: (res) => {
              if (res.statusCode === 200 && res.data.message === '更新成功') {
                  wx.showToast({
                      title: '客户修改成功',
                      icon: 'success',
                  });
                  // 更新本地的数据 overDataList
                  const updatedDataList = this.data.overDataList.map(item => {
                    if (item.id === selectId) {
                        // 如果 item.id 匹配，更新相应字段
                        return {
                            ...item,
                            user_key: selectedKey,
                            name: user_name
                        };
                    }
                    return item; // 不匹配的项不做修改
                });

                // 更新页面上的数据
                this.setData({
                  overDataList: updatedDataList
                });
              } else {
                  wx.showToast({
                      title: '更新失败，请重试',
                      icon: 'none',
                  });
              }
          },
          fail: (error) => {
              console.error('请求失败:', error);
              wx.showToast({
                  title: '请求失败，请检查网络连接',
                  icon: 'none',
              });
          }
      });

    }
  },
  // 处理日期选择的变化
  onDateValueChange: function(e) {
    const selectedDate = e.detail.value;  // 获取完整的日期，如 "2025-01-19"
    // 格式化为 MM-DD
    const formattedDate = selectedDate.substring(5); // 提取 "MM-DD" 部分
    this.setData({
      dateValue: selectedDate,    // 存储完整日期
      formattedDate: formattedDate  // 显示为 MM-DD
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
    console.log(key)
    console.log(selectedButton)
    console.log(selectedName)

  },
  oncardClick: function(e) {
    const itemId = e.currentTarget.dataset.id;
    const itemcardId = e.currentTarget.dataset.cardid;
  
    // 设置当前选中的卡号和ID
    this.setData({
      showcardIdModal: true,  // 显示弹出框
      selectedId: itemId,  // 保存当前选择的 ID
      cardIdInput: itemcardId,
    });
  },

  // 输入框输入时更新 cardIdInput
  onCardIdInput: function(event) {
    this.setData({
      cardIdInput: event.detail.value
    });
  },

  // 点击确认按钮后，更新卡号并关闭弹出框
  onConfirmCardId: function() {
    const { selectedId, cardIdInput, overDataList } = this.data;
    console.log("selectedId,cardIdInput",selectedId, cardIdInput)
    wx.request({
      url: 'https://whitepanda.cn/updateOverDataCardId',  // 替换为你的API地址
      method: 'POST',
      data: {
          id: selectedId,        // 要修改的记录的 id
          card_id: cardIdInput,  // 新的 user_key
          
      },
      success: (res) => {
          if (res.statusCode === 200 && res.data.message === '更新成功') {
              wx.showToast({
                  title: '编号修改成功',
                  icon: 'success',
              });
              // 更新本地的数据 overDataList
              const updatedDataList = overDataList.map(item => {
                if (item.id === selectedId) {
                    // 如果 item.id 匹配，更新相应字段
                    return {
                        ...item,
                        card_id: cardIdInput,
                        
                    };
                }
                return item; // 不匹配的项不做修改
            });

            // 更新页面上的数据
            this.setData({
              overDataList: updatedDataList
            });
          } else {
              wx.showToast({
                  title: '更新失败，请重试',
                  icon: 'none',
              });
          }
      },
      fail: (error) => {
          console.error('请求失败:', error);
          wx.showToast({
              title: '请求失败，请检查网络连接',
              icon: 'none',
          });
      }
  });

    // 更新页面数据并关闭弹出框
    this.setData({
      showcardIdModal: false,  // 关闭虚拟框
      cardIdInput: '',            // 清空输入框
      selectedId: ''
    });

    
  },

  // 点击取消按钮，关闭虚拟框
  onCancelModal: function() {
    console.log("点击取消按钮")
    this.setData({
      showcardIdModal: false,  // 关闭虚拟框
      cardIdInput: ''            // 清空输入框
    });
  },
  ReviseJine: function(e) {
    const itemId = e.currentTarget.dataset.id;
    const itemJine = e.currentTarget.dataset.overvalue;
    console.log("itemId.itemJine:",itemId,itemJine)
    // 设置当前选中的卡号和ID
    this.setData({
      showJineModal: true,  // 显示弹出框
      selectedId: itemId,  // 保存当前选择的 ID
      JineInput: itemJine,
    });
  },
  // 点击取消按钮，关闭虚拟框
  onCancelJineModal: function() {
    console.log("点击取消按钮")
    this.setData({
      showJineModal: false,  // 关闭虚拟框
      JineInput: ''            // 清空输入框
    });
  },
  // 输入框输入时更新 cardIdInput
  onJineInput: function(event) {
    this.setData({
      JineInput: event.detail.value
    });
  }, 
  onConfirmJine: function() {
    const { selectedId, JineInput, overDataList } = this.data;
    console.log("selectedId,JineInput",selectedId, JineInput)
    wx.request({
      url: 'https://whitepanda.cn/updateOverDataJine',  // 替换为你的API地址
      method: 'POST',
      data: {
          id: selectedId,        // 要修改的记录的 id
          value: JineInput,  // 新的 user_key
          
      },
      success: (res) => {
          if (res.statusCode === 200 && res.data.message === '更新成功') {
              wx.showToast({
                  title: '多付修改成功',
                  icon: 'success',
              });
              // 更新本地的数据 overDataList
              const updatedDataList = overDataList.map(item => {
                if (item.id === selectedId) {
                    // 如果 item.id 匹配，更新相应字段
                    return {
                        ...item,
                        value: JineInput,
                        
                    };
                }
                return item; // 不匹配的项不做修改
            });

            // 更新页面上的数据
            this.setData({
              overDataList: updatedDataList
            });
          } else {
              wx.showToast({
                  title: '更新失败，请重试',
                  icon: 'none',
              });
          }
      },
      fail: (error) => {
          console.error('请求失败:', error);
          wx.showToast({
              title: '请求失败，请检查网络连接',
              icon: 'none',
          });
      }
  });

    // 更新页面数据并关闭弹出框
    this.setData({
      showJineModal: false,  // 关闭虚拟框
      JineInput: '',            // 清空输入框
      selectedId: ''
    });  
  },
  // 点击日期字段，触发 ReviseDate
  ReviseDate: function (e) {
    const itemId = e.currentTarget.dataset.id; // 获取当前item的ID
    const selectedItem = this.data.dataList.find(item => item.id === itemId); // 根据ID找到对应的item
    console.log("selectedItem.dateValue",selectedItem.dateValue)
    function formatDateToCustomFormat(dateString) {
      const date = new Date(dateString);
    
      const year = date.getFullYear().toString().slice(-2);  // 获取年份的最后两位
      const month = (date.getMonth() + 1).toString().padStart(2, '0');  // 获取月份并补零
      const day = date.getDate().toString().padStart(2, '0');  // 获取日期并补零
    
      return `${year}-${month}-${day}`;
    }
    const formattedDate = formatDateToCustomFormat(selectedItem.dateValue);
    console.log(itemId,formattedDate)
    // 设置日期选择器的初始值和显示状态
    this.setData({
      selectedDate: formattedDate, // 设置选择器的默认值为当前日期
      selectedId: itemId, // 保存当前修改项的ID
      showDatePicker: true, // 显示日期选择器
      showDateModal: true,
    });

    
  },
  // 选择日期后更新日期值
  onDateChange: function (e) {
    const selectedDate = e.detail.value; // 获取选择的日期
    function convertToISO(dateString) {
      const date = new Date(dateString); // 将日期字符串转换为 Date 对象
      return date.toISOString(); // 返回 ISO 8601 格式的日期
    }
    
    const stringDate = convertToISO(selectedDate);
    console.log("selectedDate",selectedDate)
    function formatDateToCustomFormat(dateString) {
      const date = new Date(dateString);
    
      const year = date.getFullYear().toString().slice(-2);  // 获取年份的最后两位
      const month = (date.getMonth() + 1).toString().padStart(2, '0');  // 获取月份并补零
      const day = date.getDate().toString().padStart(2, '0');  // 获取日期并补零
    
      return `${year}-${month}-${day}`;
    }
    const formattedDate = formatDateToCustomFormat(selectedDate);
    // 更新页面数据
    this.setData({
      selectedDate: formattedDate, // 设置选择器显示的日期
      saveDate: selectedDate,
      stringDate: stringDate,
      
    });
  },
   // 点击取消按钮，关闭虚拟框
   onCancelDateModal: function() {
    console.log("点击取消按钮")
    this.setData({
      showDateModal: false,  // 关闭虚拟框
      selectedDate: ''            // 清空输入框
    });
  },
  onConfirmDate: function() {
    const { selectedId, saveDate, overDataList, dataList, stringDate } = this.data;
    function formatDate(date) {
      const [year, month, day] = date.split('-');  // 拆分日期字符串
      return `${month}-${day}`;  // 返回 MM-DD 格式
    }
    const formattedDate = formatDate(saveDate);
    console.log(formattedDate);  // 输出 "01-19"
    
    console.log("selectedId,JineInput",selectedId, saveDate)
    wx.request({
      url: 'https://whitepanda.cn/updateOverdateDate',  // 替换为你的API地址
      method: 'POST',
      data: {
          id: selectedId,        // 要修改的记录的 id
          dateValue: saveDate,  // 新的 selectedDate
          
      },
      success: (res) => {
          if (res.statusCode === 200 && res.data.message === '更新成功') {
              wx.showToast({
                  title: '日期修改成功',
                  icon: 'success',
              });
              // 更新本地的数据 overDataList
              const updatedDataList = overDataList.map(item => {
                if (item.id === selectedId) {
                    // 如果 item.id 匹配，更新相应字段
                    return {
                        ...item,
                        dateValue: formattedDate,
                        
                    };
                }
                return item; // 不匹配的项不做修改
              });
              const updateddataList = dataList.map(item => {
                if (item.id === selectedId) {
                    // 如果 item.id 匹配，更新相应字段
                    return {
                        ...item,
                        dateValue: stringDate,
                        
                    };
                }
                return item; // 不匹配的项不做修改
              });
              

            // 更新页面上的数据
            this.setData({
              overDataList: updatedDataList,
              dataList: updateddataList
            });
          } else {
              wx.showToast({
                  title: '更新失败，请重试',
                  icon: 'none',
              });
          }
      },
      fail: (error) => {
          console.error('请求失败:', error);
          wx.showToast({
              title: '请求失败，请检查网络连接',
              icon: 'none',
          });
      }
  });

    // 更新页面数据并关闭弹出框
    this.setData({
      showDateModal: false,  // 关闭虚拟框
      selectedDate: '',            // 清空输入框
      saveDate:'',
      selectedId: ''
    });  
  },


  ReviseNotes: function(e) {
    const itemId = e.currentTarget.dataset.id;
    const itemNotes = e.currentTarget.dataset.notes;
    console.log("itemId.itemNotes:",itemId,itemNotes)
    // 设置当前选中的卡号和ID
    this.setData({
      showNotesModal: true,  // 显示弹出框
      selectedId: itemId,  // 保存当前选择的 ID
      NotesInput: itemNotes,
    });
  },
  // 点击取消按钮，关闭虚拟框
  onCancelNotesModal: function() {
    console.log("点击取消按钮")
    this.setData({
      showNotesModal: false,  // 关闭虚拟框
      NotesInput: ''            // 清空输入框
    });
  },
  // 输入框输入时更新 cardIdInput
  onNotesRevise: function(event) {
    
    this.setData({
      NotesInput: event.detail.value
    });
    console.log("NotesInput",this.data.NotesInput)
  }, 
  onConfirmNotes: function() {
    const { selectedId, NotesInput, overDataList } = this.data;
    console.log("selectedId,NotesInput",selectedId, NotesInput)
    wx.request({
      url: 'https://whitepanda.cn/updateOverDatanotes',  // 替换为你的API地址
      method: 'POST',
      data: {
          id: selectedId,        // 要修改的记录的 id
          notes: NotesInput,  // 新的 user_key
          
      },
      success: (res) => {
          if (res.statusCode === 200 && res.data.message === '更新成功') {
              wx.showToast({
                  title: '备注修改成功',
                  icon: 'success',
              });
              // 更新本地的数据 overDataList
              const updatedDataList = overDataList.map(item => {
                if (item.id === selectedId) {
                    // 如果 item.id 匹配，更新相应字段
                    return {
                        ...item,
                        notes: NotesInput,
                        
                    };
                }
                return item; // 不匹配的项不做修改
            });

            // 更新页面上的数据
            this.setData({
              overDataList: updatedDataList
            });
          } else {
              wx.showToast({
                  title: '更新失败，请重试',
                  icon: 'none',
              });
          }
      },
      fail: (error) => {
          console.error('请求失败:', error);
          wx.showToast({
              title: '请求失败，请检查网络连接',
              icon: 'none',
          });
      }
  });

    // 更新页面数据并关闭弹出框
    this.setData({
      showNotesModal: false,  // 关闭虚拟框
      NotesInput: '',            // 清空输入框
      selectedId: ''
    });  
  },
  SaveToJinhuo(){
    const { nowdateValue, overDataList } = this.data
    const uniqueId = Date.now(); // 生成唯一 ID
    const dataToSave = {
      id: uniqueId,        // 唯一 ID
      value: overDataList.value,           // 输入的值
      user_key: overDataList.user_key, // 按钮的 user_key
      name: overDataList.name,     // 按钮的名称
      dateValue: nowdateValue,
      card_id: card_id,
    };
    wx.request({
      url: 'https://whitepanda.cn/saveJinhuo', // 替换为你的存储接口地址
      method: 'POST',
      data: dataToSave,
      header: {
        'Content-Type': 'application/json',
      },
      success: (res) => {
        if (res.statusCode === 200) {
          this.deleteOverData(overDataList.id);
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
  },

})