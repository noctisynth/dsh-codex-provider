# 宿主兼容范围与 Codex 版本更新验证

编号：EVIDENCE-057。日期：2026-11-19；更新：2026-12-15。适用：DSH 宿主准入和依赖更新、Codex 模型目录兼容参数更新。

## 官方来源与观察

- DSH 官方发布为 0.2.2-rc.5，GitHub 发布于 2026-11-18 12:51:39 UTC，npm 发布于同日 13:17:23 UTC；核实时产品包 latest 与 next 均指向该版本。依据：<https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.2-rc.5>、<https://registry.npmjs.org/@deepseek-ai%2Fdsh>。GitHub 未认证 REST 查询因限流返回 403；发布页、Atom 与 npm 元数据交叉核对，不将失败的 REST 查询记为验证成功。
- Codex 官方最新正式版本为 0.170.0，GitHub 发布于 2026-11-18 03:40:48 UTC，npm 发布于同日 03:45:45 UTC；更高的 alpha 和平台预发布包不作为正式版。依据：<https://github.com/openai/codex/releases/tag/rust-v0.170.0>、<https://registry.npmjs.org/@openai%2Fcodex>。此前固定值为 0.167.0，本次只更新模型目录兼容参数，不引入 Codex 运行时依赖。
- 官方将 DSH 定位为开发者预览，并提醒快速迭代和破坏性变化；未找到整个 0.2.x 或所有 RC 的稳定 API 承诺。SemVer 对 0.y.z 和预发布也不提供这种保证。依据：<https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/dsh-v0.2.2-rc.5/README.md>、<https://semver.org/>。这是官方声明及规则，不是从版本号推导的兼容验收。
- DSH 的自有 engines.dsh 优先于 DSH peer 范围，并以 includePrerelease=true 判断；该检查是安装/启动准入，不验证运行时 API。依据：<https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/dsh-v0.2.2-rc.5/packages/boot/app-boot/src/plugin-compatibility.ts>。
- 官方源码对照确认 LlmError 构造函数从 rc.2 起将任意字符串限制为内置错误码，同时提供 fromFailure 承载完整 LlmFailure；rc.1 没有这个入口。既有 PERMISSION、PROVIDER_ERROR 不在新版内置码集合，不能靠强制转换伪造兼容。依据：<https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/dsh-v0.2.2-rc.1/packages/llm/llm/src/index.ts>、<https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/dsh-v0.2.2-rc.2/packages/llm/llm/src/index.ts>、<https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/dsh-v0.2.2-rc.5/packages/llm/llm/src/error.ts>。

## 本次实施与边界

用户确认选择 rc.2 起的 0.2.2 系列。统一 engines.dsh 与 DSH peer 为 >=0.2.2-rc.2 <0.2.3-0；上界中的 -0 明确排除下一补丁版本的预发布，避免 includePrerelease=true 使其漏入。未来同系列自动准入是维护政策，不是未来 API 或桌面交互已验证的结论。

所有直接 DSH SDK 开发依赖固定为 0.2.2-rc.5，四个原先仅自动安装的 peer 也纳入精确开发基线，避免解析到 rc.4 后形成混合运行时。逐个核对所用官方包的 rc.5 元数据可用；不使用各子包可能过时的 latest 标签。保持 Cordis、schemastery、非 DSH 工具及 Rust 依赖版本不变。Node 最低版本对齐宿主的 24.9.0。应用随附的 24.21.0 已完成依赖管理、类型和格式检查，但本机 macOS 签名策略拒绝它加载 Lightning CSS 原生模块；直接加载实测返回 Team ID 不一致，而不是文件缺失。使用既有普通 Node 24.11.0 验证 CSS 与插件原生扩展可正常加载，后续构建、行为测试及 CI 使用此版本，不修改签名或系统安全设置。

pnpm 因 rc.5 发布时间较近，按其机制记录仅针对所需包与精确 rc.5 的 minimumReleaseAgeExclude；不关闭全局发布时间防护，不使用通配豁免。安装禁用生命周期脚本，最终 peer 检查无问题。

使用正式 fromFailure 保留错误 code、message、status、requestId 与 cause，不重映射已有错误分类，不加入旧版回退。Codex 浏览器和设备码路线的模型目录固定 client_version=0.170.0；SIWC 不附加该参数。未改变实际推理请求、凭据、路由、模型目录解析或缓存机制。

## 验证结果

