/**
 * 生成简单的 PNG 图标用于 TabBar
 * 使用 Canvas 创建包含 Emoji 的图标
 */

const fs = require('fs');
const path = require('path');

// 图标配置
const icons = [
  { name: 'tab_home', emoji: '🏠', activeEmoji: '🏠' },
  { name: 'tab_checkin', emoji: '📋', activeEmoji: '✅' },
  { name: 'tab_tree', emoji: '🌳', activeEmoji: '🌳' },
  { name: 'tab_store', emoji: '🛒', activeEmoji: '🛒' }
];

// 使用简单的 SVG 转 base64 方法
function createSVGWithEmoji(emoji, isActive = false) {
  const color = isActive ? '#8EAC65' : '#C29B70';
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="81" height="81" viewBox="0 0 81 81">
  <rect x="0" y="0" width="81" height="81" fill="transparent"/>
  <text x="40.5" y="52" font-size="44" text-anchor="middle" dominant-baseline="middle" fill="${color}">${emoji}</text>
</svg>`;
}

// 创建 SVG 文件
function createSVGFiles() {
  const imagesDir = path.join(__dirname, '../images');

  icons.forEach(icon => {
    // 普通状态
    const normalSVG = createSVGWithEmoji(icon.emoji, false);
    fs.writeFileSync(
      path.join(imagesDir, `${icon.name}.svg`),
      normalSVG
    );

    // 选中状态
    const activeSVG = createSVGWithEmoji(icon.activeEmoji, true);
    fs.writeFileSync(
      path.join(imagesDir, `${icon.name}_active.svg`),
      activeSVG
    );

    console.log(`Created: ${icon.name}.svg and ${icon.name}_active.svg`);
  });

  console.log('\nSVG files created successfully!');
  console.log('\n注意：微信小程序 TabBar 需要 PNG 格式。');
  console.log('请使用以下方法之一将 SVG 转换为 PNG：');
  console.log('1. 访问 https://cloudconvert.com/svg-to-png 批量转换');
  console.log('2. 访问 https://svgtopng.com/ 在线转换');
  console.log('3. 安装 ImageMagick 后运行: magick *.svg *.png');
}

// 创建更简单的方案：使用纯色 PNG（通过 HTML Canvas）
function generatePNGViaBrowser() {
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>生成 TabBar 图标</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      background: #f5f5f5;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      padding: 20px;
      border-radius: 8px;
    }
    .icon-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      margin: 20px 0;
    }
    .icon-item {
      text-align: center;
    }
    canvas {
      border: 1px solid #ddd;
      display: block;
      margin: 0 auto;
    }
    button {
      background: #8EAC65;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
      margin: 10px 5px;
    }
    button:hover {
      background: #7A9B55;
    }
    .instructions {
      background: #FFF9E6;
      padding: 15px;
      border-radius: 4px;
      margin-bottom: 20px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🍊 噜噜成长中心 - TabBar 图标生成器</h1>

    <div class="instructions">
      <strong>使用说明：</strong>
      <ol>
        <li>点击下方"生成所有图标"按钮</li>
        <li>点击每个生成的图标下载对应的 PNG 文件</li>
        <li>将下载的 PNG 文件放入项目的 <code>images/</code> 目录</li>
      </ol>
    </div>

    <button onclick="generateAllIcons()">✨ 生成所有图标</button>
    <button onclick="downloadAll()">⬇️ 下载所有图标</button>

    <div class="icon-grid" id="iconGrid"></div>
  </div>

  <script>
    const icons = [
      { name: 'tab_home', emoji: '🏠', activeEmoji: '🏠' },
      { name: 'tab_checkin', emoji: '📋', activeEmoji: '✅' },
      { name: 'tab_tree', emoji: '🌳', activeEmoji: '🌳' },
      { name: 'tab_store', emoji: '🛒', activeEmoji: '🛒' }
    ];

    function createIconCanvas(emoji, isActive = false) {
      const canvas = document.createElement('canvas');
      canvas.width = 81;
      canvas.height = 81;
      const ctx = canvas.getContext('2d');

      // 清空画布
      ctx.clearRect(0, 0, 81, 81);

      // 绘制 Emoji
      ctx.font = '44px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(emoji, 40.5, 45);

      return canvas;
    }

    function generateAllIcons() {
      const grid = document.getElementById('iconGrid');
      grid.innerHTML = '';

      icons.forEach(icon => {
        // 普通状态
        const item1 = document.createElement('div');
        item1.className = 'icon-item';

        const canvas1 = createIconCanvas(icon.emoji, false);
        canvas1.id = icon.name;
        item1.appendChild(canvas1);

        const label1 = document.createElement('div');
        label1.textContent = icon.name + '.png';
        item1.appendChild(label1);

        // 选中状态
        const item2 = document.createElement('div');
        item2.className = 'icon-item';

        const canvas2 = createIconCanvas(icon.activeEmoji, true);
        canvas2.id = icon.name + '_active';
        item2.appendChild(canvas2);

        const label2 = document.createElement('div');
        label2.textContent = icon.name + '_active.png';
        item2.appendChild(label2);

        grid.appendChild(item1);
        grid.appendChild(item2);
      });
    }

    function downloadCanvas(canvas, filename) {
      const link = document.createElement('a');
      link.download = filename;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }

    function downloadAll() {
      icons.forEach(icon => {
        const canvas1 = document.getElementById(icon.name);
        const canvas2 = document.getElementById(icon.name + '_active');

        if (canvas1) downloadCanvas(canvas1, icon.name + '.png');
        if (canvas2) downloadCanvas(canvas2, icon.name + '_active.png');
      });
    }

    // 页面加载时自动生成
    window.onload = generateAllIcons;
  </script>
</body>
</html>
`;

  fs.writeFileSync(
    path.join(__dirname, 'generate-icons.html'),
    htmlContent
  );

  console.log('已创建 generate-icons.html');
  console.log('请在浏览器中打开该文件来生成和下载 PNG 图标！');
}

// 执行
createSVGFiles();
generatePNGViaBrowser();
