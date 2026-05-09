const db = wx.cloud.database();
const reviews = db.collection('reviews');

Page({
  data: {
    list: [],
    loading: true
  },

  onLoad() {
    this.fetchList();
  },

  onPullDownRefresh() {
    this.fetchList(() => {
      wx.stopPullDownRefresh();
    });
  },

  fetchList(callback) {
    this.setData({ loading: true });

    reviews
      .orderBy('date', 'desc')
      .get()
      .then(res => {
        const list = (res.data || []).map(item => {
          return {
            ...item,
            starDisplay: this.buildStars(item.score),
            gainExcerpt: item.gain
              ? item.gain.substring(0, 30) + (item.gain.length > 30 ? '...' : '')
              : ''
          };
        });

        this.setData({ list, loading: false });
        callback && callback();
      })
      .catch(err => {
        console.error('查询复盘记录失败:', err);
        this.setData({ loading: false });
        callback && callback();

        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      });
  },

  buildStars(score) {
    const n = Math.max(0, Math.min(10, Math.round(score || 0)));
    return '★'.repeat(n) + '☆'.repeat(10 - n);
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + id
    });
  }
});
