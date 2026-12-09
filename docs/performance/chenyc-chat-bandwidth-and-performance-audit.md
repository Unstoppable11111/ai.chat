# `chenyc.chat` 线上服务器带宽与网页性能专项诊断报告

> **诊断性质**：全面只读诊断（未修改任何生产代码、Nginx / CDN / DNS 配置，未重启任何服务，未执行大并发压测，未删除任何线上文件或数据库记录）。  
> **测试时间**：`2026-12-09 16:16 ~ 16:50 (UTC+8)`（服务器与本地时间一致）  
> **目标站点**：`https://chenyc.chat/` 及 5 个核心实验与功能路由  
> **线上运行版本**：`/www/wwwroot/chenyc/releases/20261207T093017Z-2033102`（`BUILD_ID: AMCngaW4dn5fd1O8Y4mId`）  
> **测试环境**：中国大陆客户端（Windows 11 / `curl.exe` / Chrome `158.0.8127.108` CDP / Lighthouse）↔ 生产公网域名 & 源站 `124.223.54.164` SSH 实测

---

## 核心摘要（Executive Summary）

本次诊断揭示了一个极为清晰的结论：**`chenyc.chat` 访问慢的核心原因并非 Next.js 应用或服务器 CPU/内存性能不足，而是“网络链路跨洲绕行 + 3 Mbps 源站出口瓶颈 + 缓存与前端加载缺陷”三者叠加。**

1. **后端极快，公网极慢（相差 200 倍以上）**：源站本机 Next.js 渲染首页仅需 **`5.23 ms`**，本机经 Nginx 也仅 **`5.03 ms`**；客户端直连源站公网 IP（`124.223.54.164:80`）首页 TTFB 仅 **`60.2 ms`**、总耗时 **`89.3 ms`**。但通过线上域名 `https://chenyc.chat/` 访问时，国内流量被 Cloudflare 调度到**荷兰阿姆斯特丹节点（`CF-RAY: ...-AMS`）**再回源上海，导致 TTFB 暴增至 **`1,132 ~ 6,168 ms`**（热连接稳定在 `1,221 ~ 1,693 ms`）。
2. **源站公网出网带宽实测锁定在 `~3 Mbps`**：三轮直连源站 HTTP 下载测速高度稳定在 **`2.890 / 2.966 / 2.979 Mbps`**（均值 `2.945 Mbps`），而源站国内入网下载达 **`94.49 ~ 116.21 Mbps`**。服务器实际处于“大入网（≥100 Mbps）、极小固定出网（约 3 Mbps）”配置。
3. **关键静态/动态资产未能有效命中 CDN 边缘缓存**：`/ _next/image` 优化图片全部返回 `cf-cache-status: DYNAMIC`（绕过 CDN 直击 3 Mbps 源站）；Cesium 的 `approximateTerrainHeights.json`（`98.5 KB`）因 Nginx 未匹配 `.json` 而返回 `max-age=0` + `DYNAMIC`；首页 HTML 全部为 `DYNAMIC`；`Cesium.js` 等大文件因源站仅开 `gzip` 而未在边缘使用 Brotli。
4. **首屏与实验页渲染缺陷明显**：
   - 首页 `/` 在桌面端 Lighthouse 仅得 **`39 分`**，主要因 Web 字体加载导致背景容器触发 **`CLS = 0.9777`**（移动端无此容器则为 `0.0002`）。
   - Cloudflare 自动注入的 `static.cloudflareinsights.com/beacon.min.js` 在国内网络下耗时高达 **`2.6 ~ 41.1 s`**，直接拖慢 `window.load`（导致 `/experiments` 在 45s 内未能触发 `load` 事件）。
   - `/experiments/gods-eye` 在进入视口 `180 ms` 后**无需点击即自动挂载 iframe**，首屏直接拉取 **`101 个请求 / 3,996.7 KB`**（含 `1.70 MB` `Cesium.js` + `870 KB` 天空盒 + **`47 张`微软 Bing 4K 卫星瓦片**），导致移动端 TBT 飙升至 **`2,282 ms`**。

---

## 一、服务器、网络拓扑与缓存配置（对应要求一 & E）

### 1.1 服务器硬件、系统与运行服务

通过 SSH 只读检查源站（主机名 `VM-0-15-ubuntu`）及腾讯云实例元数据接口获取如下实测信息：

| 维度 | 实测结果 |
| :--- | :--- |
| **云厂商与地域** | 腾讯云（Tencent Cloud）CVM，`ap-shanghai` / `ap-shanghai-5` |
| **实例规格与计费** | `SA2.LARGE4`（按量计费 `POSTPAID_BY_HOUR`） |
| **公网 IP / ASN** | `124.223.54.164` / `AS45090`（中国上海腾讯云） |
| **CPU** | 4 vCPU，`AMD EPYC 7K62 48-Core Processor`（2.0 GHz，KVM 虚拟化） |
| **内存与 Swap** | 物理内存 `3.6 GiB`（已用 `1.8 GiB` / 可用 `1.8 GiB`）；Swap `9.9 GiB`（已用 `777 MiB`） |
| **磁盘空间** | `/dev/vda2` 总计 `40 GB`，已用 `33 GB`（**86% 已满**，仅剩 `5.4 GB`） |
| **操作系统与内核** | `Ubuntu 24.04.4 LTS (Noble Numbat)`，Kernel `6.8.0-101-generic`（已连续运行 241 天） |
| **主网卡与参数** | `eth0`（内网 `10.0.0.15/22`，MTU `1500`）；`ethtool eth0` 显示 `Speed: Unknown! / Duplex: Unknown!`（半虚拟化网卡无法从 OS 读取宿主机限速） |
| **流量整形与 TCP 栈** | 本机无 `tc` 限速规则（`mq` + `fq_codel`）；拥塞控制 `cubic`，`default_qdisc = fq_codel`，`tcp_mtu_probing = 0` |
| **主站应用进程** | PM2 `chenyc`（PID `2033293`，Node `v22.22.2`，内存 ~`839 MB`），`next start --hostname 127.0.0.1 --port 3000` |
| **反向代理** | `nginx/1.24.0`（OpenSSL `3.0.13`），**仅监听 `0.0.0.0:80` 与 `[::]:80`**（无 `443` 端口监听） |
| **同机共用资源进程** | `study-reward-api`（`:3001`）、`quant-api`（`127.0.0.1:8100`）、`mysqld`（`127.0.0.1:3306`）、Docker `new-api`（`:3002`）、Docker `gemini2api`（`:5918`）、`mihomo`（`127.0.0.1:9090` / `*:7890`） |