- 已通过：Rust fmt、全部目标/全部 feature Clippy（warnings 作为错误）、61 项 Rust 单元测试。
- 已通过：新版 SDK 下两套 Oxc tsrs 类型检查、Biome 全量检查；pnpm peer 检查无问题，frozen-lockfile 安装不需重新解析。
- 已通过：初始本机 Semifold 0.3.4 的只读发布计划，预计由 0.1.0 升至 0.2.0；当时因提高宿主和 Node 下限，changeset 记录 minor 意图，未手工消费变更集或改根包版本。此处是本机实施阶段的历史结果，后续线上验证与用户确认的发布意图修正见下节。
- 已通过：napi-rs 官方 release 构建和原生加载、Tailwind/tsdown 的宿主与浏览器构建。本机原生 CLI 在项目父目录创建官方 staging，首次受沙箱限制失败，经单次授权后完成；未改造构建流程。JS 构建保留第三方模块的 use client 提示，无构建错误，不据此宣称浏览器集成已验收。
- 已通过：Node 24.11.0 下 41 项 Node 测试（含子测试），覆盖正式宿主错误归一化、AUTH/额度/上下文/传输/超时、PERMISSION 与 PROVIDER_ERROR 原分类、取消终态、恢复重放、图片、审批、搜索及侧边栏偏好。首次新增取消场景错误地期望 error 终态，实际 ABORTED 正确映射为 aborted；仅修正测试预期，未更改取消行为，重跑全部通过。
- 已通过：rc.2 至 rc.5、未来同系列 RC 和正式版的准入边界、rc.1 与下一补丁/次版本预发布的拒绝、SDK 精确基线一致性；根归档及官方平台包回退在当前 macOS arm64 上的实际原生加载。不代表其他三目标实际构建或桌面交互验收。

## 本机实施阶段未执行事项

本机实施阶段未读取或刷新真实凭据、调用模型或目录后端、修改活动 DSH 安装、推送、消费版本或发包、合并 release。后续按用户追加授权完成的推送与四目标 CI 分开记录，不将本机结果当作远端证据。既有 rc.1 桌面验收仅是历史证据，不重标为 rc.5 或整个范围的桌面验收；rc.2 完整宿主、未来 RC、真实 UI 焦点/菜单定位及真实搜索、图片、取消和缓存收益仍不由本次离线检查替代。

## 0.1.2 发布准备修正（2026-11-19）

用户后续授权推送实施成果，并要求准备 0.1.2 和监听线上流水线。主分支已同步已有的 0.1.1 发布基线。首次主分支运行的四个原生目标、质量检查、归档加载、完整产物收集及 Semifold 0.3.5 发布准备均成功；依据：<https://github.com/noctisynth/dsh-codex-provider/actions/runs/44482844850>。Semifold 正确根据当时 minor 意图生成 PR #3 的 0.2.0 计划，实际发包步骤按版本准备分支跳过；这是流水线路由正确、但目标编号与用户期望不一致，不是已经发布 0.2.0。

用户进一步明确授权将现有 changeset 改为 patch，单独线性提交并推送，使 Semifold 从 0.1.1 准备 0.1.2，再继续监听新主分支与更新后的 release PR 检查。不手工修改根包版本、消费 changeset、合并发布 PR 或执行发包；原有未提交内容保留。该修正仅改变发布编号意图，不恢复 rc.1 支持、不降低 Node 要求，也不回滚错误接口与 Codex 版本更新。

## 最新预发布准入补齐（2026-11-26）

- 观察：npm 的 latest、next 仍为 0.2.2-rc.5，alpha 为 0.2.3-alpha.2，后者发布于 2026-11-22 09:57:12 UTC；GitHub 发布订阅的最新条目同为 dsh-v0.2.3-alpha.2。最新发布与 latest 标签不等价，不从版本编号推断上游发布策略。来源：<https://registry.npmjs.org/@deepseek-ai%2Fdsh>、<https://github.com/deepseek-ai/deepseek-harness/releases.atom>。GitHub 未认证 REST 查询返回 403，未作为成功证据。
- 用户确认新版已支持；本次仅修复声明。此前上界排除了整个 0.2.3 预发布系列，现按 SPEC-001 精确加入该版本，不自动放开其他 alpha、RC 或正式版，也不启用兼容性豁免。
- 官方目标版本的准入逻辑仍优先 engines.dsh、否则检查 DSH peer，且包含预发布比较；与当前开发基线使用的判断一致。来源：<https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/dsh-v0.2.3-alpha.2/packages/boot/app-boot/src/plugin-compatibility.ts>。未据此声称其他运行时 API 均已验证。
- 已通过：Node 24.11.0 下 2 项正式宿主准入回归，覆盖 engine 与 peer 两条分支的 20 个版本样例（含目标版本、构建元数据、旧下限、相邻 alpha/RC/正式版），以及 peer 范围和精确开发基线一致性；针对性 Biome、两套 Oxc 类型检查和 diff 空白检查通过。
- 新增 patch changeset；Semifold 0.3.4 的只读计划通过。计划仍为 0.1.2 → 0.2.0，原因是原已提交的模型请求代理 minor 意图；本次不修改该既有意图，不手工更新版本或消费变更集。
- 保持开发依赖、锁文件、业务代码及已有未提交专题不变；不重新构建或安装插件，不调用真实模型、不读取凭据。本次验证是兼容性声明和边界回归，不是 0.2.3-alpha.2 的完整桌面集成验收。

## Codex 最新正式版本更新（2026-12-15）

