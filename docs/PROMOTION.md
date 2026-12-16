# iot-cloud 开源推广手册

> 目标：GitHub 攒 star + 吸引贡献者。本文档包含宣传语、仓库优化清单、各平台发布文案模板和发布节奏。

---

## 一、项目一句话定位（所有文案的底座）

**中文主定位：**

> 面向两轮电动车的工业级开源 IoT 智能网联平台 —— 车联网监控、远程控车、OTA、电子围栏、换电柜，一套六边形架构 + DDD 的完整参考实现。

**英文主定位：**

> Open-source IoT cloud for two-wheel EVs — live telemetry, remote vehicle control, OTA, geofencing and battery-swap management, built on Hexagonal Architecture + DDD.

**差异化卖点（文案里反复强调的三个点）：**

1. **不是又一个 Todo List** —— 真实领域、真实业务复杂度（限界上下文 7 个：IAM、车辆、遥测、告警、电池、OTA、售后）
2. **架构教科书级** —— 六边形架构 + DDD + GitHub Spec Kit 规约驱动开发，Java 后端进阶的活教材
3. **看得见摸得着** —— docker-compose 一键起，管理端 + 车主 App 双端演示，6 张截图 + 实时车联网监控大屏

---

## 二、宣传语备选（按场景选用）

### 主宣传语（README 顶部、社交卡片）

- 「让每一辆电动车都成为智能终端」
- 「两轮电动车的数字底盘」
- 「An open IoT backbone for the two-wheel world」

### 技术社区向（掘金/知乎/V2EX 标题）

- 「不是又一个 Todo List：用六边形架构 + DDD 写了一个两轮电动车 IoT 平台，已开源」
- 「我给电动车写了个车联网云平台：远程控车、OTA、电子围栏，全开源了」
- 「Java 后端如何进阶？先别背八股，来看一个真实领域的 DDD 完整落地」

### 传播短句（微信群/朋友圈/Twitter）

- 两轮车物联网的完整开源参考实现，架构党狂喜 ⚡
- Spring Boot 3 + React 19 + DDD，一辆电动车的数字化转型
- 攒了很久的项目开源了：电动车的车联网平台，从遥测到 OTA 一条龙 🔋🛵

### 英文（HN / Reddit / dev.to）

- Show HN: An open-source IoT platform for two-wheel EVs – hexagonal architecture in practice
- Not another todo app: a real-world DDD reference implementation for connected vehicles

---

## 三、发布前：仓库优化清单（转化率的关键）

star 转化发生在用户点进仓库的 8 秒内，先把这些做完再发任何帖子：

- [x] **GitHub Topics**（Settings → General → Topics，已配置 20 个）：
  `iot` `iot-platform` `smart-mobility` `electric-vehicle` `electric-scooter` `ev-platform` `connected-vehicles` `vehicle-telemetry` `hexagonal-architecture` `ddd` `domain-driven-design` `spring-boot` `spring-boot-3` `java` `java-21` `react` `react-19` `typescript` `spec-driven-development` `open-source`
- [x] **Social Preview 图已生成**：[`docs/screenshots/social-preview.png`](screenshots/social-preview.png)（1300×650），在 GitHub `Settings → General → Social preview` 直接上传即可
- [x] **README 顶部已嵌入 Demo GIF**：[`docs/screenshots/demo.gif`](screenshots/demo.gif)（960×600 覆盖 P0 驾驶舱 / 实时监控 / AI 智能引擎 / 数字孪生 / C 端 App 5 大实景轮播，已挂在中英文 README 顶部）
- [x] **README 顶部语言切换行**：`简体中文 | [English](README_EN.md)`，中英文 README 互相链接
- [x] **README 顶部加 Star 引导**（放 badges 下方一行）：
  > 如果这个项目对你有帮助，欢迎点一个 ⭐ Star 支持一下，这是持续更新的动力！
