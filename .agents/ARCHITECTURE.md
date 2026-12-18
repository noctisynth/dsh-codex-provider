# 架构与实现约束

本文件说明模块职责、依赖方向、代码禁则和工具链归属。具体行为和协议细节见[产品规范](specs/product.md)、[原生插件技术方案](specs/native-plugin.md)与[会话缓存规范](specs/cache-stability.md)。

## 模块与职责

| 模块 | 职责 |
| --- | --- |
| `src/`（Rust 核心） | 官方认证、令牌刷新、模型目录、Responses 请求与 SSE 事件、用量和错误转换、napi-rs 绑定。只通过安全绑定接口暴露异步操作和对象流。 |
| `plugin/`（DSH 宿主适配） | 注册插件、LLM 适配器、账号与凭据事务、设置与界面后端、搜索、审批、额度、图片生成工具、模型目录与推理元数据映射。通过 DSH 公开服务完成宿主集成。 |
| `client/`（浏览器界面） | React 设置面板、登录与账号界面、侧边栏入口；使用宿主 React、locale、插槽、设置表单、受信 RPC 和样式变量。 |
| `shared/` | 宿主与浏览器共用的类型、文案键和纯函数。 |
| `test/` | Rust 单元测试之外的正式宿主服务、节点测试和打包加载回归。 |
| 构建与发布 | napi-rs 负责原生构建、绑定生成和平台产物；tsdown/Tailwind 负责宿主与浏览器产物；Semifold 负责 changeset、版本和发布编排。 |

DSH 拥有凭据持久化、设置、会话与历史、工具执行、权限与审批、上下文预算和压缩。本插件拥有所选认证与请求协议、模型目录转换、Responses 到宿主事件的投影、缓存前缀与重放资料，以及上述功能的宿主适配。插件不建立第二套凭据、会话、压缩或工具执行系统。

浏览器只通过宿主受信 RPC 访问插件后端；凭据、完整授权 URL 和原始令牌不进入浏览器、文档、日志或测试数据。

## 依赖方向

- 宿主按公开的服务和插槽接口加载插件；插件不复制宿主内部组件、不修改宿主代码，不依赖私有路由或实现细节。
- TypeScript 宿主适配调用 Rust 核心的 napi-rs 导出；Rust 核心不依赖 DSH 的 TypeScript 或界面层。通过 napi-rs 直接集成，不使用子进程标准输入输出作为原生传输；不依赖 Pi 作为认证或推理中间层。
- 浏览器界面依赖宿主提供的 React、RPC、locale、设置表单和插槽，不直接访问网络、凭据或原生模块。
- 缓存与重放遵循[会话缓存规范](specs/cache-stability.md)：宿主继续拥有会话身份和消息历史，适配器透传身份并由 Rust 维护请求级前缀与重放资料；不得同时建立第二套活跃上下文或历史副本。
- 原生文件、Fast 等待决设计见[提案](proposals/)；未实施前不增加对应配置、分支或后台探测。

## 关键依赖

精确版本以 [package.json](../package.json)、[Cargo.toml](../Cargo.toml) 和锁文件为准，不在文档中重复维护。选型及边界如下：

- 原生构建、绑定、加载器和平台产物使用官方 napi-rs 工具，不另造原生加载、绑定生成或交叉编译框架。
- OAuth/OIDC 使用 `openidconnect` 的 OAuth 重导出、PKCE 和 ID token 校验，不为同一职责重复引入另一套 oauth2 或 JWT 库；HTTP/TLS 使用 `reqwest` 的 rustls/json/stream 能力，不复用阻塞式客户端。
- SSE 分帧使用 `eventsource-stream` 和 `futures-util`，事件生成使用 `async-stream`，不引入额外后台队列；临时登录回调用 `axum` 监听，不建立常驻管理服务；取消使用 `tokio-util` 的 `CancellationToken`。
- 数据与错误使用 `serde`、`serde_json`、`thiserror` 的边界类型，不建通用 schema 框架；host ID 使用 `uuid` v4；系统浏览器打开使用 `open` 库，不写平台命令分支。
- 不引入 OpenAI 社区 SDK 或额外兼容层，基于公开协议类型和所需的 HTTP 能力实现认证与目录/Responses 映射；配置 schema 使用宿主同版本生态的 `@deepseek-ai/schemastery`。
- 界面、构建和发布使用 Base UI/shadcn、Tailwind、tsdown/Oxc、tsrs、Biome、napi-rs 和 Semifold 的既有职责；不并行引入第二套 UI、编译器或发布工具。

