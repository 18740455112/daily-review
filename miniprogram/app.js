App({
  onLaunch() {
    wx.cloud.init({
      env: 'cloud1-d6ghrphbdf1c92a4d',
      traceUser: true
    });
  }
});