- [x] **开启 Discussions**（Settings → General → Features）：已开启，建议维护 #showcase、#ideas、#help 分类
- [x] **打 `good first issue` 标签**：已创建 3 个入门任务（`#1` OpenAPI 注解、`#2` `polar-domain` 单测补充、`#3` 英文版部署指南与 FAQ）
- [x] **发一个 Release**（`v1.0.0`）：带 CHANGELOG，README 已加 Release badge；有 release 的仓库看起来"活着"
- [x] **Gitee 自动镜像工作流已就绪**：[`.github/workflows/sync-gitee.yml`](../.github/workflows/sync-gitee.yml)（在 Gitee 导入 `https://github.com/weimingweidata-crypto/iot-cloud` 后，在 GitHub Secrets 配置 `GITEE_REPO_URL` 与 `GITEE_PRIVATE_KEY` 即可实现每次 `push` 自动双平台同步）
- [ ] **确认 CI 绿灯**：首页的 CI badge 必须是 passing，红着 CI 没人会 star

---

## 四、各平台发布文案模板

> 使用方式：把 `https://github.com/weimingweidata-crypto/iot-cloud` 替换为仓库地址，按平台微调语气。**同一个平台不要重复发**。

### 4.1 掘金（首发主阵地，技术深度向）

**标题：** 不是又一个 Todo List：六边形架构 + DDD 写了个两轮电动车 IoT 平台，开源了

**正文模板：**

```
开头（制造共鸣）：
学 DDD 的时候是不是总有这种感觉——书上的例子是电商下单、订单支付，
看的时候都懂，回到自己项目里还是写成一坨 service？

所以我做了这个项目：一套面向两轮电动车的 IoT 智能网联平台，
用的都是真实领域里才有的难题：

- 远程控车指令怎么保证"发送→设备 ACK→状态回写"的闭环？
- 电子围栏的几何匹配（多边形/圆形围栏 × 触发模式）怎么建模？
- 电池换电柜、SwapOrder 这类硬件相关的领域模型怎么设计？
- OTA 灰度升级的准入规则（EligibilitySpec）怎么做到可插拔？

架构图（贴 docs 里的架构图）

技术栈：
Java 21 · Spring Boot 3.4 · 六边形架构 · DDD 限界上下文
React 19 · TypeScript · pnpm monorepo · GitHub Spec Kit 规约驱动

亮点（挑 3 个展开讲，每个配代码片段）：
1. 端口适配器：领域层零框架依赖，JwtTokenProvider 只是一个 Port
2. 告警规则管道 + SPI 插件机制
3. Spec Kit 规约驱动：spec.md → plan.md → tasks.md 全程留痕

演示截图（放 2~3 张：驾驶舱大屏、车联网监控、车主 App）

一键体验：
git clone ... && cd deploy && docker compose up -d
（附默认账号密码）

结尾：
项目完全开源（Apache 2.0），中英双语文档齐全。
如果你也在学 DDD / 六边形架构 / 车联网，欢迎来看源码提 issue：
https://github.com/weimingweidata-crypto/iot-cloud

觉得有帮助的话，点个 ⭐ 是对我最大的鼓励 🙏
```

### 4.2 V2EX（/share/create 节点，克制简短）

```
分享一个开源项目：两轮电动车的 IoT 智能网联平台

自己做了一套面向两轮电动车的车联网平台开源出来了：
车辆遥测、远程控车 ACK 闭环、OTA 灰度、电子围栏、换电柜管理。

技术上走的是六边形架构 + DDD，Java 21 + Spring Boot 3.4 后端，
React 19 + TS 前端 monorepo，docker-compose 一键起。

做这个项目主要是想找一个比电商 demo 更真实的 DDD 落地场景，
限界上下文、端口适配器、领域事件这些概念都有了具体去处。

欢迎围观 / 拍砖：https://github.com/weimingweidata-crypto/iot-cloud
```

> V2EX 注意：发在 `/share/create`，语气务必克制，社区反感营销腔；不要同一天发多板块。

### 4.3 知乎（回答式引流，长尾流量）

**策略：** 不直接发文章，而是回答已有高流量问题，文末带项目。

**目标问题（去知乎搜这些关键词，找关注数高的）：**

