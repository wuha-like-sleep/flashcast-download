<p align="center">
  <img src="assets/logo.svg" width="72" height="72" alt="FlashCast 标志">
</p>

<h1 align="center">闪投 FlashCast</h1>

<p align="center"><strong>把画面和声音，带到大屏上。</strong></p>

<p align="center">
  局域网直连 &nbsp; / &nbsp; 端到端加密 &nbsp; / &nbsp; 无需注册账号
</p>

<p align="center">
  <a href="#下载"><strong>下载 0.4.4</strong></a>
  &nbsp; · &nbsp; <a href="#开始投屏">开始投屏</a>
  &nbsp; · &nbsp; <a href="#安装与更新">安装与更新</a>
  &nbsp; · &nbsp; <a href="#常见问题">常见问题</a>
</p>

<br>

<p align="center">
  <img src="assets/app-0.4.3.png" width="880" alt="FlashCast 0.4.3 发送端：输入八位投屏码、选择附近设备、调整声音和画质">
</p>

<table>
  <tr>
    <td width="33%" valign="top"><strong>画面与声音同步</strong><br><br>支持最高 4K / 60 帧，按设备与网络能力调整。可设置画质、分辨率和帧率上限。</td>
    <td width="33%" valign="top"><strong>一台电脑，两块屏幕</strong><br><br>接收电脑可开启双屏同步，共用解码和声音输出。多路投屏各自保持独立会话。</td>
    <td width="33%" valign="top"><strong>内容留在本地</strong><br><br>投屏不经过云端。随机投屏码完成配对，画面、声音和控制消息端到端加密。</td>
  </tr>
</table>

## 下载

