const db = wx.cloud.database();
const reviews = db.collection('reviews');
const { today } = require('../../utils/util');

Page({
  data: {
    dateCN: '',
    todayReview: null,
    recentReviews: []
  },

  onShow() {
    this.loadData();
  },

  async loadData() {
    const dateStr = today();
    const dateCN = this.formatDateCN(dateStr);

    try {
      const [todayRes, recentRes] = await Promise.all([
        reviews.where({ date: dateStr }).get(),
        reviews.orderBy('date', 'desc').limit(3).get()
      ]);

      const todayReview = todayRes.data.length > 0 ? todayRes.data[0] : null;
      const recentReviews = recentRes.data.map(doc => ({
        ...doc,
        starDisplay: this.generateStars(doc.score || 0),
        gainSummary: (doc.gain || '').length > 30
          ? (doc.gain || '').substring(0, 30) + '...'
          : (doc.gain || '')
      }));

      this.setData({ dateCN, todayReview, recentReviews });
    } catch (err) {
      console.error('加载数据失败', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  formatDateCN(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return `${y}年${m}月${d}日 ${weekDays[date.getDay()]}`;
  },

  generateStars(score) {
    const filled = Math.max(0, Math.min(10, Math.round(score)));
    return '★'.repeat(filled) + '☆'.repeat(10 - filled);
  },

  goToday() {
    const { todayReview } = this.data;
    if (todayReview) {
      wx.navigateTo({ url: `/pages/detail/detail?id=${todayReview._id}` });
    } else {
      wx.navigateTo({ url: '/pages/edit/edit' });
    }
  },

  goDetail(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` });
  },

  goHistory() {
    wx.navigateTo({ url: '/pages/history/history' });
  }
});