- 「如何学习领域驱动设计 DDD？」
- 「六边形架构在实际项目中怎么用？」
- 「有哪些值得学习的 Java 开源项目？」
- 「Java 后端进阶看什么？」
- 「物联网平台架构怎么设计？」

**回答结构：** 认真答问题（600 字以上的干货）→ 「我最近把这套思路完整落地了一个开源项目」→ 贴架构图 + 2 张截图 → 链接。知乎回答的流量是长期的，半年后还有人搜到。

### 4.4 Hacker News（Show HN，周二~周四美国上午发）

**标题：** `Show HN: An open-source IoT platform for two-wheel EVs (hexagonal architecture, DDD)`

**首评（发布后自己立刻发）：**

```
I built this because most DDD/hexagonal architecture examples are
e-commerce shops or todo apps — domains too simple to teach the hard
parts. Connected vehicles force real problems: remote command ACK
loops, geofence geometry matching, OTA rollout eligibility, battery
swap order lifecycle.

Stack: Java 21, Spring Boot 3.4, React 19 + TS monorepo.
Runs with a single `docker compose up`.

Seven bounded contexts (IAM, vehicle, telemetry, alarm, battery,
OTA, aftersales), domain layer has zero framework dependencies.

Happy to answer questions about the architecture decisions —
especially happy for criticism of the DDD modeling.
```

> HN 规则：标题不许加营销词（amazing/free/革命性）；被顶到首页会有几千访问；心态放平，被挑刺是常态，认真回复每条批评反而加分。

### 4.5 Reddit（r/InternetOfThings + r/java + r/ddd）

```
Title: I open-sourced a full IoT cloud for two-wheel EVs — telemetry,
remote control, OTA, geofencing. Built to be a real-world hexagonal
architecture reference (not another todo app).

Body: Most architecture tutorials use toy domains. Connected vehicles
don't let you cheat: command ACK loops, geofence matching, OTA rollout
rules, swap-cabinet battery management.

- Java 21 + Spring Boot 3.4 backend, 7 bounded contexts
- React 19 + TypeScript pnpm monorepo (admin + rider app)
- docker compose up for the whole thing
- Apache 2.0, bilingual docs (中文/English)

Looking for feedback on the DDD modeling more than anything:
https://github.com/weimingweidata-crypto/iot-cloud
```

> Reddit 规则：r/java 需要 90% 非自我推广参与度，先在版里活跃一两周再发；r/InternetOfThings 对项目展示相对友好，先读版规。**同一个文案不要发多个 subreddit**，每个版改写。

### 4.6 dev.to / GitHub Trending 助推（英文长文，可选）

写一篇 "Why I built a connected-vehicle platform to learn hexagonal architecture" 的英文长文，带 `#opensource` `#java` `#ddd` `#iot` 标签，文末带 repo。dev.to 文章经常被 Google 索引，长尾流量好。

### 4.7 OSCHINA / Gitee（国内第二战场）

- Gitee 导入仓库 → 提交「推荐开源项目」申请
- OSCHINA 码云周刊投稿：software[email protected] 格式的项目自荐（附 README、截图、亮点 200 字）

### 4.8 微信群 / 朋友圈 / Twitter(X)（短文案）

```
🎉 攒了几个月的项目开源了！

一套两轮电动车的车联网 IoT 平台：
🛰 实时遥测 + 远程控车 ACK 闭环
🗺 电子围栏 & 轨迹回放
🔋 换电柜 + OTA 灰度升级
🏗 六边形架构 + DDD 完整落地

docker-compose 一键起，中英双语文档。
求 star ⭐ 求转发 🙏 https://github.com/weimingweidata-crypto/iot-cloud
```

---

## 五、发布节奏（Launch 日历）