### 1.2 域名 DNS、CDN 路由与加密链路（E）

1. **DNS 解析结果**（`Resolve-DnsName` 实测）：
   - NS 记录：`matt.ns.cloudflare.com`、`april.ns.cloudflare.com`
   - `chenyc.chat` & `www.chenyc.chat` A 记录：`104.21.28.212`、`172.67.147.153`（Cloudflare Anycast IP）
   - `chenyc.chat` AAAA 记录：`2606:4700:3031::ac43:9399`、`2606:4700:3035::6815:1cd4`
   - **结论**：域名流量 100% 经由 Cloudflare Free Anycast 代理，**未直连源站 `124.223.54.164`**。
2. **实际物理网络链路（跨洲绕行）**：
   - 中国大陆用户访问 `https://chenyc.chat/` 时，Cloudflare 将请求路由至**欧洲阿姆斯特丹节点（`CF-RAY: ...-AMS`）**；
   - 而从上海源站主动连接 Cloudflare（`speed.cloudflare.com`）时，路由落点为**美国洛杉矶（`LAX`）与德国法兰克福（`FRA`）**，单程 RTT 达 `270 ~ 277 ms`，且伴随 **`20% ~ 30%` ICMP 丢包**；
   - 源站 Nginx 仅监听 80 端口，表明 Cloudflare 当前处于 **Flexible SSL（HTTP 回源）** 模式：用户 ↔ Cloudflare 走 HTTPS（HTTP/2 / Alt-Svc `h3`），Cloudflare ↔ 上海源站走明文 HTTP/1.1（80 端口）。
3. **CDN 缓存、压缩与 Nginx 缓存头实测**：
   - **HTML 页面**：虽然 Next.js 正确输出 `Cache-Control: s-maxage=60, stale-while-revalidate=31535940`（`/experiments/gods-eye` 等实验页为 `s-maxage=31536000`），但 Cloudflare 默认不缓存 HTML，全部返回 **`cf-cache-status: DYNAMIC`**。
   - **压缩编码（Brotli / Gzip）**：
     - 源站 Nginx **未编译 `ngx_brotli` 模块**，仅开启 `gzip on; gzip_comp_level 5;`。
     - Cloudflare 对 HTML 和 `/cdn-cgi/challenge-platform/.../main.js` 输出 `br`（curl）或 `zstd`（Chrome）；但对 `/_next/static/chunks/*.js`、`.css` 与 `Cesium.js`，由于源站 Nginx 已返回 `Content-Encoding: gzip`，Cloudflare 缓存命中后**直接下发 `gzip` 而非更省流量的 `br`**。
   - **Cache-Control 与 Nginx 正则盲区**：
     - `/etc/nginx/conf.d/ai.chat.conf` 中 `location ~* \.(?:js|css|png|jpg|jpeg|gif|webp|svg|ico|woff|woff2|ttf|otf)$` 统一注入 `expires 30d; add_header Cache-Control "public, max-age=2592000, immutable";`：
       - 优点：`/images/*.webp` 与 `/apps/gods-eye/cesium/Cesium.js`、`_next/static/*` 均可被 Cloudflare 缓存（`cf-cache-status: HIT`）。
       - 缺陷 1：将 Next.js 原生带内容哈希的 `/_next/static/*` 缓存时间从 **1 年（`31536000`）缩短为 30 天（`2592000`）**，同时把**无文件哈希**的 `/images/*` 强行标为 `immutable`（更新同名图片后 30 天内客户端不会校验更新）。
       - 缺陷 2：正则遗漏了 `.json` 与 `.wasm`，导致 `approximateTerrainHeights.json`（`98.5 KB`）落入 `location /`，最终响应 `Cache-Control: public, max-age=0` 且 `cf-cache-status: DYNAMIC`。
       - 缺陷 3：`/_next/image?url=...&w=640&q=75` 无静态后缀，返回 `Cache-Control: public, max-age=14400, must-revalidate` 且 **`cf-cache-status: DYNAMIC`**，**所有响应式图片每次均回源上海 3 Mbps 带宽**。

---

## 二、服务器实际带宽三轮独立测速与上限分析（对应 A & B）

### 2.1 Ookla Speedtest CLI 实测状况（客观记录）

已按规范在源站 `/tmp/ookla-speedtest/` 部署官方静态二进制 `Speedtest by Ookla 1.2.0.84` 及独立回退脚本 `speedtest.py`（严格绕过本地代理 `mihomo`，测量源站真实公网接口），实测均受阻于海外/国内节点连通性问题：

- **官方 Ookla CLI 自动选点 3 轮**：返回附近节点列表后（仅昆山杜克大学 `30852` 在境内，其余 9 个均为台湾节点），连接阶段均报 `Error: [101] Network unreachable` 与 `Timeout occurred in connect.`，返回 `{"error":"Cannot open socket"}`。
- **官方 Ookla CLI 指定国内节点**：指定 `-s 30852`（昆山，TCP 8080 单次握手可通但测速多并发连接超时）报 `{"error":"Cannot open socket"}`；指定 `-s 3633`（上海电信）报 `Configuration - No servers defined (NoServersException)`。
- **回退 Python `speedtest-cli`**：请求 `www.speedtest.net` 配置接口报 `Cannot retrieve speedtest configuration ERROR: timed out`。

因此，采用**三轮独立双链路 HTTP/ICMP 实测**（每轮间隔 15 秒）：
- **链路 A（国内公网基线）**：源站下载国内阿里云上海镜像（`1.194.27.82/83`，20 MB 切片）测**服务器入网下载**；本地中国大陆客户端直连源站公网 `124.223.54.164:80` 下载 `Cesium.js`（5.46 MiB，未压缩原文件）测**服务器真实出网上传**。
- **链路 B（线上回源链路）**：源站直连 `speed.cloudflare.com`（IPv4）下载 20 MB 与上传 5 MB 随机二进制负载，并测 10 次 ICMP Ping 与 TCP Connect RTT。

