# Playwright 本地环境说明

> 记录时间：2026-12-06 · 机器：Windows (win32) · 用户目录 `C:\Users\36230`

---

## 1. 结论先说

本地曾经堆了 **约 1.3 GB** 的 Playwright 浏览器，原因不是"装了好多个 Playwright"，而是 **同一套浏览器缓存被不同来源、不同版本反复写入，旧版本从不自动清理**。

已清理完毕，现在只剩 **一套自洽的 690 MB**。

| | 清理前 | 清理后 |
|---|---:|---:|
| `~/AppData/Local/ms-playwright` | 1.1 GB | 690 MB |
| `~/AppData/Local/ms-playwright-go` | 188 MB | 已删除 |
| **合计** | **1.3 GB** | **690 MB** |

净回收 **约 583 MB**。

---

## 2. 为什么会堆起来

### 2.1 两个缓存根目录

Playwright 默认把浏览器下载到两个位置，取决于你用的是哪套驱动：

| 目录 | 谁在用 | 说明 |
|---|---|---|
| `%LOCALAPPDATA%\ms-playwright` | Node / Python / .NET 版 | 标准位置，`npx playwright install` 写这里 |
| `%LOCALAPPDATA%\ms-playwright-go` | **Go 版驱动** | 按版本分子目录，每个版本内塞一份完整 `playwright` npm 包 + `node.exe` |

Go 版的目录结构尤其浪费 —— 每个版本目录里都有一个 83 MB 的 `node.exe` 和一整套 JS 包。

### 2.2 浏览器 revision 写死在包里

每份 Playwright 只认自己 `browsers.json` 里写死的 revision，**不向前也不向后兼容**：

| 驱动 | 需要的 chromium revision |
|---|---|
| `playwright-core@1.65.2`（本项目 `tools/`） | 1255 |
| Go 版 1.50.1 | 1155 |
| Go 版 1.57.0 | 1200 |
| **实际下载到本地的** | **1208、1228** |

注意最后一行：**已装的 1208 / 1228 跟上面任何一份都对不上**。它们是历史上某次 `npx playwright install` 留下的，驱动升级后就成了孤儿 —— 但 `install` 从不会顺手删旧的。

这是 Playwright 的既定行为：**下载是增量堆积的，清理要你手动做。**

---

## 3. 清理记录

### 删除项

| 路径 | 大小 | 理由 |
|---|---:|---|
| `ms-playwright/chromium-1208` | 394 MB | 孤儿版本，无驱动需要 revision 1208 |
| `ms-playwright-go/1.50.1` | 91 MB | 最老的 Go 版 |
| `ms-playwright-go/1.57.0` | 98 MB | 确认无 Go 项目引用、无 `PLAYWRIGHT_BROWSERS_PATH` 指向 |

删除前已核验：

- `tasklist` + `Win32_Process.ExecutablePath` 确认**没有** Playwright 的 chrome 进程在跑（日常用的 chrome.exe 不受影响）
- 环境变量中无 `PLAYWRIGHT_BROWSERS_PATH`
- 注册表 `HKCU:\Environment` 中无 Playwright 相关项

### 保留项

```
C:\Users\36230\AppData\Local\ms-playwright\
├── chromium-1228\                 417 MB   Chromium 149.0.7827.55（有头）
├── chromium_headless_shell-1228\  271 MB   同 revision 的无头专用版
├── ffmpeg-1011\                   3.4 MB   录屏依赖
├── winldd-1007\                   260 KB   依赖检查工具
└── __dirlock\                     0        安装锁
```

`chromium-1228` 与 `headless_shell-1228` 是同一批下载的配套组件，**必须成对保留**，别只删其中一个。

---

## 4. 现在能怎么用

### 4.1 用现有 chromium-1228（推荐，零下载）

`playwright-core` 支持 `executablePath` 直连，绕开 revision 校验：

```js
import { chromium } from "playwright-core";

const browser = await chromium.launch({
  executablePath:
    "C:/Users/36230/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe",
  args: ["--no-sandbox"],
});
```

实测可用：`chromium.launch()` → `browser.version()` 返回 `149.0.7827.55`。

本项目 `tools/` 下两个脚本已改为这个路径：

- `tools/shot.mjs:15` —— 抓图 + 结构快照
- `tools/anim-probe.mjs:36` —— 运行时 CSSOM 全量导出（拿 emotion 注入的 `@keyframes`）

两者都保留了三级降级链：`channel: chrome` → `channel: msedge` → `executablePath`。所以即使本机没装 Playwright 浏览器，也能借系统里的 Chrome / Edge 跑。

### 4.2 让 `playwright-core@1.65.2` 走标准流程

如果不想硬编码路径，补齐它要的 revision 1255：

```bash
npx playwright@1.65.2 install chromium
```

约 400 MB。装完就可以直接 `chromium.launch()`，不用 `executablePath`。

> **注意**：这时本地会同时存在 1228 和 1255 两套。想保持干净，装完 1255 后把 1228 那组删掉，或反之 —— 别又攒成三套。

### 4.3 Go 版

目录已删。若以后要写 Go 的 Playwright 脚本，跑一次即会重建：

```bash
go run github.com/playwright-community/playwright-go/cmd/playwright@latest install --with-deps
```

建议固定 SDK 版本，别频繁升级 —— 每升一次就多一个版本目录。

---

## 5. 以后怎么避免再堆

### 5.1 定期体检

```bash
# 看总量
du -sh ~/AppData/Local/ms-playwright ~/AppData/Local/ms-playwright-go 2>/dev/null

# 看明细
for d in ~/AppData/Local/ms-playwright/*/; do
  echo -n "$(basename "$d")  "; du -sh "$d" | cut -f1
done
```

### 5.2 找出孤儿版本

对照一下：当前驱动要什么 revision，本地装了什么。

```bash
# 当前项目驱动要的 revision
grep -A2 '"name": "chromium"' tools/node_modules/playwright-core/browsers.json | grep revision

# 本地已有的
ls ~/AppData/Local/ms-playwright | grep chromium
```

对不上的就是孤儿，可以删。

### 5.3 官方清理命令

较新版本的 Playwright CLI 自带清理：

```bash
npx playwright uninstall --all   # 全部删掉
npx playwright install chromium  # 再按当前版本重装一套
```

比手工 `rm -rf` 更稳妥，因为它会顺带处理 `__dirlock` 之类的元数据。

### 5.4 原则

- **一个项目一套浏览器**，别让多个项目各自 install 到同一缓存
- 升级驱动后**立刻**清掉旧 revision
- Go / Python / Node 三套驱动不要同时存在，除非真的都在用
- 缓存删了随时能重下，**删它比删源码安全得多**

---

## 6. 当前环境速查

| 项目 | 值 |
|---|---|
| 浏览器缓存根 | `C:\Users\36230\AppData\Local\ms-playwright` |
| 保留版本 | chromium-1228 / headless_shell-1228 |
| Chromium 版本 | 149.0.7827.55 |
| 项目依赖 | `playwright-core@^1.65.2`（`tools/package.json`） |
| 项目驱动期望 revision | 1255（**未安装**） |
| 推荐调用方式 | `executablePath` 指向 chromium-1228 |
| 总量 | 690 MB |