| 时间 | 动作 | 平台 |
|------|------|------|
| D-3 ~ D-1 | 完成第三节仓库优化清单（全部打勾） | — |
| D0 上午 | 发掘金长文（工作日上午 9~11 点流量高峰） | 掘金 |
| D0 晚间 | 发 V2EX（晚间活跃度高） | V2EX |
| D1 | Hacker News Show HN（北京时间 21~24 点 = 美国上午） | HN |
| D1~D2 | Reddit 两个版（间隔发，文案各自改写） | Reddit |
| D2~D7 | 知乎回答 2~3 个高流量问题 | 知乎 |
| D7 | dev.to 英文长文 + Twitter | dev.to / X |
| D7+ | Gitee 镜像 + OSCHINA 投稿 | Gitee |
| 持续 | 每周至少 1 次 commit（哪怕小改），GitHub Trending 和访客都会看最近提交时间 | — |

**节奏原则：**

- 各平台**错开发**，既避免同一天被判定刷屏，也让 star 曲线持续爬升（GitHub 趋势算法喜欢持续的 star 速率而非瞬时爆发）
- 每条帖子发布后 **24 小时内逐条回复评论**，回复率高的帖子会被平台二次推流
- 有人提 issue 就快速响应——star 看的是"这项目是不是活的"

---

## 六、Star 之外的可持续动作

1. **写 Roadmap**：README 加一张 Roadmap 表（如：MQTT 真实设备接入、TimescaleDB 时序存储、K8s Helm Chart、国际化），让人看到未来，也给贡献者指路
2. **月度 DevLog**：掘金/README 每月一篇更新日志，维持热度
3. **贡献者友好**：CONTRIBUTING.md 已有，再补一个 `SECURITY.md` 和 issue 模板，仓库健康度（Community Standards）拉满
4. **蹭热点关键词**：未来 AI 相关功能（项目里已有 AI 智能引擎中心的规划）单独写一篇，AI + IoT 是流量密码

---

*最后更新：2026-12-16*

---

## 七、Gitee 镜像 3 步快速开启指南

1. 登录 [Gitee](https://gitee.com) → 右上角 **「+」→「从 GitHub/GitLab 导入仓库」** → 填入 `https://github.com/weimingweidata-crypto/iot-cloud.git` → 选择开源（Apache-2.0）。
2. 在 Gitee 仓库 **管理 → 部署公钥管理** 添加一组专用于自动同步的 SSH 公钥；同时在 GitHub 仓库 **Settings → Secrets and variables → Actions** 中新增两条 Secret：
   - `GITEE_REPO_URL`：`git@gitee.com:<你的Gitee用户名>/iot-cloud.git`
   - `GITEE_PRIVATE_KEY`：对应的 SSH 私钥内容
3. 之后每次向 GitHub `main` 分支推送代码或打 `v*` Tag，[`.github/workflows/sync-gitee.yml`](../.github/workflows/sync-gitee.yml) 会自动完成强制镜像同步；也可在 GitHub Actions 页面点击 **Run workflow** 手动触发一次，并在 Gitee 提交「推荐开源项目」审核。

---

## 八、Launch 执行追踪单（从 D0 掘金首发开始勾选）

- [ ] **D0 上午（09:30–11:00）**：发布 **掘金长文**（直接使用第 4.1 节模板，配图 `docs/screenshots/demo.gif` + `admin-dashboard.png` + `admin-ai-engine.png`）
- [ ] **D0 晚间（20:30–22:00）**：发布 **V2EX `/share/create`**（使用第 4.2 节克制版文案）+ 转发微信群/朋友圈（第 4.8 节）
- [ ] **D1 晚间（21:30–23:30，美东上午）**：发布 **Hacker News Show HN**（第 4.4 节标题 + 发布后 1 分钟内自己发首评）
- [ ] **D2**：发布 **Reddit `r/InternetOfThings`**（第 4.5 节），并保持 24 小时内逐条回复评论
- [ ] **D3–D5**：在 **知乎** 挑选 2–3 个高关注 DDD / 六边形架构 / Java 开源项目问题做干货长回答并自然引流（第 4.3 节）
- [ ] **D7**：发布 **dev.to** 英文架构长文 + 完成 **Gitee 镜像** 与 **OSCHINA 开源推荐** 投稿（第 4.6–4.7 节）
