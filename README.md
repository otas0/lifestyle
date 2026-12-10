# 衡养

实验性网站：回答一系列问题后，获得饮食、运动与作息建议。

交互参考纵向对焦列表、横向圆形轮播、年龄滚轮等动效，面向手机优先浏览。

## 本地运行

```bash
npm install --registry=https://registry.npmmirror.com
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。

## 构建静态站点（适合国内托管）

```bash
npm run build
```

产物在 `out/`，可直接上传到：

- 阿里云 OSS + CDN
- 腾讯云 COS + CDN
- 任意支持静态文件的国内服务器

## 大陆可访问性

- 不使用 Google Fonts / 境外字体 CDN，采用系统中文字体栈
- 不依赖境外 API，推荐结果在浏览器本地生成
- 静态导出，避免对境外 Serverless 平台的强依赖
- 资源全部打包，无第三方脚本与外链图片

## 技术栈

- Next.js（App Router）+ React
- Tailwind CSS
- Framer Motion