[公开版下载中心](https://wuha-like-sleep.github.io/flashcast-download/download.html)提供正式发布的手机与电脑发送端、Windows 接收端、Android TV 接收端和工控机安装镜像。页面自动同步公开发行文件，iPhone 和 iPad 通过 App Store 安装。

[工控机使用手册](https://wuha-like-sleep.github.io/flashcast-download/manual.html)涵盖硬件选型、安装 U 盘制作、内置盘安装、首次投屏和后续升级。

## 开始投屏

| 01 · 打开大屏 | 02 · 连接设备 | 03 · 分享画面 |
| :-- | :-- | :-- |
| 启动接收端，屏幕显示设备名称和投屏码。 | 在发送端选择接收设备，再输入大屏上的 **8 位投屏码**。 | 开始投屏后，可暂停、继续或停止；声音和画质可在发送端调整。 |

两端需处于可以互通的网络。接收端不在列表中时，输入其 **IP 地址和投屏码**，或使用“搜索其他网段”。投屏码每次投屏结束后更换。

## 安装与更新

| 平台 | 操作 |
| :-- | :-- |
| **Windows** | 下载对应安装程序，退出投屏后覆盖安装。沿用安装目录并保留设备名称、语言和画质设置。详见 [接收端安装指南](INSTALL-WINDOWS.md)。 |
| **Mac** | 退出 FlashCast，把新版拖入“应用程序”并替换。首次投屏需允许屏幕录制；传输声音需要 macOS 13 及以上。 |
| **Android** | 下载与现有应用对应的 APK，直接覆盖安装；手机和电视使用各自版本。 |
| **投屏盒** | 按 [系统镜像安装指南](INSTALL-BOX.md) 操作。写盘或重装会清除目标磁盘上的数据，请先确认目标磁盘。 |

普通版仅在空闲时以小三角提示新版本，由你决定何时下载和安装。**定制版不检查在线更新，请联系供应方获取安装包。**

<details>
<summary>与旧版本一起使用</summary>

0.4.4 与 0.4.3 使用加密连接，不会自动退回更早版本的明文协议。请优先将所有发送端和接收端一起升级。

桌面命令行保留明确开启的旧版兼容选项，仅供旧设备过渡使用；兼容模式不提供端到端加密。手机端和正常图形界面连接默认要求加密配对。

</details>

## 常见问题

<details>
<summary><strong>找不到接收端，或输入投屏码后连不上</strong></summary>

- 确认两端均为 0.4.3 或更新版本，接收端已经打开。
- 确认设备可以互通；公共 Wi-Fi 的“客户端隔离”可能阻止连接。
- 找到多个接收端时，先选择正确设备，再输入它当前显示的投屏码。
- 跨网段时输入接收端 IP 地址，或在“搜索其他网段”中添加目标网段；路由和防火墙需放行相应端口。

详见 [Windows 网络设置](INSTALL-WINDOWS.md#五跨网段) 或 [投屏盒安装指南](INSTALL-BOX.md)。

</details>

<details>
<summary><strong>画面卡顿、模糊或延迟偏高</strong></summary>

接收端优先使用有线网络，发送端优先使用 5 GHz Wi-Fi。画质取决于屏幕、编解码能力和可用带宽；多路投屏仍会共用网络带宽。

可在发送端调整画质，或在接收端设置分辨率与帧率上限。桌面接收端按 **F1** 查看诊断数据，按 **F2** 打开设置。

</details>

<details>
<summary><strong>如何让两块显示器显示相同画面？</strong></summary>

把两块显示器连接到同一台接收电脑，在接收端待机设置中开启“双屏同步”。两块屏幕共用一次解码，声音输出一份。

</details>

<details>
<summary><strong>投屏码与断线重连如何工作？</strong></summary>

默认投屏码为 8 位随机数字，投屏结束后更换，配对时不发送明文投屏码。请只向允许使用屏幕的人提供它。

网络意外断开后，原发送端可在 60 秒内凭本次会话的重连凭据恢复；主动停止后，该凭据立即失效。复制设备名称或设备编号不能替代配对。

</details>

<details>
<summary><strong>需要外网吗？投屏内容会上传吗？</strong></summary>

投屏不需要外网或账号。画面、声音和控制消息直接在发送端与接收端之间传输，不上传到我们的服务器。

普通桌面版和 Android 版会在空闲时通过 HTTPS 向 GitHub 查询更新，不发送投屏内容、投屏码或设备名称；定制版关闭在线更新检查。详见 [隐私政策](PRIVACY.md)。

</details>

<details>
<summary><strong>Mac 提示没有屏幕录制权限</strong></summary>

打开 **系统设置 → 隐私与安全性 → 屏幕录制**，允许 FlashCast，然后重新打开应用。更新后如果权限已开启却仍提示缺失，请使用应用内的“修复权限”重新授权。

</details>

<details>
<summary><strong>最低系统要求</strong></summary>

| 平台 | 最低要求 |
| :-- | :-- |
| Windows | Windows 10，64 位 |
| macOS | macOS 12.3；传输声音需要 macOS 13 及以上 |
| Linux | glibc 2.35 以上，X11 桌面 |
| Android 手机 / 电视 | Android 8.0 及以上 |
| iPhone / iPad | iOS 15 及以上 |
| 工控机 / 迷你主机 | x86-64，详见 [硬件要求](INSTALL-BOX.md) |

支持简体中文、繁體中文、English、日本語和한국어。

</details>

---

<p align="center">
  <a href="https://github.com/wuha-like-sleep/flashcast-download/issues">反馈问题</a>
  &nbsp; · &nbsp; <a href="mailto:info@by-wave.com">联系我们</a>
  &nbsp; · &nbsp; <a href="PRIVACY.md">隐私政策</a>
  &nbsp; · &nbsp; <a href="https://github.com/wuha-like-sleep/flashcast-download/releases">历史版本</a>
</p>

<p align="center"><sub>FlashCast · 第三方组件许可见安装包中的 THIRD_PARTY_NOTICES.md</sub></p>

## 发送端下载页

固定网址：https://wuha-like-sleep.github.io/flashcast-download/

页面源文件在 `docs/`。只展示公开的 FlashCast 发送端，iPhone / iPad 使用 App Store。

发布、编辑或删除正式 Release 后，`Sync latest downloads and publish site` 自动读取最新正式版，生成同站点 `latest.json` 并部署页面。安装包仍由 GitHub Releases 提供，访客无需访问 GitHub API 即可获取下载链接。草稿和预发布不会成为下载目标。发布时应先上传完整安装包到草稿，再发布 Release。

可在 Actions 中手动运行该流程重新同步。独立域名通过仓库 Pages 设置绑定，前端全部使用相对路径，无需改写下载页面。

### 独立下载镜像

在本地运行 `node scripts/sync-mirror.mjs ./mirror-next`，即可从最新正式 Release 生成供 `https://flashcast.by-wave.cn/` 使用的完整静态目录。每次使用新的输出目录。脚本核对每个文件的长度和 GitHub 发布记录中的 SHA-256。若有文件下载失败或校验失败，本次目录不会发布。

静态首页直接链接本站的 `downloads/`，并保留 iPhone、iPad 的 App Store 入口。`latest.json` 同时包含发送端和接收端，保留旧客户端识别的 GitHub 地址，另列站内 `mirror_url` 与文件哈希。将安装包和页面上传到站点根目录，最后替换 `latest.json`。
