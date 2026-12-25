# Syoka's Blog

基于 Tailwind NextJS Starter Blog 的个人博客，使用 Next.js 15、React 19、Tailwind CSS 4 和 Contentlayer 2。站点支持中英双语、明暗主题、文章搜索、标签筛选和交互式 MDX 文章。

## 本地开发

项目使用 Node.js 24 和 pnpm 10.7.1，与 Docker 构建环境一致。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开 [localhost:3000](http://localhost:3000)。可选环境变量见 [.env.example](.env.example)。

## 写作

在 `data/blog/` 下创建 MDX 文件。例如，`data/blog/26/example.mdx` 对应 `/blog/26/example`。

```yaml
---
title: '文章标题'
date: '2026-01-01'
tags: ['AI', 'Agent']
draft: false
summary: '文章摘要'
---
```

- 可用 `titleEn` 和 `summaryEn` 提供英文标题与摘要。搜索同时匹配两种语言。
- `draft: true` 会把文章排除在文章页、列表、搜索、站点地图和 RSS 之外。放进 `public/` 的附件始终公开。
- 正文图片放在 `public/static/images/`，用 `![说明](/static/images/example.png)` 引用。构建时会读取本地图片尺寸。
- 常规文章使用默认布局。交互页面支持 `PostInteractive` 和 `PostHandbook`。交互组件在 `components/mdx/Interactive.tsx` 按需加载，在 `components/mdx/MDXComponents.tsx` 中注册。

## 检查与构建

```sh
pnpm test
pnpm lint
pnpm build
pnpm typecheck
```

生产服务启动后，可运行 `pnpm test:site` 检查订阅入口、文章段落结构和双语分享元数据。默认检查 `http://127.0.0.1:3000`，可用 `TEST_SITE_URL` 指定地址及部署子路径。

首次运行开发服务器或构建时，Contentlayer 会生成类型、标签统计、搜索索引和 RSS。单独运行 `pnpm exec contentlayer2 build` 也可以刷新这些文件。部署使用 Next.js standalone 输出，打包步骤见 [Dockerfile](Dockerfile)。

## 项目结构

| 目录          | 用途                         |
| ------------- | ---------------------------- |
| `app/`        | 路由、页面和元数据           |
| `components/` | 导航、布局、文章与交互组件   |
| `lib/`        | 文章数据筛选、查询与语言选择 |
| `scripts/`    | MDX 处理、搜索与订阅文件生成 |
| `data/`       | 文章、作者、项目和站点配置   |
| `tests/`      | Node.js 测试                 |

## 许可证

[MIT](LICENSE) · [GitHub @syoka](https://github.com/syoka)