## 代码与 UI 约束

- 采用满足已确认需求的最小实现；不增加未要求的功能、配置、抽象或推测性防御。协议和平台边界要求的校验必须保留，不为简单逻辑引入庞大依赖或重复实现协议、密码学和稳定胶水。
- Rust 使用一个 library crate，按 `auth`、`session`、`transport`、`responses`、`binding` 的业务职责组织模块。只使用官方 napi-rs 构建、加载器和绑定生成，不另造原生加载或交叉编译框架。避免不必要的 `unwrap`、`expect` 和 `unsafe`；可恢复错误经 `Result` 传播，必要 `unsafe` 须说明局部安全条件和替代方案。
- TypeScript 代码使用 tsdown（Rolldown/Oxc）打包，使用 tsrs 检查类型；遇到真实不兼容时报告，不静默换编译器。TypeScript、TSX、测试与自有配置统一使用 Biome，采用单引号、2 空格缩进和 Tailwind 4 支持；生成文件不纳入格式治理。Rust 通过 fmt 和全部目标的 Clippy。
- 界面优先复用 shadcn/ui 与 Base UI，样式采用 Tailwind 和 `cp:` 前缀，避免全局 CSS、手写非 Tailwind 样式及内联样式，不污染宿主界面。颜色、圆角、字体和焦点行为遵循 DSH；宿主模态框内的 Portal、焦点边界和许可随组件维护并随包分发。
- ChatGPT、DSH 的协议与宿主契约以实施时最新官方公开资料为准。不从旧实现、成功登录或某个版本的响应推断协议兼容性；协议、宿主或依赖变化时同步更新受影响的规范、证据与验证。
- 浏览器产物与宿主共享 React 运行时；不引入第二套 i18n 运行时或持久化语言配置，不复制宿主组件来完成宿主已有职责。
- 生产依赖和开发依赖的精确版本以 [package.json](../package.json)、[Cargo.toml](../Cargo.toml) 和 [pnpm-workspace.yaml](../pnpm-workspace.yaml) 为准；不在文档中重复维护版本号。

## 验证与发布

- 验证与风险相称：授权与身份校验、刷新一致性、流式事件、工具调用、取消、宿主加载和发布产物属于主要检查；不为实现细节镜像编写测试，不新增缺少实际依据的门禁。不以阶段名称缩减交付标准；仍有功能性缺口时保持未完成状态。
- 项目提供的检查入口见 [package.json](../package.json) 的 `scripts`，CI 编排见 [CI 工作流](../.github/workflows/)。离线测试通过、原生构建成功和发布成功分别记录，不能替代真实 DSH 宿主、真实账号或真实上游请求的验收。
- DSH 宿主发布频繁。`engines.dsh` 与 DSH peer 使用已核验的 0.3.x 兼容范围（当前 `>=0.3.0-rc.2 <0.4.0-0`），不要把整份支持范围锁在单个 RC；开发 SDK 固定到最新精确版本。调整范围前读取 DSH upgrade guide、运行类型检查和测试，真实宿主验收仍按待办记录。
- 原生构建与平台产物由 napi-rs 负责，changeset、版本、release PR 和发布由 Semifold 负责。CI 按声明的四个原生目标构建、测试并验证打包加载；不增加第二套发布编排。
- 影响发布产品的变更按现有流程记录 changeset；纯上下文修改不创建 changeset。未经明确授权不升级版本、不发布、不手工消费 changeset。
- 向活动 DSH 安装或更新插件时使用官方 CLI 或桌面安装器，核对归档内容和原生加载；不直接编辑活动宿主的插件依赖文件，不自动覆盖用户已有插件。
