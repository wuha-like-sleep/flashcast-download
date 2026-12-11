# 隐私政策 · Privacy Policy

更新日期：2026 年 12 月 12 日

闪投（FlashCast，以下简称"本软件"）包括电脑版、手机版（iOS、Android）、电视版和接收端系统。我们非常重视你的隐私，简单说：**投屏画面和声音只在局域网内传输，不上传到我们的服务器。**

## 账号与使用统计

- 本软件不需要注册或登录，没有账号。
- 本软件不包含广告、统计分析或崩溃上报组件。普通版的版本检查见下文。
- 我们无法看到你投屏的任何内容，也不知道你是否在使用本软件。

## 屏幕画面与声音

- 只有在你主动开始投屏后，本软件才会录制屏幕。在 iOS 上，录制由系统的"屏幕录制/直播"功能控制，你可以随时在控制中心或状态栏停止。
- 画面和启用投声音后的音频经过编码后，**直接通过局域网发送到你选择的接收端**（例如会议室的电脑或电视），不经过任何服务器，不会保存到文件，也不会上传到互联网。
- 暂停投屏后，本软件停止发送新的投屏画面。iOS 的系统屏幕直播可继续运行，直到你通过系统控制中心停止。

## 本地网络权限

本软件需要访问本地网络，用来查找同一网络中的接收端并与之连接。投屏通信只发生在你的设备和接收端之间。

## 安全配对与本地网络

在支持安全配对的版本中，投屏码用于在两端建立会话密钥。控制消息、画面和声音通过此会话加密传送。局域网发现和连接仍会向同网设备或网络管理员显示部分网络元数据，例如设备地址。旧版兼容连接的保护可能不同。

## 下载网站与地区选择

含下载入口的页面在自动选择时会向 flashcast.by-wave.cn 请求版本清单。镜像服务器会收到访问 IP，并可在本地按网络出口判断地区。页面按结果选择下载地址，手动选择只保存在当前浏览器标签页。GitHub 或镜像会收到下载请求的 IP、路径和时间。这些请求不包含投屏内容或投屏码。通过 GitHub 反馈会离开本站，公开问题对其他人可见。

## 版本检查

普通桌面版和 Android 手机、电视版会在空闲时通过 HTTPS 访问 GitHub，查询新版本和对应安装包。请求不包含投屏内容、声音、投屏码或设备名称；GitHub 作为请求接收方会收到 IP 地址、请求时间等正常网络信息。点击更新后，由系统浏览器打开下载地址。定制版在构建时关闭这项检查；iOS 和 tvOS 通过 App Store 或 TestFlight 管理更新。

## 保存在本机的设置

本软件只在你的设备上保存少量设置，例如设备名称、界面语言、你添加的"其他网段"。这些设置不会上传到更新服务。桌面版覆盖安装和卸载会保留用户配置，便于重新安装后继续使用；需要清除时可自行删除应用的配置目录。移动端设置按系统的卸载与备份规则处理。

## 儿童隐私

本软件没有账号或使用统计功能，不针对儿童收集个人信息。版本检查的网络通信方式与上文一致。

## 政策变更

如果本政策有变化，我们会更新本页面并修改上方的更新日期。

## 联系我们

如有任何问题，请发邮件至 [info@by-wave.com](mailto:info@by-wave.com)，或在 [GitHub Issues](https://github.com/wuha-like-sleep/flashcast-download/issues) 留言。

---

## English summary

FlashCast has no accounts, ads, analytics or crash reporting. Screen content and enabled audio are sent directly over the local network to the selected receiver, without being stored or uploaded to our servers. Standard desktop and Android editions check GitHub for updates over HTTPS while idle. These requests do not include casting content, audio, pairing codes or device names; GitHub receives normal network metadata such as the source IP address and request time. Custom editions disable online update checks, and iOS/tvOS updates are handled through App Store or TestFlight. Settings remain on the device; desktop uninstallers preserve them for reinstallation. Questions: [info@by-wave.com](mailto:info@by-wave.com) or [GitHub Issues](https://github.com/wuha-like-sleep/flashcast-download/issues).

On compatible versions, the cast code lets the two devices establish session keys. Control messages, video and audio are encrypted in that session. Discovery and connections still expose some network metadata, such as device addresses, to local devices or administrators. Older compatibility modes can provide different protection.

In automatic mode pages with download links request a release manifest from flashcast.by-wave.cn. The mirror receives your IP and can look up your network exit region locally. The page uses that result to select a download URL. A manual choice is stored in the current browser tab. GitHub or the mirror receives the IP, path and time of a download request. These requests contain no cast content or code. Feedback opens GitHub, where public issues are visible to others.
