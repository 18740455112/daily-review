const { formatDateTime } = require('../../utils/util');

Page({
  data: {
    review: null,
    stars: '',
    updateTimeFormatted: '',
    loading: true,
    error: false
  },

  onLoad(options) {
    const { id } = options;
    if (!id) {
      this.setData({ loading: false, error: true });
      return;
    }
    this.loadReview(id);
  },

  loadReview(id) {
    const db = wx.cloud.database();
    const reviews = db.collection('reviews');

    wx.showLoading({ title: '加载中...' });

    reviews.doc(id).get()
      .then(res => {
        wx.hideLoading();
        const data = res.data;
        const score = data.score || 0;
        const count = Math.max(0, Math.min(10, score));
        let stars = '';
        for (let i = 0; i < 10; i++) {
          stars += i < count ? '★' : '☆';
        }
        this.setData({
          review: data,
          stars,
          updateTimeFormatted: formatDateTime(data.updateTime),
          loading: false
        });
      })
      .catch(err => {
        wx.hideLoading();
        console.error('加载复盘详情失败', err);
        this.setData({
          loading: false,
          error: true
        });
      });
  },

  onEdit() {
    const { review } = this.data;
    wx.navigateTo({
      url: `/pages/edit/edit?id=${review._id}`
    });
  },

  onDelete() {
    wx.showModal({
      title: '确认删除',
      content: '删除后将无法恢复，确定要删除这条复盘吗？',
      success: (res) => {
        if (res.confirm) {
          this.doDelete();
        }
      }
    });
  },

  doDelete() {
    const { review } = this.data;
    const db = wx.cloud.database();
    const reviews = db.collection('reviews');

    wx.showLoading({ title: '删除中...' });

    reviews.doc(review._id).remove()
      .then(() => {
        wx.hideLoading();
        wx.showToast({ title: '已删除', icon: 'success' });
        setTimeout(() => {
          wx.redirectTo({ url: '/pages/index/index' });
        }, 1500);
      })
      .catch(err => {
        wx.hideLoading();
        console.error('删除失败', err);
        wx.showToast({ title: '删除失败', icon: 'none' });
      });
  }
});
