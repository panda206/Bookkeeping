// app.js
App({
  globalData: {
    rows: [], // 初始化 rows 数据
    buttons: [],  // 按钮列表    
    factorys: [],  // 按钮列表 
    cardData:[], 
    totalStats: ""
  },
  onLaunch: function () {
    // 小程序初始化时执行的代码
    console.log('小程序初始化');
    
    // 可以在这里处理用户授权、数据初始化等操作
  },

  onShow: function () {
    // 小程序进入前台时执行
    console.log('小程序进入前台');
  },

  onHide: function () {
    // 小程序进入后台时执行
    console.log('小程序进入后台');
  },

  onError: function (error) {
    // 错误捕获
    console.log('小程序出现错误: ', error);
  },

  globalData: {
    userInfo: null // 用于存储用户信息
  }
});