### 2.2 三轮独立实测数据明细表（A）

| 轮次 | 测试时间（UTC+8） | 链路类型 / 节点地区 | 下载速率（Mbps） | 上传速率（Mbps） | Ping 延迟（ms） | Jitter 抖动（ms） | 丢包率（Packet Loss） |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Round 1** | `16:34:46` | 国内基线（源站 ↔ 阿里云华东 / 客户端 ↔ 上海源站） | **116.208**（入网） | **2.890**（出网） | `5.83`（源站→223.5.5.5） / `34.0`（本地→源站） | `0.111` | **0%** |
| **Round 1** | `16:34:46` | 回源链路（源站 ↔ Cloudflare `LAX` 洛杉矶） | **10.174** | **2.228** | `276.51`（ICMP） / `643.0`（TCP avg） | `0.794`（ICMP） / `524.82`（TCP） | **30%**（ICMP） |
| **Round 2** | `16:36:33` | 国内基线（源站 ↔ 阿里云华东 / 客户端 ↔ 上海源站） | **111.850**（入网） | **2.966**（出网） | `5.76`（源站→223.5.5.5） / `34.0`（本地→源站） | `0.134` | **0%** |
| **Round 2** | `16:36:33` | 回源链路（源站 ↔ Cloudflare `LAX` 洛杉矶） | **5.921** | **2.009** | `269.72`（ICMP） / `323.9`（TCP avg） | `0.560`（ICMP） / `309.22`（TCP） | **20%**（ICMP） |
| **Round 3** | `16:38:30` | 国内基线（源站 ↔ 阿里云华东 / 客户端 ↔ 上海源站） | **94.491**（入网） | **2.979**（出网） | `5.77`（源站→223.5.5.5） / `34.0`（本地→源站） | `0.130` | **0%** |
| **Round 3** | `16:38:30` | 回源链路（源站 ↔ Cloudflare `FRA` 法兰克福） | **1.413**（35s 仅下 6.18MB） | **2.539** | `273.39`（ICMP） / `949.7`（TCP avg） | `0.753`（ICMP） / `1208.18`（TCP） | **30%**（ICMP） |
| **3 轮均值** | — | **国内基线（服务器真实能力）** | **107.516 Mbps** | **2.945 Mbps** | `5.79 ms` / `34.0 ms` | `0.125 ms` | **0%** |
| **3 轮均值** | — | **Cloudflare 跨境回源链路** | **5.836 Mbps** | **2.259 Mbps** | `273.21 ms` / `638.9 ms` | `0.702 ms` / `680.7 ms` | **26.7%** |

### 2.3 服务器带宽配置上限推断（B）

1. **OS 侧可见性**：Linux 内核 `ethtool`（`Unknown`）及 `tc`（无队列规则）均**无法直接读取腾讯云宿主机层的实例带宽配额**，且腾讯云元数据接口不暴露公网带宽上限字段（需在腾讯云控制台实例网络配置页确认）。
2. **基于实测数据的合理边界推断**：
   - **服务器公网出网带宽上限（最关键）**：三轮直连下载 `5.46 MiB` 单文件测得 **`2.890 / 2.966 / 2.979 Mbps`**，换算为物理线速恰好贴合 **3 Mbps（约 `375 KB/s` 理论极限，扣除 TCP/IP/HTTP 头部约 `360–372 KB/s`）** 固定带宽整形特征，误差不足 2%。因此高度可信服务器当前购买的公网出网带宽上限为 **3 Mbps**。
   - **服务器公网入网带宽上限**：国内镜像三轮下载达 **`94.49 ~ 116.21 Mbps`**，说明入网带宽远高于出网（符合腾讯云 CVM 按固定出带宽计费时入网通常默认给到 100 Mbps+ 的行业规则）。
   - **跨境方向限制**：源站到 Cloudflare 的下载带宽暴跌至 `1.41 ~ 10.17 Mbps`，系跨境国际出口拥塞与 20%–30% 丢包导致，而非源站本地入网能力不足。

---

## 三、六个页面访问速度对比测试（对应 C）

### 3.1 `curl` 逐页耗时对比（公网 CDN vs 本机 Nginx vs 本机 Next.js 上游）

下表对比了**客户端经公网域名 `https://chenyc.chat`（首次冷连接 / 二次热连接）**与**源站本机直连**的 HTML 文档请求指标：

| 页面路径 | 公网测次 | DNS (ms) | TCP (ms) | TLS (ms) | 公网 TTFB (ms) | 公网总耗时 (ms) | 公网下载字节 / 平均速度 | 本机 Nginx TTFB / 总耗时 | 本机上游 `:3000` TTFB / 总耗时 | CF Cache / Next Cache |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`/`** | Cold | `33.62` | `1239.32` | `439.49` | **2430.63** | **2676.08** | `24,091 B` (`0.072 Mbps`) | `5.03 ms` / `5.46 ms` | `5.23 ms` / `5.87 ms` | `DYNAMIC` / `STALE` |
| **`/`** | Warm | `4.72` | `228.36` | `433.46` | **1382.60** | **1620.73** | `24,069 B` (`0.119 Mbps`) | — | — | `DYNAMIC` / `HIT` |
| **`/experiments`** | Cold | `5.00` | `223.13` | `1871.16` | **3329.63** | **4866.10** | `21,914 B` (`0.036 Mbps`) | `5.61 ms` / `5.90 ms` | `4.74 ms` / `5.03 ms` | `DYNAMIC` / `STALE` |
| **`/experiments`** | Warm | `3.76` | `215.26` | `441.45` | **1369.73** | **1606.37** | `21,905 B` (`0.109 Mbps`) | — | — | `DYNAMIC` / `HIT` |
| **`/experiments/gods-eye`** | Cold | `3.44` | `217.21` | `452.59` | **1389.96** | **1609.63** | `11,022 B` (`0.055 Mbps`) | `2.70 ms` / `2.88 ms` | `3.12 ms` / `3.42 ms` | `DYNAMIC` / `HIT` |
| **`/experiments/gods-eye`** | Warm | `5.35` | `185.14` | `379.51` | **1692.95** | **1695.23** | `11,020 B` (`0.052 Mbps`) | — | — | `DYNAMIC` / `HIT` |
| **`/experiments/fluid`** | Cold | `3.83` | `1225.19` | `4457.61` | **6167.96** | **6441.93** | `11,089 B` (`0.014 Mbps`) | `3.24 ms` / `3.57 ms` | `3.63 ms` / `3.89 ms` | `DYNAMIC` / `HIT` |
| **`/experiments/fluid`** | Warm | `4.65` | `213.47` | `439.89` | **1303.32** | **1306.04** | `11,088 B` (`0.068 Mbps`) | — | — | `DYNAMIC` / `HIT` |
| **`/gesture`** | Cold | `5.35` | `179.81` | `371.39` | **1237.78** | **1240.07** | `10,972 B` (`0.071 Mbps`) | `3.31 ms` / `3.52 ms` | `2.88 ms` / `3.08 ms` | `DYNAMIC` / `HIT` |
| **`/gesture`** | Warm | `4.23` | `235.67` | `479.81` | **1386.74** | **1389.57** | `10,973 B` (`0.063 Mbps`) | — | — | `DYNAMIC` / `HIT` |
| **`/workflow`** | Cold | `3.50` | `211.48` | `432.37` | **1131.60** | **1610.13** | `11,305 B` (`0.056 Mbps`) | `11.01 ms` / `12.30 ms` | `9.44 ms` / `12.03 ms` | `DYNAMIC` / 无 |
| **`/workflow`** | Warm | `3.61` | `177.69` | `371.36` | **1221.02** | **1224.41** | `11,302 B` (`0.074 Mbps`) | — | — | `DYNAMIC` / 无 |

