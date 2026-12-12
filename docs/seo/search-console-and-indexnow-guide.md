# Google Search Console、Bing Webmaster Tools 与 IndexNow 接入准备指南

> **说明**：本文件仅作为上线后的接入配置规范，当前阶段不执行线上部署，也不在公开仓库中暴露任何验证令牌或 API 密钥。

## 一、正式域名与唯一 Sitemap 配置

- **正式站点域名**：`https://laosijibj.click`
- **唯一 Sitemap 地址**：`https://laosijibj.click/sitemap.xml`
- **Robots 文件地址**：`https://laosijibj.click/robots.txt`

## 二、Google Search Console (GSC) 接入准备

1. **属性验证方式（推荐二选一）**：
   - **DNS TXT 验证**：在正式上线时于域名 DNS 解析商添加 Google 提供的 TXT 记录（无需在前端代码中暴露任何密钥）。
   - **环境变量 Meta 验证**：构建时通过环境变量注入 `PUBLIC_GSC_VERIFICATION="<token>"`，[SEOHead.astro](file:///c:/Users/ASUS/Desktop/12.10..老司机笔记/src/components/SEOHead.astro) 已内置条件渲染 `<meta name="google-site-verification" ... />`。
2. **提交唯一 Sitemap**：验证通过后，在 GSC「站点地图」面板仅提交 `sitemap.xml`。
3. **收录状态核查**：严禁虚报收录结果；上线后需通过 GSC「网址检查」与「页面索引编制」面板跟踪真实抓取状态。

## 三、Bing Webmaster Tools 与 IndexNow 准备

1. **Bing 验证**：支持 XML 文件验证、DNS CNAME 验证或通过环境变量 `PUBLIC_BING_VERIFICATION="<token>"` 注入 `<meta name="msvalidate.01" ... />`。
2. **IndexNow 密钥管理规范**：
   - **严禁将密钥硬编码或提交到公开代码仓库**。
   - 上线部署后，在服务端/CI 环境变量中设置 `INDEXNOW_KEY` 与 `INDEXNOW_KEY_LOCATION`（例如 `https://laosijibj.click/<key>.txt`），并将对应的 `<key>.txt` 仅放置于正式托管根目录。
   - 使用 [scripts/submit-indexnow.mjs](file:///c:/Users/ASUS/Desktop/12.10..老司机笔记/scripts/submit-indexnow.mjs) 从 `dist/sitemap.xml` 提取正式 URL 列表批量通知 Bing/IndexNow 端点。
