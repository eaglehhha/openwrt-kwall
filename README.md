# KWall (`openwrt-kwall`)

面向现代 OpenWrt 22.03+ / Kwrt 深度重构的高性能透明代理客户端与服务端套件，采用 **纯 `fw4 / nftables` 单一原子防火墙数据面**、**纯 `Sing-Box 1.14+`（`sing-box-extended`）单核现代协议架构** 与 **OpenWrt 原生 `procd` 进程监管体系**，兼顾小内存硬路由运行安全、千兆硬件加速分流与零断流热更新体验。

本仓库由两个协同维护的软件包组成：

* **`luci-app-kwall`**：按需懒加载 LuCI 控制面板、现代协议订阅与配置转换引擎、四级零断流自适应热生效管线、`fw4 / nftables` 原子透明转发脚本与原生 `procd` 守护启动器。
* **`sing-box-extended`**：针对路由器闪存与内存深度裁剪的 `shtorm-7/sing-box-extended` 核心软件包，内置 `kwall_slim` 编译标签精简补丁与前端能力双向感知机制。

> **项目渊源与独立维护声明**：本项目基于 [Openwrt-Passwall/openwrt-passwall](https://github.com/Openwrt-Passwall/openwrt-passwall)（`GPL-3.0`）与 [shtorm-7/sing-box-extended](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Fshtorm-7%2Fsing-box-extended)（`GPL-3.0-or-later`）深度重构与二次开发，由 **kiddin9（Kwrt / [openwrt.ai](https://www.google.com/search?q=https%3A%2F%2Fopenwrt.ai%2F)）** 独立维护，与上游项目无隶属关系；相关问题与建议请在本仓库或 Kwrt 社区反馈。

## 一、 100% 独立命名空间与零冲突隔离

KWall 从软件包层到 Linux 内核网络栈均采用 **100% 独立命名空间**，不包含任何读取、修改或接管其他代理组件配置的逻辑，可在同一固件内与其他网络服务无冲突并存：

| 隔离维度 | KWall 独立命名空间 | 架构说明 |
| :--- | :--- | :--- |
| **软件包与权限** | `luci-app-kwall` / `luci-i18n-kwall-zh-cn` / `sing-box-extended` | 独立软件包名、菜单路由（`admin/services/kwall`）、`rpcd` ACL 与 `PROVIDES:=sing-box` |
| **UCI 与运行目录** | `/etc/config/kwall`、`kwall_server`、`/etc/kwall/*`、`/usr/share/kwall/*` | 24 行极简 `0_default_config` + 代码动态物化默认分流；高频测速、落地地区与运行态快照全量驻留 `/tmp/etc/kwall*` 内存盘，零闪存磨损 |
| **LuCI 模块与静态资源** | `luci.kwall.*`、`/luci-static/resources/view/kwall/*` | 1 个轻量路由入口 + 按需懒加载业务子控制器（`ctrl_*`），静态 JS/CSS 携带版本指纹强缓存 |
| **防火墙表 / 集合 / 链** | `nftables` `inet kwall` 表、`kwl_*` 集合、`KWL_*` 链、`/var/etc/kwall.include` | 纯 `fw4` 原生原子事务加载，彻底摒弃 `fw3 / iptables / ipset` 历史包袱 |
| **内核路由表 / 正交标记 / 组** | TProxy `table 998`、TUN `kwl-tun` (`table 106`)、`0x4b000031` / `0x4b000032`（掩码 `0xff0000ff`）、`DIRECT_GID=9922` | 首尾双字节正交 `fwmark`（完整保留中间 16 位供 `mwan3` / SQM / QoS 复用不冲突），核心与并发测速进程通过内核 `skgid` 直连豁免 |
| **本地默认协同端口** | 外置 DNS `1253`、透明转发起点 `2041`、本地监听与 API 起点 `2070` / `2078` / `2090` / `29090` | 默认错开常见服务端口，支持运行时端口占用自动顺延探测与 `flock` 跨服务无竞态同步 |

## 二、 核心架构与工程特性

### 1. 纯 `fw4 / nftables` 原子数据面与硬件加速协同

* **国内直连满速卸载、代理流量精准旁路**：依托单一 `inet kwall` 表与动态 `nftset` 实现大陆与局域网网段内核直通，通过双向 `ct mark` 精准旁路 `fw4` Flowtable 软件/硬件卸载——国内直连流量跑满硬件加速，代理流量稳走内核栈不丢包，并内置 IPv6 与 WebRTC 防泄漏护栏。
* **`O(1)` 内核级设备访问控制**：摒弃高内存开销的多核心实例 ACL，统一收敛至 `nftables` 集合级设备策略（支持全屋默认接管下按设备黑名单内核直通、白名单代理、主机游戏高端口直通保 NAT1，以及局域网设备独立绑定简洁分流出口），`<30ms` 热生效，并自动预警非静态 DHCP 租约 IP 的漂移风险。

### 2. OpenWrt 原生 `procd` 进程监管与无打扰自愈生命周期

* **原生 `USE_PROCD=1` 守护监管**：彻底废除传统 Shell 轮询看门狗（`monitor.sh` / `start_daemon`）与定时强制重启任务，全面接入 OpenWrt 标准 `procd` 进程监管（`procd_exec.sh` 原位 `exec` 托管真实核心 PID、`respawn 3600 2 5` 自动拉起、`oom_score_adj -500` 护航与配置文件变更监听）。当 TUN 模式下核心意外崩溃被 `procd` 重拉时，启动器自动完成 `kwl-tun` 与 `table 106` 策略路由热恢复。
* **小内存硬路由自适应 `GOMEMLIMIT`**：仅对物理内存 `<= 512MB` 的硬路由按约 `45%` 物理内存动态注入 `96–240 MiB` Go 运行时软内存上限以规避突发连接触发 OOM；`> 512MB` 机型与软路由保持完全无限制，零 GC 吞吐损耗。
* **断电恢复静默归档**：通过 `shutdown()` 正常关机哨兵与 `/var/run` 单次启动标记精准区分“用户主动重启”与“意外断电/内核崩溃恢复”，异常断电自动恢复后静默归档至「事件账本」，不在日常首页反复弹窗打扰。

### 3. 四级零断流热生效与零重启 Debug 抓包

点击 **`[保存并应用]`**、快捷切点或开启排障抓包时，后台自动比对 `firewall_hash` 与 `topology_hash` 并路由至最小开销执行级：

| 生效级别 | 触发场景 | 耗时量级 | 底层执行动作与连接保活范围 |
| :--- | :--- | :--- | :--- |
| **Clash API 热切节点** | 切换主节点、默认出站或分流通道节点指向 | `~15ms` | 调用 Clash API 热切 Selector、自动触发 `POST /cache/fakeip/flush` 并仅清理旧代理连接，不重启核心、不刷防火墙、国内连接零断流 |
| **Clash API 热切日志** | 开启/停止 **10 分钟 Debug 抓包**、到期自动回落或导出诊断快照 | `<10ms` | 通过 Clash API `PATCH /configs` 动态热切运行中核心日志级别并同步落盘 `global.json`，开启与 10 分钟到期全程零重启、零断流 |
| **核心平滑热换 (`fast_core`)** | 修改节点参数、订阅、分流域名规则或单节点自定义域名黑白名单 | `~150–250ms` | 先经 `sing-box check` 预校验，在 `kwall_dnsmasq_sync.lock` 互斥锁下通过 `procd_hot_sync` 平滑更新守护清单、刷新 `.sig` 签名与动态 `nftset` 并 `SIGHUP` `dnsmasq`，免拆防火墙且保留 `.srs` 缓存 |
| **全量原子重建 (`full_reload`)** | 透明转发端口、静态 IP/CIDR 集合或 TUN/TProxy 模式变更 | 秒级原子切换 | 原子重建 `inet kwall` 表与核心实例；除显式清空缓存外全程保留 `singbox_global.db` 规则集缓存 |

### 4. 双模 DNS 分治、两级防呆 FakeDNS 与单套自定义规则双模闭环

* **双模最优 DNS 管线**：
  * **简洁分流模式**：采用 Sing-Box 1.14+ 原生 `evaluate + match_response (race: true) + route (speculative: true)` 并发解析与响应级国内 IP 二次兜底架构，单核内部完成未知域名解析与分流判定。
  * **单节点模式**：采用 `chinadns-ng` 双上游并发防污染，在将 DNS 响应返回给局域网客户端**之前**完成内核 `nftset` 原子写入，根除首包走错路由问题。
* **两级防呆 FakeDNS 控制**：收敛为 **「FakeDNS 总开关 + 绕过真实 IP 场景预设（游戏主机 / 网银支付 / STUN-WebRTC）」** 两级交互，取消易配错的逐条规则 FakeDNS 开关列；开启后代理通道自动启用 FakeIP 极速响应，直连规则、自定义直连域名及所选真实 IP 场景预设自动返回真实 IP。
* **一套自定义黑白名单贯通双模式**：自定义直连 / 代理 / 屏蔽规则（域名与 IP/CIDR）统一收敛在 **简洁分流（Simple Shunt）** 规则体系中维护，彻底消除两套割裂的自定义列表；切换至 **单节点模式** 时，底层自动按自上而下规则优先级编译复用同一套黑白名单——自动完成高特异性子域名代理提权（如父域直连、子域代理）、`chinadns-ng` `.sig` 签名热失效刷新、`nftables` 静态 IP 集合下发及 RFC1918 异地组网私网网段穿透，并与 `openwrt-adblock` 通过文件锁零竞态协同。
* **Server-First 协议免嗅探防卡顿**：针对非 UDP 入站采用逻辑复合规则精准豁免 `21 / 22 / 23 / 25 / 110 / 143 / 587 / 3306 / 5900` 等服务端先发包 TCP 端口的 300ms 嗅探等待，同时保留 `465 / 993 / 995` 隐式 TLS SNI 识别与高端口 BitTorrent L7 嗅探保护。

### 5. 二阶香港优先智能选点、6 类测速归因与 AI 落地防伪造

* **二阶零等待智能选点**：首次导入或无活动节点启动时，一阶通过 `DIRECT_GID` 非阻塞并发探测在亚秒级优先锁定最低延迟香港节点（自动过滤流量/到期信息卡并降权 `>=2x` 高倍率节点，回国模式自动优先大陆节点）；二阶由后台免打扰完成 HTTP 204 端到端校准（需同时快 `>=25ms` 且 `>=20%` 方可同区无感热切），杜绝中转“TCP 假活”与跨区乱跳。
* **6 类失败归因与内存新鲜度缓存**：测速失败自动归因为 **`DNS 失败`、`连接拒绝`、`TLS 握手失败`、`连接重置 / EOF`、`连接超时`、`HTTP 状态码异常`**，结果与新鲜度时间戳缓存在 `/tmp/etc/kwall/delays_cache.json`，刷新页面不丢失、不写闪存。
* **AI 优选池真实出口校验**：内置三级出口地理探针（`ipinfo.io` → `api.ip.sb` → `cloudflare/cdn-cgi/trace`），一键识别“备注标称美国/新加坡、实际出口落入香港/内地”的广播或伪造节点，自动将受限地区（`HK / MO / CN / RU / BY / IR / KP`）踢出 `AI 防封粘性池 (_ai_sticky)`。

### 6. 现代协议订阅清洗、节点锁参保护与无缝升级迁移

* **全格式万能导入与不安全旧协议自动拦截**：完整支持机场订阅 URL（`Clash.Meta → v2rayN → KWall` 多级 UA 自动协商）、客户端唤起链接（`clash://`、`sing-box://`、`mihomo://`、`v2rayng://`、`xray://`、`hiddify://`、`sub://`）、分享 URI、含 `proxy-providers` 的 Clash YAML、Surge `.conf`、Sing-Box JSON 及原生 Xray v25+/v26 JSON（含 `dialerProxy` 链式前置与 SIP003/SIP008 `shadow-tls` v3 自动转译）；同时在订阅与导入阶段自动剔除 `VMess alterId > 0`、Shadowsocks 非 AEAD 流密码、明文 TCP HTTP 伪装、外部 SIP003 混淆插件等不安全历史遗产。
* **订阅锁参保护（`user_edited`）与安全去重**：手动编辑订阅节点任意字段后自动生成原始快照（`sub_orig`）并锁定修改项，后续自动更新订阅不覆盖用户定制，且支持离线一键还原；指纹去重优先保留活跃订阅节点并自动迁移所有分流引用。
* **存量配置无感升级净化（`migrate_legacy_configs`）**：从旧版覆盖升级时自动清理存量 UCI 节点与全局配置中的废弃字段，并将历史 `rmux` 与旧版 `ShadowTLS` 配置平滑收敛至 `h2mux` 与 `ShadowTLS v3`。

## 三、 工作区导航与交互设计

全站保持 **「顶栏 5 大工作区 + 单排扁平子标签」** 两级结构（外加按需显隐的 **服务器端**），外层 100% 遵循原生 LuCI 容器语义，无缝适配 `vantage`、`bootstrap`、`argon`、`material` 等亮 / 暗色主题：

| 顶栏工作区 | 单排子标签 | 核心能力与交互体验 |
| :--- | :--- | :--- |
| **总览与基本设置** | `基本设置` / `智能优选` | 运行状态看板（核心物理内存 `VmRSS` 徽章、国内/海外连通测速、流媒体与 AI 平台解锁探测、实测落地 IP / 国旗 / ASN 回写、一键启停与 **⚡ 节点快捷切换**）；空库自动展开 **万能导入**；境内出海 / 海外回国场景切换 |
| **节点与订阅** | `订阅与概览` / `节点列表` | 订阅流量色阶进度条、到期预警、差异明细（`Δ 新增/更新/移除`）与订阅专属 DNS 隔离；地区与 AI 自动优选池实况看板及 **校验 AI 池真实出口**；Unicode 国旗安全省略号、6 类测速失败归因、锁参徽章、安全去重与侧滑快速编辑抽屉 |
| **分流与设备** | `分流规则` / `分流拓扑` / `设备访问控制` / `分流参数` / `规则集透视` / `规则库状态与更新` | 统一承载简洁分流与单节点复用的自定义黑白名单；两级防呆 **FakeDNS 总开关 + 真实 IP 场景预设**；可视化分流拓扑图；`O(1)` 设备访问控制与一键绑定静态 DHCP MAC；顶部 `<3ms` 静态分流推演；`.srs` 二进制规则集内容透视与远程规则库热更新 |
| **系统与高级** | `DNS 高级` / `转发配置` / `核心设置` / `系统与维护` | 动态推导 **当前 DNS 查询路径**、双通道 **一键实测优选 DNS**、免重启刷新 DNS/FakeIP 缓存与外置 DNS 协同端口（`127.0.0.1:1253`）；默认展开 **端口与基础 DNS**、统一收口透明转发端口、唯一权威 **禁用代理 QUIC (UDP 443)** 开关与本地 **Socks 配置**；TProxy / Redirect / TUN (NAT1) 切换；脱敏备份导出、恢复前 Diff 预览与核心组件后台更新 |
| **连接与诊断** | `实时连接` / `分流诊断` / `事件账本` / `服务日志` / `核心日志` / `DNS 日志` / `智能优选` / `生效配置` | 活跃连接 `-排除词` 与 `"精确短语"` 检索、同源同目标 `×N` 聚合、EMA 实时速率与一键钉选直连/代理；统一 **「域名与链路诊断」** 面板（整合单目标入口路由追踪、多目标分流矩阵真实验证与专项探针）；零重启 **10 分钟 Debug 抓包**；运行中 JSON 配置脱敏透视 |
| **服务器端** | 按需动态显隐 | 多协议入站服务端与多用户独立分流；启用服务端或勾选顶栏常驻时显示，默认收纳于 `系统与高级 -> 系统与维护` |

## 四、 国内宽带静默护栏

以下五大护栏无需手动配置，随网络拓扑自动静默生效：

1. **国产 App 私有 HTTPDNS 防绕过**：跟随 `DNS 重定向` 在防火墙层对商业私有 HTTPDNS 专用 IP 的 `80/443` 快速返回 `TCP RST / ICMP Unreachable`（位于 `direct_ip` 白名单之后，绝不误伤 `223.5.5.5` / `1.12.12.12` 等公共 DoH），并在核心 DNS 层拦截 `httpdns.*` 调度域名，促使客户端 `<5ms` 回退标准 DNS 管线。
2. **工业级 `FakeIP Filter` 免污染白名单**：开启 FakeDNS 时自动前置主流操作系统联网探针、局域网与异地组网域名、NTP 域名、国内本地认证域名及用户勾选的游戏/网银/STUN 真实 IP 场景预设，并自动合并自定义直连域名。
3. **无 RTC 电池硬路由冷启动裸 IP NTP 抢救**：`UDP 123` 与主流 NTP 域名全程强制直连；开机检测到系统年份未同步时，先通过公共 NTP **裸 IP**（零 DNS 依赖）执行 3 秒硬超时极速校时再拉起核心，消除断电冷启动后 TLS / REALITY / DoH 证书时间死锁。
4. **国内双栈宽带海外 `AAAA` 精细剥离**：国内直连与真实 IP 白名单域名完整保留原生 `A + AAAA` 双栈解析以跑满国内 IPv6 带宽；同时利用 Sing-Box `query_type: ["AAAA"]` 规则精准剥离代理域名 IPv6 解析，消除海外无效 IPv6 引发的首屏等待卡顿。
5. **直连加密 DNS 动态公网 `/24` 隐私 ECS**：启动及 PPPoE 重拨时自动提取 WAN 合法公网 IPv4（严格排除 `100.64.0.0/10` CGNAT 与私网网段）并截断为 `x.x.x.0/24`，仅注入直连 DoH 通道以命中省内就近 CDN。

## 五、 支持协议与传输特性矩阵

KWall 已彻底剔除不安全流密码、老旧混淆插件与高维护负担的冷门实验协议，全面聚焦现代抗封锁主力协议栈：

| 类别 | 核心引擎 | 支持协议与传输层特性 |
| :--- | :--- | :--- |
| **客户端主力出站（默认内置）** | **`sing-box-extended`（`>= 1.14.10`）** | **VLESS**（REALITY `X25519MLKEM768` / Post-Quantum `Encryption` / `xtls-rprx-vision`）、**VMess**（纯 AEAD `alter_id = 0`）、**Trojan**、**Shadowsocks**（9 种现代 AEAD 与 `2022-blake3-*` 算法 / `UDP over TCP` / 原生 **ShadowTLS v3**）、**Hysteria 2**（多端口跳跃 / `salamander` 混淆 / BBR 拥塞档位）、**TUIC v5**、**AnyTLS**、**Naive**（HTTP/2 与 `naive_quic` HTTP/3）、**WireGuard / AmneziaWG**、**Cloudflare WARP / MASQUE**、**SOCKS5**、**HTTP** 及 **Custom JSON** |
| **客户端按需扩展出站（Kconfig 可选）** | **`sing-box-extended`（`BUILD_SSH`）** | **SSH**（基于标准 `direct-tcpip` 通道的免服务端跳板机 / 内网穿透 / 应急出站，支持密码、OpenSSH 私钥与口令、HostKey 公钥/算法固定及客户端版本标识自定义；前端按核心 `with_ssh` 编译标签自动感知显隐） |
| **现代传输层与多路复用** | **`sing-box-extended`** | **TCP**、**XHTTP**（SplitHTTP / XMUX / H2 & H3 / 上下行分离）、**HTTP/2 (`http`)**、**WebSocket (`ws`)**、**HTTPUpgrade**、**gRPC（零反射 `grpc-lite`）**；多路复用支持 **`smux` / `yamux` / `h2mux`** + **TCP Brutal** + Padding；全系支持 uTLS 指纹伪装、ECH、TLS 分片 / 记录分片与证书 SHA256 固定 |
| **服务端多协议入站** | **`sing-box-extended`** | **VLESS**（含 REALITY / Decryption / XHTTP）、**VMess**、**Trojan**、**Shadowsocks**（AEAD / SS-2022）、**Hysteria 2**、**TUIC v5**、**AnyTLS**、**Naive**、**SOCKS5**、**HTTP**、**Custom JSON**（支持多用户独立分流与可选 `BUILD_ACME` 自动签发续期证书） |

## 六、 编译指南与固件定制

### 1. 软件包依赖与核心编译基线

* **`luci-app-kwall`**：纯 `fw4 / nftables` 架构，自动关联 `firewall4`、`kmod-nft-tproxy`、`kmod-nft-socket`、`kmod-nft-nat`、`kmod-nf-reject`、`kmod-nf-reject6`、`kmod-tun`、`dnsmasq-full`、`chinadns-ng`、`lyaml` 与 `sing-box-extended`，无需手工勾选繁杂外置二进制开关。
* **`sing-box-extended`**（`Network -> Web Servers/Proxies -> sing-box-extended`）：默认启用 `-s -w -buildid=` 符号剥离与 `kwall_slim` 精简补丁，剥离桌面 CLI、集群 `grpc / protobuf`、`dbus` 与冗余库，仅默认开启路由器高频刚需的 **7 项黄金编译标签**（`CLASH_API`、`GVISOR`、`MASQUE`、`QUIC`、`SDNS`、`UTLS`、`WIREGUARD`），可直接装入 32MB～128MB 常规闪存机型。

如需启用 **SSH 代理出站** 或 **服务端 ACME / Cloudflare Origin CA 自动证书签发**，可在 `.config` 中按需追加：

```ini
# 解锁 SSH 代理出站协议支持（with_ssh）
CONFIG_SING_BOX_EXTENDED_BUILD_SSH=y
# 软路由兼做公网/DDNS 入站服务端、需自动签发与续期 TLS 证书时开启（with_acme）
CONFIG_SING_BOX_EXTENDED_BUILD_ACME=y
```

> **编译避坑提示**：
>
> 1. **切勿开启 `CONFIG_SING_BOX_EXTENDED_BUILD_GRPC=y`**：关闭时核心默认采用内置轻量零反射 `grpc-lite`（兼容主流 Xray / Sing-Box gRPC 节点）；开启后反而引入体积与内存开销庞大的官方 `google.golang.org/grpc` 库。
> 2. **切勿关闭 `CONFIG_SING_BOX_EXTENDED_BUILD_GVISOR=y`**：`mixed` TUN 栈及纯用户态 WireGuard / WARP / MASQUE 隧道均依赖 `gvisor` 网络栈。
> 3. **打入 SquashFS 固件底包时切勿套用 UPX 压缩**：SquashFS 已具备全局 XZ/ZSTD 块压缩，二次 UPX 不仅恶化固件整体压缩率，还会导致每次进程启动额外占用 25～35 MB 物理内存。

### 2. 源码引入与编译命令

**方式一：克隆至 OpenWrt / Kwrt `package/` 目录编译（推荐）**

```sh
# 若编译树尚未包含 chinadns-ng / tcping 等基础依赖包，可按需引入依赖源
git clone --depth=1 https://github.com/Openwrt-Passwall/openwrt-passwall-packages.git package/kwall-packages

# 克隆本仓库（包含 luci-app-kwall 与精简定制版 sing-box-extended）
git clone --depth=1 https://github.com/kiddin9/openwrt-kwall.git package/openwrt-kwall

make menuconfig
make package/sing-box-extended/compile V=s
make package/luci-app-kwall/compile V=s
```

**方式二：通过 `feeds.conf.default` 引入**

```sh
echo "src-git kwall_packages https://github.com/Openwrt-Passwall/openwrt-passwall-packages.git;main" >> feeds.conf.default
echo "src-git kwall https://github.com/kiddin9/openwrt-kwall.git;main" >> feeds.conf.default

./scripts/feeds update -a
./scripts/feeds install -a -f -p kwall_packages
./scripts/feeds install -a -f -p kwall
```

## 七、 快速上手与闭环排障

1. **一键万能导入与极速接入**：打开 **总览与基本设置**，在 **万能导入** 框内粘贴机场订阅 URL、分享链接或拖入 Clash YAML / Sing-Box JSON / Xray JSON 文件并点击 **导入并启用**，系统将在亚秒级锁定最快低延迟节点并后台完成 HTTP 204 校准；按应用分流可直接切换至 **简洁分流**。
2. **自定义黑白名单与 FakeDNS 调优**：进入 **分流与设备 -> 分流规则**，在同一套规则卡片内即可维护自定义直连 / 代理 / 屏蔽域名与 IP（无论当前运行在简洁分流还是单节点模式均自动生效）；开启 FakeDNS 后如遇主机游戏联机或网银校验严格，直接勾选对应的 **绕过真实 IP 场景预设** 即可。
3. **全屋设备直通、静态绑定与外置 DNS 协同**：在 **分流与设备 -> 设备访问控制** 可为 NAS / PT 下载机配置内核直通或为游戏机配置高端口直通（点击 **绑定 MAC** 可一键固化静态 DHCP 租约）；在 **系统与高级 -> DNS 高级** 开启 **外置 DNS 协同模式**，将 `127.0.0.1:1253` 设为 AdGuardHome 或 MosDNS 上游即可兼得局域网客户端真实 IP 统计与零污染分流。
4. **统一链路诊断、零断流抓包与脱敏备份**：遇到特定网站分流异常时，可在 **连接与诊断 -> 分流诊断** 的 **「域名与链路诊断」** 面板一键执行单域名入口追踪或多目标分流矩阵实测，或开启 **10 分钟 Debug 抓包**（Clash API 热切日志级别，全程不断网）；提交 Issue 前可在 **系统与高级 -> 系统与维护** 导出 **公开分享脱敏备份**（自动抹除密码、私钥、UUID 与订阅 Token）。

## 八、 开源许可与版权声明

本项目基于 [GNU General Public License v3.0 (GPL-3.0)](https://www.google.com/search?q=LICENSE) 开源发布：

* Original work Copyright (C) 2018-2020 L-WRT Team
* Original work Copyright (C) 2021-2025 xiaorouji
* Original work Copyright (C) 2026 Openwrt-Passwall Organization
* Sing-box-extended upstream Copyright (C) SagerNet / shtorm-7
* Modified & independent derivative work Copyright (C) 2026 kiddin9 ([openwrt.ai](https://www.google.com/search?q=https%3A%2F%2Fopenwrt.ai%2F))