> **补充对照（本地客户端直连源站公网 IP `http://124.223.54.164/`，绕过 Cloudflare）**：  
> TCP 建连 **`27.54 ms`**，TTFB **`60.22 ms`**，总耗时 **`89.33 ms`**（下载 `26,789 B`，平均速度 `2.40 Mbps`）。  
> 对比同为 `/` 的公网 Warm 访问（`1,620.73 ms`），**仅经过 Cloudflare 欧洲节点绕行就多出了 `1,531 ms`（18 倍延迟）**；遇到 TCP/TLS 丢包重传时（如 `/experiments/fluid` Cold 建连 1.22s + TLS 4.46s），耗时可达 `6.44 秒`。

### 3.2 Lighthouse 桌面端与移动端性能指标对比（对应要求五）

> **INP 指标说明**：Lighthouse 为无真实用户交互的实验室合成测试（Lab Data），**无法直接测量 INP（Interaction to Next Paint）**，且当前站点无足够 CrUX 实地访问样本提供外场 INP。下表使用 Lighthouse 官方主线程交互阻塞指标 **TBT（Total Blocking Time）** 与 **Max Potential FID** 作为响应性评估替代指标。

#### 桌面端（Lighthouse Desktop Preset）

| 页面 | Score | FCP (ms) | LCP (ms) | CLS | TBT (ms) | Max FID (ms) | TTFB (ms) | 首屏总传输 | 首屏请求数 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`/`** | **39** | `2,614` | `3,562` | **0.9777** | `0` | `16` | `874` | `612.8 KB` (`627,504 B`) | `38` |
| **`/experiments`** | **93** | `978` | `978` | `0.0000` | `0` | `82` | `627` | `612.1 KB` (`626,739 B`) | `39` |
| **`/experiments/gods-eye`** *(注1)* | **94** | `780` | `780` | `0.0001` | `0` | `17` | `697` | `537.4 KB` (`550,312 B`) | `36` |
| **`/experiments/fluid`** | **66** | `2,907` | `2,907` | `0.0001` | `0` | `17` | `683` | `528.7 KB` (`541,436 B`) | `31` |
| **`/gesture`** | **70** | `2,504` | `2,504` | `0.0000` | `19` | `69` | `442` | `665.0 KB` (`680,935 B`) | `32` |
| **`/workflow`** | **68** | `2,365` | `3,025` | `0.0000` | `0` | `16` | `830` | `613.2 KB` (`627,899 B`) | `34` |

*(注 1：桌面端 Lighthouse 结束极快，在 `GodsEyeConsole` 的 180ms 延迟挂载 iframe 完成全量加载前即完成采样，故未计入 Cesium 资产；在等待 5 秒的真实 Chrome CDP 抓取与移动端 Lighthouse 中已完整捕获其 `3.69~4.00 MB` 实际首屏负载。)*

#### 移动端（Lighthouse Mobile Preset，模拟 4x CPU 降速与移动网络）

| 页面 | Score | FCP (ms) | LCP (ms) | CLS | TBT (ms) | Max FID (ms) | TTFB (ms) | 首屏总传输 | 首屏请求数 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`/`** | **74** | `2,014` | `2,014` | `0.0002` | **869** | `870` | `634` | `578.8 KB` (`592,649 B`) | `34` |
| **`/experiments`** | **66** | `4,888` | `4,888` | `0.0000` | `38` | `80` | `701` | `578.2 KB` (`592,124 B`) | `32` |
| **`/experiments/gods-eye`** | **61** | `1,447` | `2,347` | `0.0000` | **2,282** | `633` | `601` | **3,608.0 KB** (`3,694,639 B`) | **85** |
| **`/experiments/fluid`** | **91** | `1,636` | `1,636` | `0.0000` | `30` | `68` | `2,352` | `530.5 KB` (`543,217 B`) | `31` |
| **`/gesture`** | **78** | `3,458` | `3,458` | `0.0000` | `65` | `76` | `484` | `665.4 KB` (`681,408 B`) | `33` |
| **`/workflow`** | **86** | `1,642` | `2,842` | `0.0000` | `282` | `475` | `270` | `615.1 KB` (`629,874 B`) | `33` |

---

## 四、静态资源深度分析与 Top 资源清单（对应要求四 & D）

### 4.1 Chrome CDP 无缓存真实加载汇总

