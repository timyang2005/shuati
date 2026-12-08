---
title: 概论题库刷题 PWA
summary: 613 道概论期末题的可安装、可离线刷题应用：即选即判、错题本、按权重加练；纯静态托管在 GitHub Pages，数据只存在本机浏览器。
---

# 概论题库刷题 PWA

一个纯静态的刷题应用：613 道题（单选 244 / 多选 190 / 判断 179），装到手机上可以像 App 一样打开，断网也能刷。

**线上地址：<https://timyang2005.github.io/shuati/>**

## 功能

- **即选即判**：单选、判断点选项立刻判定；多选勾完点确认，全对才算对。
- **错题本**：答错的题自动收录，可筛选未掌握／已掌握，支持重做、标记掌握、移除。
- **加权抽题**：每题初始权重 ×1。答错翻倍（上限 ×8）并进错题本；答对减半，连对 3 次回到 ×1 退出加权池。权重越高被抽中的概率越大，一轮内不重复。
- **进度留存**：错题、权重、未完成的一轮都存在 localStorage，关掉再打开接着刷；支持导出／导入 JSON 备份。
- **手机优先**：一屏一题、底部操作条、安全区适配（刘海屏／手势条）。
- **深色模式**：跟随系统，也可在设置里固定为浅色或深色。
- **键盘操作**：`1`–`4` 或 `A`–`D` 选选项，`Enter` 确认／下一题，`Esc` 结束本轮。
- **离线安装**：Service Worker 预缓存全部资源，添加到主屏后完全离线可用。

## 文件结构

| 文件 | 作用 |
| --- | --- |
| `index.html` | 页面与全部逻辑（样式内联），约 48 KB |
| `bank.json` | 题库数据（613 题，约 160 KB），与页面分离，改题不必重发整页 |
| `sw.js` | Service Worker：导航与题库走「网络优先」，图标等静态资源「缓存优先」 |
| `manifest.webmanifest` | PWA 清单：图标 192/512、maskable、快捷方式、独立窗口显示 |
| `404.html` | 自定义 404 页，错误路径可直接跳回应用 |
| `icon-192.png` / `icon-512.png` / `icon-maskable-512.png` / `apple-touch-icon-180.png` | 应用图标（Android 自适应与 iOS 主屏图标） |
| `.github/workflows/deploy.yml` | 推送到 main 即自动部署到 GitHub Pages |

## 部署

推送到 `main` 就会触发 `.github/workflows/deploy.yml`：把版本号（commit 短 SHA）注入 `sw.js` 与 `index.html`，组装 `_site` 后发布到 Pages。也可以在 Actions 页面手动 `Run workflow`。

首次部署需要在 **Settings → Pages → Source** 选 **GitHub Actions**。这一步必须由仓库管理员在网页上操作，`GITHUB_TOKEN` 没有创建 Pages 站点的权限（`configure-pages` 的 `enablement: true` 会报 `Resource not accessible by integration`）。

## 更新机制

`sw.js` 的缓存名由构建号自动生成（`gailun-<commit>`），因此：

- 每次发版都是新缓存，旧缓存自动清理，不会出现「改了页面但用户永远刷旧题」。
- 新版本装好后页面提示「有新版本 · 立即刷新」，点一下才切换，避免刷题中途被刷新打断。
- 导航请求与 `bank.json` 走网络优先，断网时才回落缓存。

## 数据说明

所有记录只写在本机 `localStorage`（键名 `gailun.quiz.v1`），不上传任何服务器。换设备时用设置里的「导出备份」拿到 JSON，再在新设备「导入备份」即可恢复。

题库内容来自课程练习卷整理，除 1 题外没有官方解析，答错目前只能看到正确答案。
