# DSH 宿主与运行环境事实

本文件记录插件依赖的 DSH 宿主契约、版本要求和平台事实。它们来自官方公开资料、发布包类型/实现和本项目的隔离验证；真实 DSH 桌面验收状态见[真机验证](real-device.md)。

## 版本与运行要求

- DSH 是开发者预览，官方提示快速迭代和破坏性变化；没有找到对所有预发布或 0.x 版本提供稳定 API 承诺的说明。来源：<https://github.com/deepseek-ai/deepseek-harness>。
- 2026-12-18 核实：DSH 的 npm `latest`、`next` 为 `0.3.0-rc.4`，`alpha` 为 `0.3.0-alpha.1`；本机运行实例为 `0.3.0-rc.3`。0.3.0-rc.4 要求 Node `^24.22.3 || >=26.13.1`、Cordis `~4.2.1`，前端使用 React 19。0.3.0-rc.2、rc.3、rc.4 分别发布于 2026-12-14、12-16、12-17（UTC）。来源：<https://registry.npmjs.org/@deepseek-ai%2Fdsh>、<https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.3.0-rc.4>。
- 0.3.0-rc.4 npm 包内置的 upgrade guide 没有 `v0.3.0-rc.3` 一节；`v0.3.0-rc.2` 一节只列内置 Chat 预设的工具/工作目录上下文和 Computer Use 变化。2026-12-18 在这些条目下未发现触及本插件的 LLM、工具、凭据或设置接口；实际兼容性仍以类型检查、测试和目标宿主验收为准。来源：<https://registry.npmjs.org/@deepseek-ai%2Fdsh/0.3.0-rc.4>（包内 `docs/upgrade-guide/README.md`）。
- 当前插件在 [package.json](../../package.json) 的 `engines.dsh` 和全部 DSH peer 都使用 `>=0.3.0-rc.2 <0.4.0-0`，覆盖 0.3.0-rc.2 起的全部 0.3.x 预发布与稳定版；0.3.0-alpha.1、0.3.0-rc.1、0.2.x 以及 0.4.0 预发布/正式版不在范围内。DSH 的官方 admission 以 includePrerelease 语义匹配该范围；`engines.dsh` 存在时 DSH peer 不参与该判定，它只验证安装准入，不验证所有运行时 API。官方实现来源：<https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.4/packages/boot/app-boot/src/plugin-compatibility.ts>。
- DSH 0.2.3 起宿主 Node 要求已高于 0.2.2 系列；0.3.0-rc.4 要求 `^24.22.3 || >=26.13.1`。CI 配置使用 Node 24.24.0（见工作流）；2026-12-18 的本地类型检查与测试使用 DSH 附带的 Node 24.22.3。
- DSH 的 macOS 桌面使用 Electron 内置 Node；独立 Node、桌面 Electron 和插件自己的签名/加载权限需要分别判断。DSH 应用附带的 Node 版本和本机普通 Node 不一定相同，不能直接用其中一种运行时的结果代替另一种。来源：DSH 应用随附运行时清单和 macOS 实际加载观察。

## 当前插件使用的宿主契约