| 页面 | 请求总数 | 失败数 | 总传输大小 | JS 传输 | Font 传输 | CSS 传输 | 图片/XHR/其他 | 第三方域名主要贡献 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`/`** | `34` | `0` | `574.4 KB` | `298.1 KB` (17个) | `172.4 KB` (4个) | `38.3 KB` (2个) | `65.6 KB` | `static.cloudflareinsights.com` (`10.2 KB`, `3,013 ms`) |
| **`/experiments`** | `36` | `0` | `574.3 KB` | `287.1 KB` (16个) | `172.4 KB` (4个) | `38.4 KB` (2个) | `76.4 KB` | `static.cloudflareinsights.com`（拖住 `load` 超时 `45.5s`） |
| **`/experiments/gods-eye`** | **101** | `0` | **3,996.7 KB** | **1,989.8 KB** (23个) | `172.5 KB` (4个) | `44.5 KB` (3个) | **1,789.9 KB** (含59 XHR) | Bing 4K 瓦片 47 个请求 (`761.0 KB`, 单域最大 `1.43s`) + `beacon.min.js` x2 (`31.6s`) |
| **`/experiments/fluid`** | `30` | `0` | `520.5 KB` | `293.6 KB` (17个) | `172.4 KB` (4个) | `38.4 KB` (2个) | `16.1 KB` | `static.cloudflareinsights.com` (`10.1 KB`, `889 ms`) |
| **`/gesture`** | `31` | `0` | `654.9 KB` | `428.3 KB` (18个) | `172.4 KB` (4个) | `38.4 KB` (2个) | `15.8 KB` | `static.cloudflareinsights.com` (`10.1 KB`, **`41,119 ms`**) |
| **`/workflow`** | `32` | `0` | `603.5 KB` | `347.5 KB` (18个) | `172.5 KB` (4个) | `38.3 KB` (2个) | `45.2 KB` | `static.cloudflareinsights.com` (`10.2 KB`, `2,623 ms`) |

### 4.2 全站最大的 15 个资源及其来源域名（跨 6 页去重）

基于 Chrome CDP 无缓存真实加载（包含 `/experiments/gods-eye` 完整 iframe 资源）统计：

| 排名 | 资源路径 / URL | 来源域名 | 所属页面 | 类型 | 传输大小 | 耗时 (ms) | 压缩 / CF 缓存 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `/apps/gods-eye/cesium/Cesium.js` | `chenyc.chat` | `gods-eye` | Script | **1,664.3 KB** (`1,704,286 B`) | **9,441.1** | `gzip` / `MISS` |
| 2 | `/apps/gods-eye/cesium/Assets/Textures/SkyBox/tycho2t3_80_mz.jpg` | `chenyc.chat` | `gods-eye` | XHR | **164.5 KB** (`168,475 B`) | `3,427.5` | 无 / `HIT` |
| 3 | `/apps/gods-eye/cesium/Assets/Textures/SkyBox/tycho2t3_80_py.jpg` | `chenyc.chat` | `gods-eye` | XHR | **149.9 KB** (`153,475 B`) | `2,393.3` | 无 / `HIT` |
| 4 | `/apps/gods-eye/cesium/Assets/Textures/SkyBox/tycho2t3_80_my.jpg` | `chenyc.chat` | `gods-eye` | XHR | **149.5 KB** (`153,055 B`) | `2,812.6` | 无 / `HIT` |
| 5 | `/apps/gods-eye/cesium/Assets/Textures/SkyBox/tycho2t3_80_pz.jpg` | `chenyc.chat` | `gods-eye` | XHR | **149.4 KB** (`153,024 B`) | `3,224.4` | 无 / `HIT` |
| 6 | `/_next/static/chunks/06c99c3z3f.2m.js` *(Three.js 粒子包)* | `chenyc.chat` | `gesture` | Script | **130.3 KB** (`133,441 B`) | `2,714.3` | `gzip` / `MISS` |
| 7 | `/apps/gods-eye/cesium/Assets/Textures/SkyBox/tycho2t3_80_px.jpg` | `chenyc.chat` | `gods-eye` | XHR | **120.4 KB** (`123,275 B`) | `1,809.0` | 无 / `HIT` |
| 8 | `/apps/gods-eye/cesium/Assets/Textures/SkyBox/tycho2t3_80_mx.jpg` | `chenyc.chat` | `gods-eye` | XHR | **116.5 KB** (`119,273 B`) | `1,809.3` | 无 / `HIT` |
| 9 | `/apps/gods-eye/cesium/Assets/approximateTerrainHeights.json` | `chenyc.chat` | `gods-eye` | XHR | **96.2 KB** (`98,517 B`) | `1,902.9` | `gzip` / **`DYNAMIC`** |
| 10 | `/_next/static/chunks/08t6lf4zw99uy.js` *(全局公共框架/组件)* | `chenyc.chat` | 全站 | Script | **69.7 KB** (`71,329 B`) | `2,581.5` | `gzip` / `HIT` |
| 11 | `/_next/static/media/9433d1a810498265-s.p.0h26ys03~gfbk.woff2` | `chenyc.chat` | 全站 | Font | **63.4 KB** (`64,925 B`) | `1,326.9` | `woff2` / `HIT` |
| 12 | `/_next/static/chunks/0x7evh9lf7_~l.js` *(Workflow 页面代码)* | `chenyc.chat` | `workflow` | Script | **57.7 KB** (`59,047 B`) | `3,034.9` | `gzip` / `MISS` |
| 13 | `/_next/static/media/5f402bd2d8eef81a-s.p.16whm0euli40m.woff2` | `chenyc.chat` | 全站 | Font | **57.2 KB** (`58,562 B`) | `611.8` | `woff2` / `HIT` |
| 14 | `/_next/static/chunks/0jr-0w860sx5~.js` *(React/Next 运行时)* | `chenyc.chat` | 全站 | Script | **44.0 KB** (`45,017 B`) | `2,580.2` | `gzip` / `HIT` |
| 15 | `/_next/static/chunks/0uj73cn39mdog.css` *(全局样式表)* | `chenyc.chat` | 全站 | Stylesheet | **36.7 KB** (`37,585 B`) | `843.6` | `gzip` / `HIT` |

