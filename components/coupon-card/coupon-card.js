// components/coupon-card/coupon-card.js
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 券列表
    coupons: {
      type: Array,
      value: []
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    showPreview: false,
    currentCoupon: null,
    canvas: null,
    ctx: null
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 查看券详情
    viewCoupon: function(e) {
      var coupon = e.currentTarget.dataset.coupon;
      console.log('查看券:', coupon);
    },

    // 生成券图片
    generateCouponImage: function(e) {
      var coupon = e.currentTarget.dataset.coupon;
      var self = this;

      this.setData({
        currentCoupon: coupon,
        showPreview: true
      });

      // 等待 DOM 更新后绘制
      setTimeout(function() {
        self.drawCoupon(coupon);
      }, 100);
    },

    // 绘制券
    drawCoupon: function(coupon) {
      var self = this;
      var query = this.createSelectorQuery();
      query.select('#couponCanvas')
        .fields({ node: true, size: true })
        .exec(function(res) {
          if (!res[0]) {
            console.error('Canvas not found');
            return;
          }

          var canvas = res[0].node;
          var ctx = canvas.getContext('2d');

          // 设置 canvas 尺寸（考虑设备像素比）
          var dpr = wx.getSystemInfoSync().pixelRatio;
          canvas.width = 300 * dpr;
          canvas.height = 450 * dpr;
          ctx.scale(dpr, dpr);

          // 绘制券背景
          self.drawBackground(ctx, 300, 450);

          // 绘制券内容
          self.drawCouponContent(ctx, coupon, 300, 450);

          // 保存引用供后续使用
          self.setData({
            canvas: canvas,
            ctx: ctx
          });
        });
    },

    // 绘制背景
    drawBackground: function(ctx, width, height) {
      // 渐变背景
      var gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#FFF9E6');
      gradient.addColorStop(1, '#FFF3D6');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // 边框
      ctx.strokeStyle = '#E8D5A8';
      ctx.lineWidth = 3;
      ctx.strokeRect(10, 10, width - 20, height - 20);

      // 装饰性圆圈（锯齿效果）
      ctx.fillStyle = '#FDFBF7';
      var circles = [[0, height / 2], [width, height / 2]];
      for (var i = 0; i < circles.length; i++) {
        var x = circles[i][0];
        var y = circles[i][1];
        ctx.beginPath();
        ctx.arc(x, y, 15, 0, Math.PI * 2);
        ctx.fill();
      }

      // 标题
      ctx.fillStyle = '#C29B70';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('噜噜成长中心 · 电子兑换券', width / 2, 45);
    },

    // 绘制券内容
    drawCouponContent: function(ctx, coupon, width, height) {
      var centerX = width / 2;

      // 图标（用文字模拟）
      ctx.font = '60px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(coupon.icon, centerX, 130);

      // 券名称
      ctx.fillStyle = '#4A3728';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(coupon.name, centerX, 190);

      // 券号
      ctx.fillStyle = '#F5A623';
      ctx.font = '14px monospace';
      ctx.fillText('NO. ' + coupon.code, centerX, 230);

      // 分隔线
      ctx.strokeStyle = '#E8D5A8';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(40, 260);
      ctx.lineTo(width - 40, 260);
      ctx.stroke();
      ctx.setLineDash([]);

      // 兑换说明
      ctx.fillStyle = '#6B5244';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('· 向对方出示此券即可使用', 50, 300);
      ctx.fillText('· 每张券仅限使用一次', 50, 325);
      ctx.fillText('· 券号作为唯一凭证', 50, 350);

      // 日期
      ctx.textAlign = 'center';
      ctx.font = '12px sans-serif';
      ctx.fillStyle = '#A08975';
      ctx.fillText('兑换日期: ' + coupon.date, centerX, 400);

      // 底部装饰
      ctx.font = '16px sans-serif';
      ctx.fillStyle = '#C29B70';
      ctx.fillText('🧡 爱你每一天', centerX, 430);
    },

    // 关闭预览
    closePreview: function() {
      this.setData({
        showPreview: false,
        currentCoupon: null
      });
    },

    // 保存到相册
    saveCouponToAlbum: function() {
      var canvas = this.data.canvas;
      var currentCoupon = this.data.currentCoupon;
      var self = this;

      if (!canvas) {
        wx.showToast({
          title: '图片生成中，请稍后...',
          icon: 'none'
        });
        return;
      }

      // 将 canvas 转为图片
      wx.canvasToTempFilePath({
        canvas: canvas,
        success: function(res) {
          var tempFilePath = res.tempFilePath;

          // 请求保存到相册权限
          wx.saveImageToPhotosAlbum({
            filePath: tempFilePath,
            success: function() {
              wx.showToast({
                title: '已保存到相册~',
                icon: 'success'
              });
            },
            fail: function(err) {
              if (err.errMsg.indexOf('auth deny') !== -1) {
                wx.showModal({
                  title: '需要授权',
                  content: '需要授权保存图片到相册',
                  confirmText: '去设置',
                  success: function(res) {
                    if (res.confirm) {
                      wx.openSetting();
                    }
                  }
                });
              } else {
                wx.showToast({
                  title: '保存失败',
                  icon: 'none'
                });
              }
            }
          });
        },
        fail: function(err) {
          console.error('Canvas to file failed:', err);
          wx.showToast({
            title: '生成图片失败',
            icon: 'none'
          });
        }
      }, this);
    }
  }
});
