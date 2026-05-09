const { today } = require('../../utils/util');

Page({
  data: {
    isEdit: false,          // 编辑模式标记
    editId: '',             // 编辑时的记录 id
    completed: '',
    gain: '',
    problem: '',
    tomorrowFocus: '',
    score: 0,
    stars: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] // 0=☆, 1=★
  },

  onLoad(options) {
    if (options && options.id) {
      // 编辑模式
      this.setData({ isEdit: true, editId: options.id });
      this.loadReview(options.id);
    }
  },

  /**
   * 编辑模式 — 从云数据库加载已有记录
   */
  async loadReview(id) {
    wx.showLoading({ title: '加载中...' });
    try {
      const db = wx.cloud.database();
      const res = await db.collection('reviews').doc(id).get();
      const record = res.data;
      if (record) {
        const score = record.score || 0;
        const stars = this.buildStars(score);
        this.setData({
          completed: record.completed || '',
          gain: record.gain || '',
          problem: record.problem || '',
          tomorrowFocus: record.tomorrowFocus || '',
          score: score,
          stars: stars
        });
      }
    } catch (err) {
      console.error('加载记录失败:', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      wx.hideLoading();
    }
  },

  /**
   * 输入框双向绑定
   */
  onInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [field]: e.detail.value });
  },

  /**
   * 星星评分 — 点击第 N 颗星
   */
  onStarTap(e) {
    const index = e.currentTarget.dataset.index; // 0-based
    const score = index + 1;
    const stars = this.buildStars(score);
    this.setData({ score, stars });
  },

  /**
   * 根据分数构造 stars 数组
   */
  buildStars(score) {
    const stars = [];
    for (let i = 0; i < 10; i++) {
      stars.push(i < score ? 1 : 0);
    }
    return stars;
  },

  /**
   * 保存
   */
  async onSave() {
    // 校验
    if (!this.validate()) return;

    wx.showLoading({ title: '保存中...' });
    try {
      const db = wx.cloud.database();
      const reviews = db.collection('reviews');
      const formData = {
        completed: this.data.completed.trim(),
        gain: this.data.gain.trim(),
        problem: this.data.problem.trim(),
        tomorrowFocus: this.data.tomorrowFocus.trim(),
        score: this.data.score,
        updateTime: new Date()
      };

      if (this.data.isEdit) {
        // 编辑模式：先查原有记录获取 date 和 createTime，再 set 全量覆盖
        const original = await reviews.doc(this.data.editId).get();
        await reviews.doc(this.data.editId).set({
          data: {
            date: original.data.date,
            createTime: original.data.createTime,
            ...formData
          }
        });
        wx.showToast({ title: '修改成功', icon: 'success' });
      } else {
        // 新增模式
        await reviews.add({
          data: {
            date: today(),
            createTime: new Date(),
            ...formData
          }
        });
        wx.showToast({ title: '保存成功', icon: 'success' });
      }

      setTimeout(() => wx.navigateBack(), 1200);
    } catch (err) {
      console.error('保存失败:', err);
      wx.showToast({ title: '保存失败，请重试', icon: 'none' });
    } finally {
      wx.hideLoading();
    }
  },

  /**
   * 表单校验
   */
  validate() {
    const { completed, gain, problem, tomorrowFocus, score } = this.data;
    if (!completed.trim()) {
      wx.showToast({ title: '请填写"今日完成了什么"', icon: 'none' });
      return false;
    }
    if (!gain.trim()) {
      wx.showToast({ title: '请填写"今日最大的收获"', icon: 'none' });
      return false;
    }
    if (!problem.trim()) {
      wx.showToast({ title: '请填写"今日遇到的问题"', icon: 'none' });
      return false;
    }
    if (!tomorrowFocus.trim()) {
      wx.showToast({ title: '请填写"明天最重要的一件事"', icon: 'none' });
      return false;
    }
    if (score < 1 || score > 10) {
      wx.showToast({ title: '请选择今日评分（1-10）', icon: 'none' });
      return false;
    }
    return true;
  },

  /**
   * 取消 — 返回上一页
   */
  onCancel() {
    wx.navigateBack();
  }
});
