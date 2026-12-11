# flashcast.by-wave.cn 宝塔部署

静态站压缩包解压到现有 HTTPS 站点根目录，覆盖前备份站点及原配置。根目录应直接看到 index.html、download.html、manual.html、latest.json 和 downloads/。保留宝塔已有的域名、证书、站点根目录及续签配置。

1. 将配置包中的 http.conf、site.conf、cn.geo 放到站点根目录以外的 /www/server/flashcast-download/。文件应允许 Nginx 主进程读取。
2. 在宝塔的 Nginx 主配置 http 块内添加一行 `include /www/server/flashcast-download/http.conf;`。所有站点只添加一次。
3. 在 flashcast.by-wave.cn 现有的 HTTPS server 块内添加 `include /www/server/flashcast-download/site.conf;`。如已有相同的 location，先合并处理并保存备份。站点原有的安全响应头如依赖继承，应在设置 add_header 的 location 内一并保留。
4. 执行 `/www/server/nginx/sbin/nginx -t`。成功后在宝塔重载 Nginx。如检查失败，先恢复原配置。回滚时去掉上述两条 include，检查配置并重载，静态站仍可使用。
5. 打开下载页切换 GitHub 和镜像，核对文件名、版本与 SHA-256。HEAD /latest.json 应返回 X-FlashCast-Region。对已发布文件发单段 Range 请求应返回 206。无 Referer 的直接下载、GitHub Pages 和自有域名允许下载，陌生站点的 Referer 会收到 403。Referer 可省略，这项配置只减少常见外站嵌链。日志和主机侧保留时间沿用站点运维设置。

下载按客户端 IP 限制请求速率（每秒 3 次，突发 16 次）及并发（16 个）。清单限每秒 8 次，突发 32 次。多人共享出口时可按实际容量调整。域名前有可信 CDN 或反向代理时，应先在 Nginx 按服务商官方出口网段配置真实客户端 IP。直接信任访客提供的转发头会使地区和限流失准。源站规则只处理已到达源站的流量。

地区使用本地 DB-IP Country Lite 数据。仅 CN 记录优先使用同版本镜像，其余及未知出口优先使用 GitHub。浏览器不需要调用外部 IP 查询服务。cn.geo 从 2026-12 的 IPv4、IPv6 数据筛选合并而成，原始 CSV 的 SHA1 为 54e57bdfda449e0be2dc91c3331e1a6aa6f5d7ac。IP Geolocation by DB-IP，依据 CC BY 4.0 使用。可每月从 https://db-ip.com/db/download/ip-to-country-lite 取得 CSV.gz 与该月解压后 CSV 的 SHA1，用 Python 3.11+ 运行 `python3 make-region.py 月度文件.csv.gz cn.geo.new --sha1 官方SHA1`，备份并替换 cn.geo，检查配置后再重载。许可见 https://creativecommons.org/licenses/by/4.0/ 。

Nginx 指令参考见 https://nginx.org/en/docs/http/ngx_http_geo_module.html 、https://nginx.org/en/docs/http/ngx_http_limit_req_module.html 和 https://nginx.org/en/docs/http/ngx_http_limit_conn_module.html 。
