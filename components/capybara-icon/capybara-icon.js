// components/capybara-icon/capybara-icon.js
/**
 * 纯CSS绘制的水豚图标组件
 * 无需图片素材，使用几何图形绘制可爱的水豚
 */
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 图标尺寸: small, medium, large
    size: {
      type: String,
      value: 'medium'
    },
    // 颜色变体: default, light
    variant: {
      type: String,
      value: 'default'
    },
    // 表情变体: normal, happy, sleep
    mood: {
      type: String,
      value: 'normal'
    },
    // 是否显示头顶装饰
    hasDecoration: {
      type: Boolean,
      value: false
    },
    // 头顶装饰的Emoji
    decorationEmoji: {
      type: String,
      value: '🍊'
    }
  },

  /**
   * 组件的初始数据
   */
  data: {

  },

  /**
   * 组件的方法列表
   */
  methods: {

  }
});