- 观察：核查时 Codex 官方最新正式版本为 0.177.4，GitHub 发布于 2026-12-12 22:01:05 UTC，npm latest 于 2026-12-12 22:05:14 UTC 指向该版本；当时更高的 0.178.0、0.179.0 预发布不作为正式版。依据：<https://github.com/openai/codex/releases/tag/rust-v0.177.4>、<https://registry.npmjs.org/@openai%2Fcodex>。GitHub 未认证 REST 查询返回限流 403，改由发布 Atom 与 npm 元数据交叉核对，未将失败查询记为成功证据。
- 用户要求将上报的 Codex 版本号设置为最新。本次仅把两种 legacy 路由共用的模型目录查询参数 client_version 由 0.170.0 改为 0.177.4；保持 SIWC、实际推理请求、凭据、路由、目录解析与缓存、项目版本及构建配置不变，不增加版本发现、配置或运行时依赖。
- 已通过：cargo fmt --all --check、cargo clippy --all-targets --all-features -- -D warnings、61 项 Rust 单元测试；Node 24.11.0 下两套 Oxc tsrs 类型检查、Biome 全量检查和 43 项 Node 测试。未新增针对该常量的测试；未调用真实模型或真实目录接口，不能据离线构建结果声称新版本目录或模型推理已验证。未安装、推送或发布。

## DSH 0.3.0-rc.2 完整适配（2026-12-15）

- 观察：npm 的 latest、next 均指向 0.3.0-rc.2，alpha 为 0.3.0-alpha.1；GitHub 发布 0.3.0-rc.2 于 2026-12-14 08:56:12 UTC。该版本要求 Node ^24.22.3 || >=26.13.1、Cordis ~4.2.0，并将前端升级至 React 19。来源：<https://registry.npmjs.org/@deepseek-ai%2Fdsh>、<https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.3.0-rc.2>、<https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.3.0-rc.1>。
- 用户确认采用完整适配，并明确只保留 0.3.0-rc.2；不再声明 0.2.2 系列或 0.2.3-alpha.2。该决定是用户确认的支持政策，不是从版本号推断的兼容保证。
- 以 0.3.0-rc.2 的类型声明检查原实现，确认的接口差异包括：ToolsService.register 不再接收条件选项（改为逐 Agent 的 AgentToolRegistry）、ToolsService.schemas 改为 ToolRegistry.getAll、Context.root 属性改为 Context.root 符号、dsh-session 不再导出可构造的 Session 值、ProfileContext.overlays 改为 overlayPaths、客户端 locale 运行时依赖的 ui-primitives 入口改为子路径。上述是本地类型检查的观察，不等同真实宿主运行结果。
- 实施：所有直接 DSH 开发依赖固定为 0.3.0-rc.2；Cordis 4.2、React 19、Node 最低 ^24.22.3 || >=26.13.1，CI 与本次验证使用 Node 24.24.0；移除旧 0.2.2-rc.5 的发布时间豁免，默认供应链策略下冻结锁文件检查通过。图片生成工具按 AgentToolRegistry 为每个 Agent 更新可用性，监听 Agent 创建与凭据记录更新；审批上下文改用宿主工具表；根上下文检查使用 Context.root 符号；会话相关测试使用官方 testkit 的内存 SessionData 与测试夹具；React 类型去重使用 @types/react 19.3.3 精确覆盖，避免测试渲染器与插件使用的 React 19 类型不一致。
- 已通过：Node 24.24.0 下两套 Oxc tsrs 类型检查、Biome 全量检查、43 项 Node 测试和 Tailwind/tsdown 构建；其中 Node 测试使用正式 DSH 0.3.0-rc.2 的 LLM、工具、设置、会话测试夹具和 locale 运行时，并覆盖 DSH 准入边界与插件挂载。既有 Rust fmt、全部目标 Clippy 和 61 项单元测试保持通过；本次 DSH 适配未修改 Rust 代码。
- 未执行真实 DSH 0.3.0-rc.2 桌面宿主或完整 Web profile 集成、真实模型及目录请求、凭据读取、安装、推送或发布；本次结论为类型/行为离线验证和兼容声明，不代表完整桌面或真实上游验收。

## DSH 0.3 CI 构建脚本补充（2026-12-15）

- 推送 DSH 0.3 适配后，x86_64-apple-darwin、x86_64-pc-windows-msvc 和 x86_64-unknown-linux-gnu 原生 job 在 `pnpm install --frozen-lockfile` 阶段失败，错误为 `ERR_PNPM_IGNORED_BUILDS: Ignored build scripts: koffi@3.1.1`；Semifold 版本计划 job 成功，其余 job 当时尚未完成。依据：<https://github.com/noctisynth/dsh-codex-provider/actions/runs/49559562843>。
- koffi 仅由测试夹具 `@deepseek-ai/dsh-agent-loop-testkit` 的自动安装 peer `@deepseek-ai/dsh-fs-local` 引入，当前插件运行时不加载该原生绑定，既有测试也不使用。为避免 CI 执行未被请求的原生构建，在 `allowBuilds` 中显式将 `koffi` 设为 `false`，保留现有 `@parcel/watcher: false`，不放宽供应链策略，不改锁文件。
- 已在空目录使用相同的 package、lockfile 和 pnpm-workspace 配置，在 Node 24.24.0 下执行 `pnpm install --frozen-lockfile`；退出码 0，未再报告 ignored build 错误。该补充修复不改变此前 DSH 适配的验证边界与未验证范围。
