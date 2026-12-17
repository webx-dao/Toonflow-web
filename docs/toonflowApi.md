# 本机账号接口与 Toonflow 云端接口清单

## 本机独立部署

Windows 启动脚本、`deployLocal.ps1`、`bun run dev`、`bun run start:server` 和 `bun build/server/index.js` 均无需附加参数。独立服务监听 `0.0.0.0`，默认强制使用本机账号鉴权。已启用多租户的实例仍使用多租户鉴权。未登录访问 `/#/home` 时，页面自动切换到 `/#/signIn`，登录或注册成功后才能进入首页。首次启动时请由本机负责人先注册，首位注册成功的用户自动成为超级管理员。

开发模式默认由 3200 端口的 Vite 代理到 3300 端口的后端，`bun run start:server` 默认使用 3000 端口。切换启动方式前请先停止使用同一数据目录的旧实例。

本机账号模式允许通过 [toon.cdcdx.com](https://toon.cdcdx.com/#/home) 访问创作台。可信域名由 `apps/server/src/lib/localDeployment.ts` 的 `trustedProxyHosts` 精确匹配，开发服务器复用同一名单。其他子域名不会自动获得访问权限。

- 本机使用 `http://127.0.0.1:3200` 或 `http://localhost:3200`。反向代理对外提供 HTTPS，页面和 `/api/` 统一转发到 Windows 部署的 `3200` 端口。同机代理连接 `http://127.0.0.1:3200`，异机代理连接 `http://<服务器内网地址>:3200`。保留原始 `Host`、`Origin`、`Referer` 和 Cookie，不缓存账号和项目接口。直接使用内网 IP 作为浏览器访问地址仍会被拒绝。对外部署使用生产构建，开发服务器仅用于开发。
- 首位超级管理员只能在服务器本机注册。此后，超级管理员在“设置 → 账号 → 用户管理”中切换“允许用户注册”，本机和白名单域名同步生效。新安装和已有账号首次升级均默认开启。关闭后不再接受新注册，已有账号仍可登录。开关保存在 `data/localAccounts.sqlite`，重启后保留。
- 域名端会话 Cookie 使用 `Secure` 和 `HttpOnly`，与本机地址的登录状态分开。代理不授予本机目录选择、插件安装等本机权限。

每个账号只能访问自己的项目、画布、对话和素材。超级管理员同样受此限制。模型配置仍然共享，超级管理员维护供应商和密钥，普通用户通过模型列表选用。普通用户从首页账号菜单打开“画布快捷键”，超级管理员从“设置 → 通用设置”打开。快捷键按账号保存。

升级前应先保存项目、停止服务并备份数据目录。首次启动时，原工作区 `data/workspaces`、素材库 `data/assets` 和原项目列表归首位注册者。现有文件原地保留，旧版没有注册时间，首次登记按 SQLite 账号插入顺序确定首位注册者，随后固定归属。其他账号分别使用 `data/localUsers/<账号 ID>/workspaces` 和 `data/localUsers/<账号 ID>/assets`。角色变更不转移项目。

升级时若旧最近列表为空，系统会根据原文档布局记录找回直接包含画布文件的项目目录。原项目若不在最近列表中，可从“新建项目或打开已有项目”选择原工作目录。升级后请刷新已打开的旧页面，避免继续使用旧版共享列表。

账号、会话、用量、额度、工作区归属和个人界面状态保存在 `data/localAccounts.sqlite`。备份或恢复时一并保留数据库、配置、工作区和素材目录。隔离由应用服务执行，有本机文件系统访问权限的人仍能直接读取磁盘文件。

注册或登录成功后，会话固定有效 7 天，使用期间不延长。服务端仅保存会话凭据的摘要和到期时间。正常重启服务后，在原浏览器使用同一主机名和端口可以继续登录。首次从旧版内存会话升级时需要重新登录一次。退出只结束本次登录。修改密码、重置密码或停用账号会结束目标账号的全部登录，恢复账号后需重新登录。停用保留项目、角色和累计用量。

| 操作 | HTTP 接口 | 说明 |
| --- | --- | --- |
| 查询当前模式 | GET `/api/multiTenant/user/session` | 本机模式返回 `localAccount`，未登录为 `null`。同时返回当前入口的 `registrationEnabled` |
| 设置注册开关 | PUT `/api/localAccounts/registration` | 仅超级管理员可提交 `{ "enabled": true }` 或 `{ "enabled": false }` |
| 同步注册状态 | GET `/api/localAccounts/registrationEvents` | 同源 EventSource 仅推送当前入口能否注册的布尔值。反向代理应关闭此路径的响应缓冲 |
| 获取验证码 | GET `/api/localAccounts/captcha` | 返回 `captchaId`、图形 `image` 和有效时长 `validForMs`，五位随机数字，两分钟内有效，校验后失效 |
| 注册 | POST `/api/localAccounts/register` | `userName`、`email`、`password`、`captchaId`、`captcha`，成功后登录。当前入口不允许注册时返回 HTTP 403 |
| 登录 | POST `/api/localAccounts/login` | 与注册相同，省略邮箱。密码长度为 8 至 128 位 |
| 退出 | POST `/api/localAccounts/logout` | 使本次会话失效 |
| 本人修改密码 | POST `/api/localAccounts/changePassword` | 提交 `currentPassword`、`newPassword`。新密码长度为 8 至 128 位，须与旧密码不同 |
| 重置其他用户密码 | POST `/api/localAccounts/resetPassword` | 仅限超级管理员，提交目标用户 `id`、`newPassword`。自己的密码须走本人改密流程 |
| 本人用量 | GET `/api/localAccounts/profile` | 返回两类已用量、累计上限、未计量次数 |
| 消耗明细及统计 | GET `/api/localAccounts/usage` | 普通用户仅限本人。超管可查询全部用户或按 `accountId` 指定一个用户 |
| 用户列表 | GET `/api/localAccounts/list` | 仅限超级管理员 |
| 管理用户 | PUT `/api/localAccounts/update` | 仅限超级管理员，提交用户 `id` 和要变更的字段。授予或取消其他用户的超管权限用 `admin: true` 或 `admin: false`，停用或恢复其他用户用 `disabled: true/false`。不能取消自己的超管权限或停用自己。文字额度 `textLimit` 和媒体额度 `videoLimit` 均为非负整数 |

角色变更不结束登录。服务端从下一次请求起按新角色鉴权，已打开的页面检测到变更后会提示刷新。仅变更角色会保留用户的用量、额度和个人工作区。

本机接口根据登录会话确定归属。页面用 `x-toonflow-local-account` 标识当前账号以检测跨标签切换，修改素材必须携带该头。读取素材的媒体元素可传 `account` 检查预期账号。工作区接口仍使用服务端返回的绝对目录和工作区相对路径。服务端按账号检查目录和真实路径，媒体链接在读取时再次鉴权。

`GET /api/settings/get` 的 `stores` 属于当前账号，响应头 `X-Toonflow-Settings-Revision` 返回个人版本号。`PUT /api/settings/save` 携带 `expectedLocalAccount`（含 `id` 和 `admin`）、`expectedRevision` 和 `settings`。仅保存个人数据时提交 `workspaceOnly: true` 和完整的 `settings.stores`，不改共享模型配置。版本冲突返回 HTTP 409，请先保留未保存的修改再刷新。

前端通过同源请求及 `x-toonflow-workspace: 1` 访问账号接口，使用 HttpOnly 会话 Cookie。从首页左下角账号菜单可修改密码或退出。普通用户在“我的用量”查看自己的统计，超级管理员在“设置 → 账号”查看用量和管理用户。切换账号或权限后需要刷新页面重新读取对应范围的设置。登录过期时可在原页面重新登录原账号，检查保存状态后再手动重试失败操作。

在上述两个入口点击“消耗明细”可按日期、模型和生成类型组合筛选。超管也可在用户管理中点击“查看明细”。`GET /api/localAccounts/usage` 的查询参数均可省略。

| 参数 | 含义 |
| --- | --- |
| `accountId` | 账号 UUID。省略时超管查询全部，普通用户查询本人。普通用户指定其他账号返回 403 |
| `start`、`end` | 结算时间的 Unix 毫秒时间戳，含开始、不含结束。页面选择的结束日期包含全天 |
| `providerId`、`modelId` | 分别按供应商和模型 ID 精确筛选，同名模型按供应商区分 |
| `kind` | `text` 文字、`image` 图片、`video` 视频、`audio` 音频 |
| `view` | 默认 `detail` 按结算时间倒序。可选 `day` 按本机自然日、`model` 按供应商和模型、`kind` 按生成类型汇总 |
| `page` | 页码从 1 开始，每页 20 条 |

响应的 `data` 包括当前账号范围的可选模型 `models`、筛选结果的全量汇总 `summary`、当页 `rows`、总行数 `total` 和每页条数 `pageSize`。汇总中 `requests` 为全部结算次数，`tokens` 为已计量 token 合计，`unknown` 为其中未计量次数。明细行包含用户名、结算时间 `occurredAt`、供应商、模型、生成类型和用量。用量 `null` 表示未计量，数值 0 表示供应商明确返回 0。汇总行以 `label` 表示日期、模型 ID 或类型，按模型汇总时同时返回 `providerId`。明细自本次升级后开始记录，不追溯旧累计值。

文字 token 独立累计。图片、视频和音频生成共用媒体 token 额度，包括供应商调试中的生成。为兼容已有账号，媒体已用量、上限和未计量次数继续使用 `videoUsed`、`videoLimit`、`videoUnknown`，原视频记录直接沿用。升级前的图片和音频请求不追溯计量。

0 表示不限。修改上限不清零用量，保存时只提交已修改的额度。供应商未返回可识别用量的成功请求单独计次，不按图片数量、时长或文字长度估算。额度在发起请求前检查，已提交的最后一次可能超出剩余额度。设置媒体上限后，同一账号每次只能提交一笔媒体生成，结算后可继续提交。用完媒体额度后，三类媒体新请求都会暂停。已结算的媒体任务按工作区与任务 ID 去重。

本机模式关闭官方渠道代理、账号供应商、在线供应商目录、云端插件市场、社区与匿名统计。显式配置的模型、用户插件及下载操作仍可能访问外部网络。下方清单记录改造前 `meta` 分支 `77324c24` 的云端接入，原前端路径以该版本为准。

## 改造前的云端接口

[文档目录](./readme.md) · [自动请求](#自动请求) · [渠道接口](#渠道接口) · [模型调用](#模型调用) · [匿名统计](#匿名统计) · [桌面更新](#桌面更新) · [动态文件地址](#动态文件地址) · [源码索引](#源码索引)

**核对日期**　2026 年 12 月 17 日

**云端域名**　`https://api.toonflow.net`

本次从仓库源码、本地构建产物和本机已安装的模型供应商中识别出 **49 个固定接口**，其中 39 个用于账号、钱包、供应商、插件和社区等渠道业务，9 个用于模型调用，1 个用于匿名统计。桌面更新按版本拼接路径，文件传输使用服务端返回的地址，两者单独列出。

> 这是静态接入清单。编号与此前排查结果一致，按云端 HTTP 方法和路径计数，忽略查询参数。多个本地入口复用同一云端请求时只计一次。未向云端发送验证请求，无法据此确认某次请求是否发出、成功或产生费用。

## 自动请求

本次核对的独立部署已配置 Toonflow 账号与官方供应商，多租户和匿名统计均关闭。创作端已过滤官方模型，但进入首页、初始化账号供应商、打开工作区仍有访问云端的路径。下表按触发时机排列。

| 场景 | 可能发出的云端请求 | 条件及用途 |
| --- | --- | --- |
| 创作端启动或切换账号 | 24 · `getProviderSource` | 独立模式已配置账号时，刷新官方文本和媒体供应商。 |
| 进入创作首页 | 32 · `getProjects` | 自动取 3 个作品作为预览，无需云端账号。 |
| 打开工作区、窗口重新获得焦点或恢复可见 | 48 · `/v1/balance` | 已配置账号且安装的媒体供应商支持查余额时刷新。画布隐藏官方余额卡片后，刷新逻辑仍保留。 |
| 打开登录页 | 1 · `getCaptcha` | 获取图形验证码。 |
| 打开已登录账号的总览 | 9、10 · `getPreviewData`、`getUsageStatistics` | 加载余额、消费趋势和用量统计。 |
| 打开钱包 | 13–16 · 充值信息与赠送金 | 加载套餐、协议、优惠及赠送金。查看充值记录或支付、兑换后才会查询第 17 项订单。 |
| 打开文本或媒体模型设置 | 22 · `getVendors` | 查询内置供应商版本。打开内置预设并选中供应商后还会调用第 23 项。 |
| 打开“关于” | 38 · `getSponsorList` | 加载赞助商列表。 |
| 开启匿名统计 | 49 · `report` | 本机已关闭。开启后按会话和定时间隔上报。 |
| 本地桌面端启用自动更新 | [版本清单与安装包](#桌面更新) | 选择官方源时访问 Toonflow。独立 Web 部署不注册桌面更新任务。 |

## 渠道接口

下表的云端请求均相对于 `https://api.toonflow.net`。点击本地入口可查看对应路由的参数校验与转发实现。路径中的 `/web/web/` 和 `plugIn` 大小写均按现有代码保留。

[渠道适配器](../apps/server/src/utils/channel/toonflow.ts)负责组装上游请求。[本地代理](../apps/server/src/lib/channelRequest.ts)负责校验应用来源，并在需要时核对账号身份。第 1–5、22–23、32–35、38–39 项的云端请求不附带账号令牌，其余渠道接口需要账号授权。本地入口还受当前运行模式和权限约束。

### 用户账号

| 编号 | 云端请求 | 本地入口 | 功能与触发条件 |
| ---: | --- | --- | --- |
| 1 | `GET /web/toonflow/user/getCaptcha` | [`GET /api/channel/user/getCaptcha`](../apps/server/src/routes/channel/user/getCaptcha.ts) | 打开登录页或刷新验证码时，获取图形验证码和本次校验标识。 |
| 2 | `POST /web/toonflow/user/sendSmsCode` | [`POST /api/channel/user/sendSmsCode`](../apps/server/src/routes/channel/user/sendSmsCode.ts) | 完成人机验证后，向手机号发送注册或找回密码所需的短信验证码。 |
| 3 | `POST /web/toonflow/user/register` | [`POST /api/channel/user/register`](../apps/server/src/routes/channel/user/register.ts) | 用手机号、昵称、密码和短信验证码注册，支持邀请码，返回用户编号。 |
| 4 | `POST /web/toonflow/user/login` | [`POST /api/channel/user/login`](../apps/server/src/routes/channel/user/login.ts) | 校验手机号或邮箱、密码和图形验证码，返回登录令牌及账号信息。 |
| 5 | `POST /web/toonflow/user/forgotPassword` | [`POST /api/channel/user/forgotPassword`](../apps/server/src/routes/channel/user/forgotPassword.ts) | 使用短信验证码核验手机号，重置登录密码。 |

当前[首页账号菜单](../apps/web/src/pages/home/homeAccount.vue)在独立模式下通过本地设置清除登录状态，未发现单独的 Toonflow 云端退出登录请求。

### API 凭证

| 编号 | 云端请求 | 本地入口 | 功能与触发条件 |
| ---: | --- | --- | --- |
| 6 | `GET /web/web/key/getKeyData` | [`POST /api/channel/subAccounts/get`](../apps/server/src/routes/channel/subAccounts/get.ts) | 按页查询或搜索 API Key，返回凭证名称、余额、限额类型、有效期和状态。 |
| 7 | `POST /web/web/key/addKey` | [`POST /api/channel/subAccounts/create`](../apps/server/src/routes/channel/subAccounts/create.ts) | 创建 API Key，可指定额度和到期时间。 |
| 8 | `POST /web/web/key/delKey` | [`POST /api/channel/subAccounts/remove`](../apps/server/src/routes/channel/subAccounts/remove.ts) | 按凭证 ID 删除指定的云端 API Key。 |

本地路径中的 `subAccounts` 对应账号页的“凭证”。第 6 项本地使用 POST，服务端转为 GET 请求云端。

### 账户与消费统计

| 编号 | 云端请求 | 本地入口 | 功能与触发条件 |
| ---: | --- | --- | --- |
| 9 | `GET /web/web/pointsPreview/getPreviewData` | [`GET /api/channel/account/getPreviewData`](../apps/server/src/routes/channel/account/getPreviewData.ts) | 打开账号总览时，读取账户余额、赠送余额、累计消费和每日消费趋势。 |
| 10 | `POST /web/web/pointsPreview/getUsageStatistics` | [`POST /api/channel/account/getUsageStatistics`](../apps/server/src/routes/channel/account/getUsageStatistics.ts) | 按模型或凭证汇总请求次数和费用，支持时间范围与筛选条件。 |
| 11 | `GET /web/web/operationLog/getOperationLog` | [`GET /api/channel/account/getTaskRecords`](../apps/server/src/routes/channel/account/getTaskRecords.ts) | 分页查询生成任务，可按任务编号搜索，包含模型、费用、耗时、状态、结果和失败原因。 |
| 12 | `POST /web/web/query/getPointsConsumption` | [`POST /api/channel/account/getPointsConsumption`](../apps/server/src/routes/channel/account/getPointsConsumption.ts) | 按时间范围和可选凭证查询消费总额及次数。 |

第 9 项用于账号总览。第 48 项供模型供应商查询余额，两个入口的返回字段和触发时机不同。

### 钱包与充值

| 编号 | 云端请求 | 本地入口 | 功能与触发条件 |
| ---: | --- | --- | --- |
| 13 | `GET /web/web/recharge/getRechargeData` | [`GET /api/channel/wallet/getPlans`](../apps/server/src/routes/channel/wallet/getPlans.ts) | 获取充值套餐、充值金额、到账金额、赠送金额和比例。 |
| 14 | `GET /web/web/recharge/getPresentation` | [`GET /api/channel/wallet/getPresentation`](../apps/server/src/routes/channel/wallet/getPresentation.ts) | 读取充值协议、活动展示内容、适用套餐及折扣规则。 |
| 15 | `GET /web/web/recharge/getActivity` | [`GET /api/channel/wallet/getActivity`](../apps/server/src/routes/channel/wallet/getActivity.ts) | 判断当前账号的活动资格，获取首充优惠、固定或阶梯赠送规则和有效期。 |
| 16 | `GET /web/web/recharge/getBonusBatches` | [`GET /api/channel/wallet/getBonusBatches`](../apps/server/src/routes/channel/wallet/getBonusBatches.ts) | 按可用、已用或已过期状态查询赠送金批次、剩余额度及到期时间。 |
| 17 | `GET /web/web/order/getOrder` | [`GET /api/channel/wallet/getOrders`](../apps/server/src/routes/channel/wallet/getOrders.ts) | 分页查询订单号、金额、支付方式、状态、支付时间和赠送信息。 |
| 18 | `POST /web/web/recharge/exchange` | [`POST /api/channel/wallet/exchange`](../apps/server/src/routes/channel/wallet/exchange.ts) | 提交兑换码，为当前账户兑换额度。 |
| 19 | `POST /web/web/recharge/pay` | [`POST /api/channel/wallet/pay`](../apps/server/src/routes/channel/wallet/pay.ts) | 按套餐或自定义金额创建充值订单，返回微信支付二维码地址或支付宝支付链接。 |
| 20 | `GET /web/web/recharge/queryOrder` | [`GET /api/channel/wallet/getPaymentStatus`](../apps/server/src/routes/channel/wallet/getPaymentStatus.ts) | 支付期间按订单号查询支付状态。 |

打开[钱包面板](../apps/web/src/components/settings/panels/account/wallet.vue)时会加载套餐与活动。创建支付订单和兑换额度需要用户操作。

### 模型目录与供应商

| 编号 | 云端请求 | 本地入口 | 功能与触发条件 |
| ---: | --- | --- | --- |
| 21 | `GET /web/web/model/getModelData` | [`GET /api/channel/model/getModelData`](../apps/server/src/routes/channel/model/getModelData.ts) | 查询官方模型的类型、能力、可用性、计价单位及分段计费规则。当前保留查询组件，未发现常规页面挂载官方供应商卡片。 |
| 22 | `GET /web/toonflow/provider/getVendors` | [`GET /api/providers/builtin/list`](../apps/server/src/routes/providers/builtin/list.ts) | 按文本或媒体类型获取内置供应商名称、版本和更新时间，用于添加供应商及检查升级。 |
| 23 | `GET /web/toonflow/provider/getVendorSource` | [`GET /api/providers/builtin/source`](../apps/server/src/routes/providers/builtin/source.ts) | 按供应商 ID 和类型读取指定供应商的 TypeScript 源码及元数据。 |
| 24 | `GET /web/web/provider/getProviderSource` | [`GET /api/channel/provider/getSource`](../apps/server/src/routes/channel/provider/getSource.ts) | 获取当前云端账号的官方文本和媒体供应商源码，用于初始化或刷新账号供应商。 |

第 22、23 项也供多租户后台的 [内置供应商列表](../apps/server/src/routes/multiTenant/providers/builtin/list.ts) 和 [源码读取](../apps/server/src/routes/multiTenant/providers/builtin/source.ts) 复用。使用自有模型密钥时，打开内置供应商列表或下载预设仍可能访问 Toonflow。

### 插件市场

| 编号 | 云端请求 | 本地入口 | 功能与触发条件 |
| ---: | --- | --- | --- |
| 25 | `POST /web/web/plugIn/getPlugIn` | [`POST /api/channel/plugin/getPlugins`](../apps/server/src/routes/channel/plugin/getPlugins.ts) | 分页查询插件，支持分类、搜索、我的插件和收藏。安装时也会通过列表核对下载信息。 |
| 26 | `POST /web/web/plugIn/getPluginExistence` | [`POST /api/channel/plugin/getPluginExistence`](../apps/server/src/routes/channel/plugin/getPluginExistence.ts) | 按插件类型和标识，批量检查插件是否已在市场中存在。 |
| 27 | `POST /web/web/plugIn/toggleCollection` | [`POST /api/channel/plugin/toggleCollection`](../apps/server/src/routes/channel/plugin/toggleCollection.ts) | 切换指定插件的收藏状态，返回最新状态。 |
| 28 | `POST /web/web/plugIn/getUploadSignature` | [`POST /api/channel/plugin/getUploadSignature`](../apps/server/src/routes/channel/plugin/getUploadSignature.ts) | 申请插件封面或演示视频的上传地址、文件标识和内容类型。 |
| 29 | `POST /web/web/plugIn/uploadPlugin` | [`POST /api/channel/plugin/uploadPlugin`](../apps/server/src/routes/channel/plugin/uploadPlugin.ts) | 提交新插件的文件内容、名称、标识、类型、版本及展示素材。 |
| 30 | `POST /web/web/plugIn/updatePlugin` | [`POST /api/channel/plugin/updatePlugin`](../apps/server/src/routes/channel/plugin/updatePlugin.ts) | 按插件 ID 重新提交文件、版本、描述和展示素材。 |
| 31 | `POST /web/web/plugIn/deletePlugin` | [`POST /api/channel/plugin/deletePlugin`](../apps/server/src/routes/channel/plugin/deletePlugin.ts) | 按 ID 删除云端市场中的指定插件。 |

市场支持节点、工具、技能、智能体和文件扩展。第 28 项只签发上传地址，插件文件本身随第 29 或 30 项提交。

### 社区、首页与赞助商

| 编号 | 云端请求 | 本地入口 | 功能与触发条件 |
| ---: | --- | --- | --- |
| 32 | `POST /v1/explore/getProjects` | [`POST /api/channel/community/getExploreProjects`](../apps/server/src/routes/channel/community/getExploreProjects.ts) | 获取作品列表、分类、作者、封面和互动数量。首页请求 3 个作品，探索页支持搜索和分页。 |
| 33 | `POST /v1/explore/getProject` | [`POST /api/channel/community/getExploreProject`](../apps/server/src/routes/channel/community/getExploreProject.ts) | 查看作品详情，获取介绍、视频地址和分享链接。 |
| 34 | `POST /v1/explore/getProcess` | [`POST /api/channel/community/getExploreProcess`](../apps/server/src/routes/channel/community/getExploreProcess.ts) | 查看制作过程，获取画布、节点、连线、提示词和媒体地址。 |
| 35 | `POST /v1/explore/getDownload` | [`POST /api/channel/community/getExploreDownload`](../apps/server/src/routes/channel/community/getExploreDownload.ts) | 申请项目文件的下载地址，供本地工作区导入。 |
| 36 | `POST /web/toonflow/explore/getUploadSignature` | [`POST /api/channel/community/getExploreUploadSignature`](../apps/server/src/routes/channel/community/getExploreUploadSignature.ts) | 为封面、视频或项目 ZIP 压缩包申请上传签名。 |
| 37 | `POST /web/toonflow/explore/uploadProject` | [`POST /api/channel/community/uploadExploreProject`](../apps/server/src/routes/channel/community/uploadExploreProject.ts) | 提交作品标题、说明及已上传的封面、视频和可选项目文件标识，返回提交编号与状态。 |
| 38 | `POST /web/sponsor/getSponsorList` | [`GET /api/channel/community/getSponsorList`](../apps/server/src/routes/channel/community/getSponsorList.ts) | 打开“关于”面板时，读取赞助商名称、标志和介绍。 |
| 39 | `POST /web/toonflow/home/getAdvertisements` | [`GET /api/channel/community/getAdvertisements`](../apps/server/src/routes/channel/community/getAdvertisements.ts) | 获取顶部横幅、轮播参数、侧栏广告和跳转配置。后端保留路由，当前 Web 源码和构建产物均未找到调用入口。 |

第 38、39 项本地使用 GET，服务端转为 POST 请求云端。

## 模型调用

本机官方文本供应商的基础地址为 `https://api.toonflow.net/v1`，使用 `openai-completions` 协议。媒体路径来自已安装的 `data/providers/toonflow.ts`，版本为 `2.0.6`。账号重新获取供应商源码后，模型、路径及轮询行为可能变化。

[文本模型目录](../apps/server/src/utils/ai/index.ts)、[媒体模型目录](../apps/server/src/utils/media/generation.ts)和[节点选择器](../packages/nodeScaffold/src/nodeAi.ts)均过滤官方供应商。第 40–47 项只描述请求交给该供应商时使用的接口。常规模型选择界面隐藏了这些模型，不能据此推断用户的生成任务经过 Toonflow。

| 编号 | 云端请求 | 本地入口或调用方 | 功能 |
| ---: | --- | --- | --- |
| 40 | `POST /v1/chat/completions` | [`POST /api/ai/generate`](../apps/server/src/routes/ai/generate.ts) 或 [Agent 运行时](../apps/server/src/agent/runtime/requests.ts) | 文本对话、流式回复、工具调用，以及模型支持的多模态输入。 |
| 41 | `POST /v1/image/generateImage` | [`POST /api/ai/media/generate`](../apps/server/src/routes/ai/media/generate.ts) | 提交文生图、参考图等图片任务，获取任务编号。 |
| 42 | `POST /v1/image/getImageStatus` | 媒体供应商内部轮询 | 查询图片任务状态、失败原因及单图或多图结果。 |
| 43 | `POST /v1/video/generateVideo` | [`POST /api/ai/media/generate`](../apps/server/src/routes/ai/media/generate.ts) | 提交视频任务，按模型支持情况传入提示词、首尾帧或参考素材。 |
| 44 | `POST /v1/video/getVideoStatus` | 媒体供应商内部轮询 | 查询视频任务状态、失败原因和生成结果。 |
| 45 | `POST /v1/tts/create` | [`POST /api/ai/media/generate`](../apps/server/src/routes/ai/media/generate.ts) | 创建语音合成任务，按模型支持情况传入文本、音色和参考素材。 |
| 46 | `POST /v1/tts/getAudioStatus` | 媒体供应商内部轮询 | 查询语音任务状态、失败原因和音频结果。 |
| 47 | `POST /v1/price` | [`POST /api/ai/media/price`](../apps/server/src/routes/ai/media/price.ts) | 根据媒体类型、模型、分辨率、时长和参考素材信息等参数获取估价。 |
| 48 | `GET /v1/balance` | [`POST /api/ai/media/balance`](../apps/server/src/routes/ai/media/balance.ts) | 查询余额和计量单位，按返回内容显示凭证余额、累计消费及充值。 |

**任务状态**　供应商提交任务后立即用 `taskICode` 查询一次。任务尚未结束时，等待 3 秒再查询，单次生成最多等待 60 分钟。[本地任务状态接口](../apps/server/src/routes/ai/media/tasks/status.ts)供前端读取本地任务进度，与第 42、44、46 项的云端轮询分开。

**价格与余额**　[计费模块](../apps/server/src/utils/media/billing.ts)可将相同报价缓存 30 秒，并在本地供应商生成结束后刷新余额。[余额通知流](../apps/server/src/routes/ai/media/balanceEvents.ts)由本地服务向前端推送，未单独计为云端接口。

## 匿名统计

| 编号 | 云端请求 | 调用方 | 功能 |
| ---: | --- | --- | --- |
| 49 | `POST /web/telemetry/report` | [Web 前端直接请求](../apps/web/src/lib/anonymousData.ts) | 发送本次会话的累计使用统计，当前本机关闭。 |

开启后，前端在初始化时上报一次，之后每 60 秒上报，页面转为隐藏或触发 `pagehide` 时也会尝试上报。

| 数据类别 | 请求体中的信息 |
| --- | --- |
| 标识与时间 | 匿名标识、会话标识、启动时间、上报时间、上报序号、可见时长、活跃时长和交互采样次数。 |
| 软件与环境 | 应用版本、是否为桌面端、系统平台、浏览器及语言。 |
| 项目与模型 | 项目数量、是否有项目打开、文本供应商和模型数量、媒体配置数量。 |
| 画布与操作 | 节点总数、连线总数、按类型统计的节点数量、页面和操作事件计数。 |
| Agent | 启动、成功、失败、取消次数及相应耗时。 |

## 桌面更新

[更新源配置](../apps/server/src/utils/desktop/index.ts)默认使用 `https://api.toonflow.net/web/version/desktopUpdates/`。下表的文件名拼接在该地址之后，全部使用 GET。切换为 GitHub 或自定义源后，实际域名和文件名可能变化。

| 平台 | 官方源相对文件名 | 用途 |
| --- | --- | --- |
| Windows | `{channel}-win-{arch}-update.json` | 获取版本清单及完整包文件名。 |
| Windows | `{channel}-win-{arch}-{currentHash}.patch` | 下载从当前构建开始的增量补丁。 |
| Windows | `{manifest.artifact.file}` | 按清单下载完整 `.tar.zst` 更新包。 |
| macOS | `stable-macos-{arch}-update.json` | 获取稳定版更新清单。 |
| macOS | `stable-macos-{arch}-{targetHash}.pkg` | 下载目标构建的安装包。 |
| Linux | `stable-linux-{arch}-update.json` | 获取稳定版 DEB 更新清单。 |
| Linux | `stable-linux-{arch}-{targetHash}.deb` | 下载目标构建的完整 DEB 包。 |
| Linux | `stable-linux-{arch}-{currentHash}.deb.patch` | 下载适用于当前构建的增量补丁。 |

`channel` 是更新渠道，`arch` 是处理器架构，`currentHash` 和 `targetHash` 分别是当前和目标构建标识。桌面端通过 [`POST /api/desktop/update/check`](../apps/server/src/routes/desktop/update/check.ts) 检查版本，通过 [`POST /api/desktop/update/download`](../apps/server/src/routes/desktop/update/download.ts) 下载更新。

[自动更新逻辑](../apps/web/src/stores/desktopUpdate.ts)启动时检查一次，之后每 15 分钟判断是否满足检查条件。窗口隐藏、近期没有操作、开发渠道或已有更新任务等情况下会跳过自动检查。

## 动态文件地址

客户端或服务端会继续访问云端响应返回的地址。实际域名可能属于对象存储、CDN 或其他站点。下表只列出来源字段，不记录临时签名或完整下载链接。

| 方法 | 地址来源 | 用途 |
| --- | --- | --- |
| PUT | 第 28 项返回的 `uploadUrl` | [上传插件封面或演示视频](../apps/web/src/components/settings/panels/pluginMarket/uploadPluginDialog.vue)。 |
| PUT | 第 36 项返回的 `uploadUrl` | [上传作品封面、视频和可选项目压缩包](../apps/web/src/pages/home/pages/explore/publishWorkDialog.vue)。 |
| GET | 第 25 项插件条目的 `link` | [安装插件时下载文件](../apps/server/src/lib/pluginMarket.ts)。 |
| GET | 第 35 项返回的 `downloadUrl` | [下载作品项目并导入工作区](../apps/web/src/pages/home/pages/explore/exploreDetail.vue)。 |
| GET | 第 32–34 项中的封面、头像、视频和节点媒体地址 | 在探索列表、作品详情和制作过程中加载资源。 |
| GET | 第 42、44、46 项返回的媒体结果地址 | 生成结果以 URL 返回时，下载图片、视频或音频。 |
| GET | 第 38 项赞助商的 `logoUrl` | 在[关于面板](../apps/web/src/components/settings/panels/about/index.vue)加载赞助商标志。 |

### 官网与控制台链接

以下地址用于浏览器页面跳转，不计入固定 API 数量。

| 页面 | 地址 |
| --- | --- |
| 官网 | [toonflow.net](https://toonflow.net/) |
| 官方模型平台 | [api.toonflow.net](https://api.toonflow.net/) |
| 账号控制台 | [账号信息](https://api.toonflow.net/console/preview) |
| 插件控制台 | [插件管理](https://api.toonflow.net/console/plugIn) |

## 源码索引

| 要核对的问题 | 仓库入口 |
| --- | --- |
| 云端地址、请求方法和响应校验在哪里定义？ | [渠道选择](../apps/server/src/utils/channel/index.ts) · [云端适配器](../apps/server/src/utils/channel/toonflow.ts) · [接口类型](../apps/server/src/utils/channel/types.ts) |
| 本地路由怎样连接云端？ | [路由注册表](../apps/server/src/router.ts) · [渠道路由](../apps/server/src/routes/channel/) · [内置供应商](../apps/server/src/utils/media/builtin.ts) |
| 启动时为什么会下载供应商？ | [创作端启动](../apps/web/src/bootstrap/creation.ts) · [设置加载与供应商刷新](../apps/web/src/stores/settings.ts) · [本地安装入口](../apps/server/src/routes/providers/account/install.ts) · [供应商解析与保存](../apps/server/src/utils/media/provider.ts) |
| 首页与工作区何时发出请求？ | [首页作品预览](../apps/web/src/pages/home/pages/home/index.vue) · [工作区入口](../apps/web/src/pages/workspace/index.vue) · [余额刷新与订阅](../apps/web/src/lib/providerBilling.ts) |
| 桌面更新如何拼接文件名？ | [Windows](../apps/desktop/src/update/windowsUpdater.ts) · [macOS](../apps/desktop/src/update/macPkgUpdater.ts) · [Linux](../apps/desktop/src/update/linuxDebUpdater.ts) · [清单与下载](../apps/desktop/src/update/packageDownload.ts) |