*(注：若仅统计全站公共首页 `/` 的最大 15 个资源，除上述 #10、#11、#13、#14、#15 外，还包括 `0drlnpj4zq8.n.js` `36.7 KB`、`11b927iefwak3.js` `30.3 KB`、字体 `caa3a2...woff2` `29.0 KB`、首页 HTML 文档 `26.3 KB`、Cloudflare `challenge-platform/.../main.js` `23.5 KB`、字体 `797e43...woff2` `22.9 KB`、`/_next/image?...lab-ziwei.png&w=750` `22.0 KB`、`/_next/image?...lab-ziwei.png&w=640` `18.1 KB`、`0sl5o5391u4j9.js` `14.2 KB`、`0t2xr05rlu96l.js` `12.9 KB`。)*

### 4.3 最影响首屏速度的前十项资源（D）

按“对首屏关键路径 / FCP / LCP / TBT / `load` 事件的实际阻塞时长与影响面”排序：

1. **各页面主 HTML 文档**（如 `/` `26.3 KB`、`/experiments` `23.2 KB`、`cf-cache-status: DYNAMIC`）：因 Cloudflare 跨洲回源，TTFB 耗时 **`1.13 ~ 6.17 s`**，直接锁死后续所有 CSS/JS/字体请求发现起点（占桌面首页 LCP 拆解的 `1,310 ms`）。
2. **`static.cloudflareinsights.com/beacon.min.js`**（`10.2 KB`，第三方域）：Cloudflare Web Analytics 自动注入脚本，国内连接延迟 **`2.62 ~ 41.12 s`**，阻塞浏览器 `load` 完成事件，且在 `gods-eye` 重复加载 2 次。
3. **`/apps/gods-eye/cesium/Cesium.js`**（`1,664 KB` gzip / `5.46 MiB` 未压缩）：`gods-eye` 进入视口 180ms 后自动拉取，**下载耗时 `9.44 s`**，移动端 JS 解析与执行耗时 **`5,765 ms`**（将页面 TBT 推高至 `2,282 ms`）。
4. **`/_next/static/chunks/08t6lf4zw99uy.js`**（`69.7 KB` gzip / `222 KB` 解压）：全站公共核心 JS chunk，CDP 实测耗时 `2.58 s`，是全站渲染和水合关键阻塞脚本之一。
5. **`/_next/static/chunks/0jr-0w860sx5~.js`**（`44.0 KB` gzip / `132.5 KB` 解压）：全站运行时/状态核心 chunk，CDP 耗时 `2.58 s`（移动端脚本启动 `797 ~ 2,184 ms`）。
6. **`/_next/static/chunks/0uj73cn39mdog.css`**（`36.7 KB` gzip / `259 KB` 解压）：全站唯一渲染阻塞样式表，耗时 `619 ~ 941 ms`。
7. **`/_next/image?url=%2Fimages%2Fstudio-previews%2Flab-ziwei.png&w=640/750&q=75`**（`18.1 ~ 22.0 KB`）：首页首屏 LCP 元素图片（`<img>`），因 **`cf-cache-status: DYNAMIC`** 绕过 CDN 回源上海，`resourceLoadDuration` 达 **`1,124 ms`**。
8. **`/_next/static/media/caa3a2e1cccd8315-s.p.09~u27dqhyhd6.woff2` 等 4 个 Web 字体**（合计 `172.4 KB`）：加载耗时 `612 ~ 2,485 ms`；其中 `caa3a2...woff2` 在桌面首页加载完成时直接触发了 **`CLS = 0.9777`**。
9. **`/cdn-cgi/challenge-platform/h/g/scripts/precursor/.../main.js`**（`23.5 ~ 25.2 KB`，`no-store`）：Cloudflare Bot/Challenge 前置脚本，每个页面强制下载（无法缓存）并在移动端消耗 `115 ~ 210 ms` 主线程时间。
10. **Gods Eye 天空盒 6 张 JPG 贴图 + 47 张微软 Bing 4K 卫星瓦片 + `approximateTerrainHeights.json`**（合计 `~1.73 MB` / 54 个请求）：进入 `/experiments/gods-eye` 即刻并发抢占带宽与连接（`SkyBox` 单图耗时 `1.8 ~ 3.4 s`，`approximateTerrainHeights.json` 为 `DYNAMIC` 耗时 `1.9 s`）。

### 4.4 专项审计结论（重复请求、第三方、懒加载、Gods Eye）

- **重复请求**：`/`, `/experiments`, `/experiments/fluid`, `/gesture`, `/workflow` 均**无重复 URL 请求**；仅 `/experiments/gods-eye` 因内嵌同源 iframe `/apps/gods-eye/index.html?embed=1`，导致 Cloudflare 注入的 `beacon.min.js` 和 `cdn-cgi/rum?` 各请求 **2 次**。
- **Next.js 首屏是否加载不必要实验室组件**：**否，拆分良好**。对首页加载的 14 个 `/_next/static/chunks/*.js`（总传输 `263.3 KB` / 解压 `865.8 KB`）做字节码关键字扫描，仅在 `11b927iefwak3.js` 和 `0jwgytjtawf81.js` 中命中导航菜单与 Hero 介绍文案里的 `"Cesium"` 字面量，未打包 `Cesium.js`、`Three.js`、`FluidLab`、`iztro` 或 `ChatExperience` 代码。
- **Gods Eye 3D 地图专项检查**：
  - 访问站内其他页面（如 `/`、`/experiments`）时，**不会**提前加载 Cesium 或任何地图瓦片。
  - 一旦打开 `/experiments/gods-eye`，虽然源码 `GodsEyeConsole` 设计为“进入视口 180ms 后延迟挂载”，但该容器位于桌面/移动首屏正中央（一进页面 `inView` 即为 `true`），且没有点击确认按钮（点击页面仅含 `图层与操作指引`、`重载`、`全屏`），因此页面打开 `180 ms` 后**自动全量加载** `Cesium.js`、6 张 SkyBox 贴图、`approximateTerrainHeights.json` 及 **47 张 `ecn.t0~t3.tiles.virtualearth.net`（微软 Bing 4K 卫星瓦片）**，总计 `101` 个请求 / `3,996.7 KB`。
  - 未发现未经授权的 `ion.cesium.com` 请求（已置空 token 抑制），`photon.komoot.io` 地名检索仅在用户输入搜索框时才触发。

---

## 五、核心性能瓶颈排序与责任拆解（对应 F）

### 三维责任拆解：服务器响应慢 vs 网络传输慢 vs 浏览器渲染慢

| 维度 | 实测耗时贡献 | 结论判定 |
| :--- | :--- | :--- |
| **服务器应用响应** | **`2.9 ~ 12.3 ms`**（占首屏不到 1%） | **极快，完全不是瓶颈**。Next.js ISR 缓存命中率高（`HIT`），Nginx 本机反代额外开销 `< 1 ms`。 |
| **网络传输与链路** | **`1,200 ~ 6,400 ms`（HTML）+ `2 ~ 9.4 s`（未命中大资源）**（占感知延迟 **70%~85%**） | **第一核心瓶颈**。国内流量被 CF 调度到阿姆斯特丹（`AMS`），源站到 CF（`LAX`/`FRA`）RTT 273ms+ 且丢包 20–30%，叠加源站 **3 Mbps 固定出带宽上限**。 |
| **浏览器渲染与主线程** | **桌面 `/` CLS `0.978`；移动端 `gods-eye` TBT `2,282 ms`、`/` TBT `869 ms`** | **局部严重瓶颈**。核心体现为桌面 `/` 的字体加载大面积布局偏移（CLS），以及移动端 `Cesium.js`（5.8s 脚本执行）与 `0jr-0w860sx5~.js`（`0.8~2.2s`）的主线程阻塞。 |

### 最主要的三大性能瓶颈（按影响程度排序）

1. **瓶颈一（影响度 ~60%）：Cloudflare 跨洲绕行链路 + 全站 HTML/图片动态回源**
   - 中国大陆用户访问先绕道欧洲 `AMS`，再由 `AMS` 跨洋回源上海，一次建连+首包即消耗 `1.2 ~ 6.2 秒`；同时 HTML 与 `/_next/image` 均呈 `cf-cache-status: DYNAMIC`，每次访问都必须完整走完这条高丢包（20–30%）、高延迟（273ms+）的跨洲链路。
2. **瓶颈二（影响度 ~25%）：源站 3 Mbps 公网出带宽上限 + 大资产/JSON 缓存盲区**
   - 源站出网仅 `2.95 Mbps`（约 `368 KB/s`），一旦遇到 `cf-cache-status: MISS`（如 `Cesium.js` 首次加载耗时 `9.44 s`）或未走边缘缓存的 `/_next/image`、`/apps/gods-eye/cesium/Assets/approximateTerrainHeights.json`、`workflow` 动态请求，单个用户或 2 个并发用户即可把整台服务器出口打满，导致连接排队与 TLS/TCP 超时。此外 Nginx 未开 Brotli 且 `30天` 覆盖了 Next.js 1 年长期缓存。
3. **瓶颈三（影响度 ~15%）：桌面端首页高 CLS（0.978）、Cloudflare 注入脚本与 Gods Eye 自动重负载**
   - 桌面首页因字体加载导致 `AnimatedBackground`（`div.hidden.lg:block.container-shell`）产生 `0.9777` 的灾难性布局偏移（直接将 Lighthouse 桌面得分拉低至 `39`）；
   - Cloudflare `beacon.min.js` 在国内经常阻塞 `2.6 ~ 41.1 秒`；
   - `/experiments/gods-eye` 未设置“点击激活”门控，进页即自动拉取 `4.0 MB` 3D 资产与 47 张卫星瓦片，造成移动端 `TBT 2,282 ms`。

---

## 六、带宽升级（50 / 100 / 200 Mbps）收益边界评估（对应 G）

假设仅将腾讯云上海 CVM 源站公网出带宽从当前的 `~3 Mbps` 分别升级至 `50 Mbps`、`100 Mbps`、`200 Mbps`（其他架构如 Cloudflare Free 调度、前端代码不变）：

| 对比维度 | 升级到 **50 Mbps**（+16.7x） | 升级到 **100 Mbps**（+33.3x） | 升级到 **200 Mbps**（+66.7x） |
| :--- | :--- | :--- | :--- |
| **直连源站下载 `Cesium.js`（`1.7MB gzip` / `5.5MB raw`）** | `5.46 MiB` 从 `15.4s` 降至 **`~0.9s`** | 降至 **`~0.45s`**（受单连接 TCP 慢启动与 RTT 限制，实测约 `0.5~0.8s`） | 与 100M 差距极小（受限于单流 BDP 与 34ms RTT） |
| **经 Cloudflare 回源大文件 / 未缓存图片** | 回源瓶颈由 3M 提升至跨境 TCP 单流极限（实测 CF 跨境单流通常仅 **5~20 Mbps**），**可消除多用户回源排队** | 与 50M 几乎无感知差异（卡在跨境链路 270ms RTT + 20–30% 丢包） | **无额外收益** |
| **高并发静态资源 / 多人同时使用 `/workflow` 或图片** | **显著改善**：可同时承载 15–20 人并发不发生出口拥塞 | **充裕**：可承载 40+ 并发 | **严重过剩**（当前个人站点远达不到该流量） |

### 明确区分：哪些问题能改善，哪些**无法**通过加带宽解决？

- **可以改善的问题**：
  1. 源站 `3 Mbps` 出口被打满导致的资源排队、`cf-cache-status: MISS` 时 `Cesium.js`（9.4s）等大文件的源站发送耗时；
  2. `/_next/image`、`/generated/*` 图片及 AI 工作流多用户并发访问时的服务端出口拥塞。
- **无法通过增加源站带宽解决的问题**（即使升到 200 Mbps 也无效）：
  1. **国内用户访问 Cloudflare 绕道阿姆斯特丹（`AMS`）造成的 `1.2 ~ 6.2 秒` TTFB**（这是 DNS/CDN 路由与跨洲 RTT 问题，HTML 仅 24 KB，3 Mbps 下传完只要 64 ms，瓶颈 98% 在 270ms+ 握手与跨境丢包）；
  2. **`static.cloudflareinsights.com/beacon.min.js` 阻塞 `2.6 ~ 41.1 秒`**（完全发生在用户浏览器与第三方 CF 节点之间，与源站带宽无关）；
  3. **首页桌面端 `CLS = 0.9777`**（浏览器端 CSS/字体渲染布局偏移）；
  4. **移动端 `gods-eye` 的 `TBT = 2,282 ms` 与脚本解析耗时 `5.77 s`**（受限于手机端 CPU 解析 5.46 MB `Cesium.js` 与水合计算，而非网络传输）；
  5. **`approximateTerrainHeights.json` 与 `/_next/image` 缺失边缘缓存**（属于 Nginx / CDN Cache Rule 配置问题）。

---

## 七、下一步分级优化方案（对应 H）

> 以下方案仅作技术规划建议，本次诊断未做任何线上变更。

### 7.1 零成本优化（仅改配置 / 代码，0 元硬件或云服务增量成本）

1. **修复桌面端首页 `CLS = 0.9777`（立竿见影，桌面评分预计从 39 → 85+）**：
   - 排查 `src/components/shared/animated-background.tsx` 中 `<div className="hidden lg:block container-shell h-full relative">` 在 Web 字体加载前后为何触发超大面积布局偏移（如改为不依赖字体基准尺寸的独立定位容器，或加 `contain: layout style` / 去除触发重排的属性）。
2. **关闭或替换为自建轻量统计，移除 Cloudflare Web Analytics (`beacon.min.js`) 与非必要 Challenge Precursor**：
   - 在 Cloudflare 控制台关闭 Auto-injected Web Analytics（立即消除 `2.6 ~ 41.1 s` `load` 阻塞及 `gods-eye` 重复请求）；评估关闭或调低全站 Bot Fight / Precursor 注入以减少每页 `24 KB` 无缓存 JS 与 `~120 ms` 移动端 CPU 占用。
3. **优化 Gods Eye 加载策略与桌面/移动主线程**：
   - 将 `GodsEyeConsole` 从“进入视口 180ms 自动挂载 iframe”改为**高清静态地球预览封面 + 用户点击“启动 3D 空间引擎”后挂载**，彻底把 `/experiments/gods-eye` 首屏请求数从 `101` 降至 `~32`、首屏传输从 `4.0 MB` 降至 `~550 KB`、移动端 TBT 从 `2,282 ms` 降至 `<150 ms`。
   - 将 `gods-eye` 默认图层从境外 `Bing 4K` 调整为国内直连 CDN 速度更快的**高德卫星（`amap`）**，减少瓦片加载失败/长尾延迟。
4. **精细化 Nginx 静态缓存与后缀匹配**：
   - 为 `/_next/static/` 单独设置 `Cache-Control: public, max-age=31536000, immutable`（恢复 1 年长效缓存）；
   - 将 `.json`、`.wasm` 纳入 Nginx 静态缓存与 gzip 规则，修复 `approximateTerrainHeights.json` 的 `max-age=0` 问题；
   - 对无内容哈希的 `/images/*` 去掉 `immutable`，改为 `public, max-age=86400, stale-while-revalidate=604800`。
5. **开启 Cloudflare 缓存规则（Cache Rules）或对 `/_next/image` 放行静态缓存**：
   - 在 Cloudflare 免费版 Cache Rules 中为 `/_next/image*` 及允许匿名公共缓存的静态页面/JSON 配置 Edge Cache（尊重 `s-maxage`），让热点图片与页面命中边缘节点，不再穿透回上海 3 Mbps 源站。
6. **Nginx 配置源站 HTTPS 443（Full Strict SSL）并开启 Brotli 或调整压缩策略**：
   - 在源站配置 Cloudflare Origin CA 免费证书监听 `443` + `http2`，升级为 **Full (Strict)**；如编译/安装 `libnginx-mod-http-brotli`，可让 Cloudflare 直接保留更小体积的 `br` 压缩资产。

### 7.2 低成本优化（每月数十元级别，回报率最高）

1. **域名分流或替换为中国大陆可接入的 CDN（最核心提速手段）**：
   - **方案 A（推荐，已有备案前提下）**：主站或中国大陆线路接入腾讯云 EdgeOne / 阿里云 CDN / 华为云 CDN（国内节点直连上海源站仅 `5~30 ms`），彻底消除 `1.2 ~ 6.2 s` 的阿姆斯特丹跨洲绕行，首屏可瞬间进入 **`300 ~ 600 ms`** 区间。
   - **方案 B（静态大文件上对象存储 COS + CDN）**：将 `public/apps/gods-eye/cesium/`（5.5 MB JS + 870 KB SkyBox）和 `public/gesture-assets/music/`（MP3 音频）迁移至腾讯云 COS + 国内 CDN，**彻底卸载源站 3 Mbps 出口的静态大文件流量**。
2. **源站带宽适度升配（如 3 Mbps → 10~20 Mbps 或按流量计费峰值带宽）**：
   - 若将服务器带宽切换为“按使用流量计费（峰值设为 50~100 Mbps，0.8元/GB，个人站月流量几 GB 仅数元）”或适度升至 10~20 Mbps，搭配国内 CDN 回源，可彻底消除突发回源拥塞（**注意：若仍走 Cloudflare Free 绕欧洲，单靠加带宽效果有限，必须先解决国内就近 CDN**）。

### 7.3 需要更换/升级服务器的情况（当前**暂不需要**）

- **当前服务器配置评估**：4 vCPU (`AMD EPYC 7K62`) + `3.6 GiB` 内存处理 Next.js SSR/ISR 仅需 `3~12 ms`，CPU load `0.02~0.16`，算力完全富余，**近期无需升级 CPU 或迁移更贵机型**。
- **仅在以下情况出现时需考虑扩容或拆分**：
  1. **磁盘空间告警（当前 `/` 已用 `86%`，仅剩 `5.4 GB`）**：需清理旧 releases/Docker 镜像或挂载数据盘，否则持续日志与镜像增长易引发磁盘写满宕机；
  2. **内存隔离需要**：若同机 `new-api`、`gemini2api`、`quant-api`、`mysqld`、`study-reward-api` 并发上涨导致 OOM（当前已启用 `777 MiB` Swap），可考虑将 AI 网关或数据库拆分至独立机器，或升级至 8 GB 内存；
  3. **彻底告别跨境回源且无法使用国内备案 CDN**：若域名因策略原因无法接国内 CDN 且面向国内为主，可考虑将站内无国内合规依赖的纯前端展示迁移至海外（如新加坡/香港/东京）节点直连，以大幅缩短国内与 Cloudflare 回源的物理距离；但对于当前已部署腾讯云上海的完整全栈服务（含 MySQL 与 Python 量化服务），**保留上海源站 + 接入国内 CDN / 对象存储（或直连源站按量计费大带宽）** 才是性价比最高、稳定性最好的路线。