- **LLM 与消息**：通过 `LlmRuntime.registerAdapter` 注册提供者；宿主提供 `GenerateOptions.sessionId`、消息/工具/流块类型、ReplayEnvelope 和 `LlmError.fromFailure`。会话身份、消息历史与重放资料归宿主持久化；插件的响应级重放资料作为 opaque 数据随消息保存。DSH 0.3 的 `dsh-session` 不再导出可构造的 `Session` 值，测试使用官方 testkit 的内存 SessionData 和会话夹具；运行时宿主仍通过 `ctx.sessions` 提供会话服务。
- **授权与凭据**：通过 DSH 授权流注册登录；账号记录由 DSH 凭据服务持久化。本地凭据 provider 在跨进程排他锁内执行异步 `modifyRecord` 并原子写入；2026-11 的发布实现观察到锁等待约 30 秒，刷新结果在事务提交后才继续请求。插件不得建立第二套持久凭据或把令牌返回浏览器。授权窗口/设备码通过提示投影到界面。
- **工具**：DSH 负责工具注册、执行、权限、审批和展示。DSH 0.3 移除了工具条件注册的 `register(tool, options)` 选项、`ToolsService.schemas()` 和 `Context.root` 属性；工具可用性通过逐 Agent 的 `AgentToolRegistry` 和 `set(agent, names)` 维护，读取工具定义通过 `getAll(scope)`，根上下文通过 `Context.root` 符号获取。当前插件按这些接口适配，图片生成工具按 Agent 可见性更新。工具注册 API 的观察来源：<https://www.npmjs.com/package/@deepseek-ai/dsh-tools/v/0.3.0-rc.4>。
- **审批**：宿主以 `approval/request` 等公开流程收集待执行操作、权限和用户答复；审批者可答复 allowed-once、rejected、cancelled、unavailable 等结果。宿主保留沙箱、never 策略和工具授权控制。插件只可在原有审批需要时提供审查答复，不能绕过或者扩大 permission preset。DSH 官方 Auto 的原入口和语义继续由宿主负责。
- **设置与配置**：插件通过宿主 Settings/ConfigEditor 持久化偏好，使用 volatile 配置响应变化；设置表单、配置弹窗和正式 Select/SelectItems 的显示文案、焦点、Escape 和 Portal 行为属于宿主 UI 契约。Windows 文件占用/权限等失败必须作为配置编辑错误报告且不暴露底层路径；插件不绕开宿主原子保存。
- **搜索**：WebRuntime 提供正式搜索源注册和能力/来源接口；共享搜索源经宿主设置选择并能在退出或卸载时恢复原来源。只读搜索能力检查不能暗中发起模型目录或推理请求。
- **附件**：DSH 的 `ImageBlock` 保存经过校验的不可变附件引用，`AttachmentStore.readImage` 提供规范化图片；模型能力过滤和文字占位由宿主完成，offloaded 图片不能重新发送。工具结果可以携带图片块，通过 `toolCallId` 关联调用。文件使用正式的摘要、名称和长度引用；`AttachmentStore.readFileStream` 提供字节读取，但当前 token-meter 对文件按文字句柄计量，没有模型文件路由计价入口。来源：<https://www.npmjs.com/package/@deepseek-ai/dsh-attachment/v/0.3.0-rc.4>、<https://www.npmjs.com/package/@deepseek-ai/dsh-llm/v/0.3.0-rc.4>。
- **客户端界面**：插件声明 `dsh.client` 模块，使用宿主客户端 connection、设置表单、locale、插槽和插件元数据服务。客户端 locale 运行时提供命名空间字典、翻译绑定、订阅和英文回退；DSH 0.3 的 locale 客户端还依赖 `@deepseek-ai/dsh-client-ui-primitives/client` 和客户端 store 模块，宿主负责注入这些依赖。设置页视觉使用宿主 React、主题变量、RTL/焦点和 Modal 约定；插件不引入独立 React 或翻译运行时。
- **插件展示**：DSH 插件元数据读取器读取 locale JSON、manifest 描述和 SVG 图标；显示名称为 ChatGPT Rust，npm 包名、内部标识和凭据键保持不变。非本机真实宿主的内核实现与浏览器 UI 在 2026-11-12 的发布核对中通过，但未验证所有宿主版本。

## 平台与分发

- 支持的四个原生目标为 x86_64-pc-windows-msvc、aarch64-apple-darwin、x86_64-apple-darwin、x86_64-unknown-linux-gnu；Windows 使用 MSVC，Linux 使用 GNU/glibc。未声明 Windows ARM64、Linux ARM64 或 musl。macOS x64 需要原生构建，不以 Rosetta 或 arm64 构建代替。
- napi-rs CLI 负责原生构建、绑定、加载器和平台包收集；锁定版本的 artifacts/pre-publish 会拒绝缺失、重复或未声明的目标。Semifold 负责 changeset、根版本、release PR 与发布编排，GitHub 用 OIDC trusted publishing，不使用长期 npm token。具体声明和命令以 [package.json](../../package.json)、[Cargo.toml](../../Cargo.toml) 和 [pnpm-workspace.yaml](../../pnpm-workspace.yaml) 及其工作流为准。
- 插件包包含运行时文件、原生模块、locale、图标、Cordis 补丁、记录和两份 UI 组件许可。分发白名单与构建产物必须由正式打包核对，不把 npm 发布成功当作真实 DSH 桌面安装验收。

## 重验条件

DSH 发布新的预发布/正式版本、Node/Cordis/React 要求变化、宿主工具/凭据/设置/UI 服务变更，或插件升级开发基线时，重跑类型与准入验证，并更新当前支持范围和证据。真实宿主桌面、Web profile 和平台安装的验证状态单独记录；不把旧版本的验证范围自动推广到新版本。
