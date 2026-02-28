"""
生成 TabBar PNG 图标
使用 Pillow 库创建包含 Emoji 的图标
"""

from PIL import Image, ImageDraw, ImageFont
import os

# 图标配置
icons = [
    ('tab_home', '🏠'),
    ('tab_checkin', '📋'),
    ('tab_tree', '🌳'),
    ('tab_store', '🛒')
]

# 图标尺寸
ICON_SIZE = 81

def create_icon_with_emoji(emoji, filename):
    """创建包含 Emoji 的图标"""
    # 创建透明背景的图片
    img = Image.new('RGBA', (ICON_SIZE, ICON_SIZE), (255, 255, 255, 0))
    draw = ImageDraw.Draw(img)

    # 尝试加载字体
    try:
        # Windows 上常用字体路径
        font_paths = [
            'C:/Windows/Fonts/seguiemj.ttf',  # Segoe UI Emoji
            'C:/Windows/Fonts/msyh.ttc',      # 微软雅黑
            'C:/Windows/Fonts/simhei.ttf',    # 黑体
        ]

        font = None
        for font_path in font_paths:
            if os.path.exists(font_path):
                font = ImageFont.truetype(font_path, 44)
                break

        if font is None:
            font = ImageFont.load_default()

    except Exception as e:
        print(f"Warning: Could not load emoji font: {e}")
        font = ImageFont.load_default()

    # 计算 Emoji 位置 (居中)
    text_bbox = draw.textbbox((0, 0), emoji, font=font)
    text_width = text_bbox[2] - text_bbox[0]
    text_height = text_bbox[3] - text_bbox[1]
    position = ((ICON_SIZE - text_width) // 2, (ICON_SIZE - text_height) // 2 - 5)

    # 绘制 Emoji
    draw.text(position, emoji, font=font, embedded_color=True)

    # 保存图片
    img.save(filename, 'PNG')
    print(f"Created: {filename}")

def create_simple_colored_rect(color, filename):
    """创建简单的彩色矩形图标（备用方案）"""
    img = Image.new('RGBA', (ICON_SIZE, ICON_SIZE), color)
    draw = ImageDraw.Draw(img)

    # 绘制圆角矩形边框
    padding = 5
    draw.rounded_rectangle(
        [padding, padding, ICON_SIZE - padding, ICON_SIZE - padding],
        radius=10,
        outline=(255, 255, 255, 200),
        width=3
    )

    img.save(filename, 'PNG')
    print(f"Created: {filename}")

def main():
    # 确保目录存在
    images_dir = os.path.join(os.path.dirname(__file__), '../images')
    os.makedirs(images_dir, exist_ok=True)

    print("正在生成 TabBar 图标...")
    print()

    # 生成普通图标
    for name, emoji in icons:
        filename = os.path.join(images_dir, f'{name}.png')
        try:
            create_icon_with_emoji(emoji, filename)
        except Exception as e:
            print(f"Warning: Could not create emoji icon for {name}: {e}")
            # 备用：使用简单颜色
            create_simple_colored_rect((194, 155, 112, 255), filename)

    # 生成选中状态图标（使用相同 emoji，不同颜色）
    for name, emoji in icons:
        filename = os.path.join(images_dir, f'{name}_active.png')
        try:
            create_icon_with_emoji(emoji, filename)
        except Exception as e:
            print(f"Warning: Could not create emoji icon for {name}_active: {e}")
            # 备用：使用绿色
            create_simple_colored_rect((142, 172, 101, 255), filename)

    print()
    print("=" * 50)
    print("✅ 图标生成完成！")
    print("=" * 50)
    print(f"图标已保存到: {os.path.abspath(images_dir)}")
    print()
    print("生成的文件:")
    for name, _ in icons:
        print(f"  - {name}.png")
        print(f"  - {name}_active.png")

if __name__ == '__main__':
    main()
