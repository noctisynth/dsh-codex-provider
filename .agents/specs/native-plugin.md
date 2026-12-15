# 原生插件技术方案

本文件说明协议、宿主适配、状态和构建发布。用户可见行为见[产品规范](product.md)，模块职责与代码规则见[架构](../ARCHITECTURE.md)，缓存与重放见[会话缓存规范](cache-stability.md)；外部事实和真实验证见[证据目录](../evidence/)，待决设计见[提案目录](../proposals/)，未完成验证见[待办目录](../todos/)。

## 模型目录与推理

模型目录按当前活动账号及保存的登录方式按需读取。两种 legacy 方式共用 Codex 后端目录和解析路径，SIWC 使用公开模型目录；请求路由与请求头按保存的认证类型选择，不混合不同路线的令牌或凭据。

legacy 模型目录的 `client_version` 是源码中的固定值，取实施时核实的官方最新正式版本，与 Cargo/npm 项目版本分离；不增加运行时版本检测、配置或兼容框架。SIWC 不携带该参数。目录格式和当前模型能力的公开事实见[OpenAI 协议事实](../evidence/openai-protocol.md)。

适配器复用一个账号的目录结果及同一次在途请求，凭据记录更新时失效；失败请求不缓存，不增加 TTL 配置或浏览器目录实现。Rust 解析目录的 `supported_reasoning_levels` 和 `default_reasoning_level`，过滤当前不支持的 Codex Ultra 组合模式，并省略指向 Ultra 的默认档位；保留其余服务端顺序和值，不自行补档。适配器在精确模型解析时提供 DSH 的 reasoning 元数据，缺少可选档位时不猜测能力；同一目录缓存的取消不取消其他调用共享的请求。请求把宿主 `reasoningEffort` 映射到 Responses 的 `reasoning.effort`，已保存的无效 Ultra 选择交由宿主校验拒绝，用户需要重新选择，不自动替换。

Rust 与 napi-rs 保留可选 `context_window`，适配层映射为 DSH 的 `context.contextWindow`。该值表示请求与响应的总容量；不使用 `max_context_window` 增大当前容量，不重复扣除宿主自己的输出预算和余量，缺少字段时不猜测。

已支持的 reasoning effort 在宿主侧提供可读名称，采用当前 Codex 简体中文可见文案；id、有效 `defaultEffort`、服务端顺序和 `description` 保持不变。未知档位保留原名称，不添加目录外选项，不替换宿主模型选择器。

模型目录的 `input_modalities` 映射为宿主支持的文本/图片能力；未声明图片的模型保持文字投影。Fast 速度档尚未实现，见 [Fast 档提案](../proposals/fast-mode.md)。

## 请求、流与取消

宿主消息、工具调用和工具结果通过 Responses 转换。Rust 将文本、推理摘要、工具参数及完成事件转换为 DSH 流块或对象事件；stateless 请求保留加密推理重放资料，响应级重放和缓存所需字段的契约见[会话缓存规范](cache-stability.md)。工具使用非严格函数 schema，工具参数保持原始字符串，完成事件按宿主内容块关联完整 Responses 输出项；不要依赖完成通知中的空数组清空此前已收到的输出。

SIWC 不接受 `max_output_tokens` 和 `temperature`，宿主适配在 SIWC 路线省略这两个字段。DSH 继续负责压缩时机、摘要和预算，插件不增加压缩实现。`store=false`、`stream=true` 和模型/路由选择属于协议要求，不能静默回退到其他路线。

图片适配通过 DSH `AttachmentStore.readImage` 读取用户或工具消息中已验证的规范化图片，编码为 data URL。Rust 将用户图片转换为 Responses `input_image`，将含图片的工具结果转换为同一个 `function_call_output.output` 中按原顺序排列的 `input_text`/`input_image` 数组，保留 `call_id`，并沿用当前图片精度设置。纯文本工具结果保持换行拼接字符串，不把工具图片改写成用户消息。已 offloaded 的图片使用宿主文字占位，不读取或重新发送；插件不读取任意本地路径、不自行上传文件、不改变图片、不增加配置。图片精度使用封闭类型从宿主配置传入原生层，Rust 校验后再写入每个保留图片的 `detail`。

HTTP 错误仅保留 HTTP 状态、标准 `error.message`/`code`/`param`、公开顶层 `detail` 和请求标识；SSE 失败保留事件中的 `message`/`code`/`param`，不展示整份响应体。原生对象流通过内部终止错误事件跨 napi 边界传递这些信息，TypeScript 错误模块转换为 DSH `LlmError`，该内部事件不交给宿主。按机器码和状态映射上下文、额度、认证、限流、服务端与传输失败，不通过解析展示文案猜测分类。SSE 传输中的 `reqwest` 错误保留为网络类型并按超时属性映射 `timeout` 或 `transport`，UTF-8/SSE 解析错误保留为协议错误。不修改原生错误结构、重连或取消语义；上下文恢复沿用 DSH 中间件和既有取消路径。

DSH 适配通过共享 HTTP 客户端发送宿主 `attributionHeaders`，账号和认证资料不进入这些公开应用身份请求头。适配器不依赖模型名称猜测能力；目标宿主类型是消息和工具转换的依据。

## 异步绑定、取消与资源

普通操作导出 async Promise；推理通过 napi-rs `web_stream` 返回对象事件 `ReadableStream`，必要时使用 `AsyncBlock` 完成 JS 线程映射；JS 将其转换成 DSH 要求的迭代事件。优先直接消费 Rust Stream，确需队列时使用有界队列。

请求对象持有 `CancellationToken` 并提供显式取消。JS 将 DSH `AbortSignal`、消费提前结束和插件卸载传递到 Rust，以释放 HTTP 响应、登录监听及其余后台工作；不能假定 `stream.cancel` 自动停止全部后台任务。异步导出使用共享引用和必要内部同步，避免可变 `self` 带来的 `unsafe`；使用安全绑定 API，错误经 `Result` 传播，日志不得携带凭据或 ID token hint。

## 授权、刷新与凭据

三种登录按 SIWC、legacy 浏览器和 legacy 设备码分别封装；legacy 两种方式只共用令牌交换、身份验证、刷新和后端路由。原生边界只接收封闭的登录方式枚举，不接受前端指定端点或凭据字段。账号摘要包含稳定账号键和登录方式；SIWC 保留原 `client_id` 对应账号键，旧记录缺少方式时按 SIWC 处理；legacy 以路线、工作区账号和主体区分，浏览器和设备码更新同一条 legacy 记录，不影响 SIWC。凭据的刷新和退出由 DSH 凭据事务串行持有。

授权流提供已有注册选择和添加账号，通过系统浏览器打开授权入口；完整授权 URL 不作为通知发送到前端。刷新在凭据事务完成并提交后才继续请求；登录完成时合并事务内最新注册集合。账号退出先取消当前插件请求，在事务内调用原生操作并保存清除令牌后的注册，分别呈现已确认远端撤销与仅本地清除的结果。授权状态只通过 DSH 的授权提示和选择接口呈现，取消和卸载会关闭等待中的交互。

### SIWC 授权

先持久化 host ID，绑定 127.0.0.1 临时端口及固定回调路由，再通过宿主能力打开系统浏览器。每次授权由 OAuth 库生成 state、nonce 和 S256 PKCE，业务层补充 ChatGPT 参数；完成动态注册后使用颁发的 client ID 创建 public client、换取令牌并校验 audience。回调校验 state、OAuth 错误、注册 ID，以及 ID token 的签名、issuer、audience、expiry 和 nonce。重新授权要核实原身份后才能替换记录；通过 token 响应的 scopes 判断订阅权限。保存验证后的身份、邮箱、ID token、access/refresh token、注册信息及到期时间，不解析 access token 猜测身份。

刷新按会话串行，使用原注册 client ID，持久化轮换结果后再继续请求；响应缺少新账号资料时保留已验证资料，新身份资料仍需验证。退出按官方远端撤销和本地清除处理，并准确报告未确认的远端撤销。注册按颁发的 client ID 和验证身份隔离；账号选择和添加遵守宿主与官方授权契约。

### Legacy 授权

浏览器登录校验 state 并使用 S256 PKCE；设备码轮询获得授权码和 verifier，再完成对应交换。两种方式通过 OpenID Connect 的 JWKS 校验签名、issuer、audience、expiry 和 access-token hash，不只解码 JWT 即接受身份。验证后的 ID token 提供工作区账号；重新登录及返回新 ID token 的刷新核对主体和工作区。legacy 未请求 nonce，不套用 SIWC 的 nonce 或 direct scope 要求。退出清除此插件保存的本地令牌并保留账号信息，不宣称已完成远端撤销。

### 账号资料

从经过验证的 ID token 读取可选 `name`、`picture`，与 `email` 一起保存并投影为账号摘要；刷新返回这些字段时更新，未返回则保留已验证资料，旧会话缺字段可正常读取。前端不解析令牌，套餐位置使用邮箱。账号摘要可基于规范化邮箱的 SHA-256 生成 Gravatar 回退地址，不把派生地址写入凭据，也不增加依赖或配置；展示时依次尝试 OpenAI 图片、Gravatar 和姓名/邮箱首字，不向第三方图片请求携带 OpenAI 凭据。头像缺失或加载失败不能阻断账号使用。

### 刷新与传输生命周期

原生刷新在到期前 60 秒内执行，未到期记录直接返回。完整刷新与退出限时 25 秒，以配合目标凭据 provider 的锁等待。终止授权错误由 OAuth 错误码与实际 HTTP 状态共同判断：明确终止的 4xx 清除不可用令牌并保留注册身份，以既有登录结果返回，宿主先提交凭据事务再拒绝当前请求；未知、网络、5xx 和其他临时失败保留原记录，提交失败不报告清理成功。后续请求不再刷新已清空的令牌，不增加返回协议、重试框架或第二套凭据存储。授权与刷新复用 `reqwest` 客户端，授权请求禁用自动重定向，按官方元数据发现 JWKS，不另建 HTTP 客户端类型。

SIWC 撤销仅针对网络失败和 5xx 做有限退避，不形成通用重试层。SIWC 授权码 `invalid_grant` 保留本次颁发的 client ID，显式重试重新生成授权随机值，不自动重放失效 code。legacy 设备码按服务端间隔轮询，`slow_down` 增加等待，15 分钟后到期；取消中止轮询和交换。legacy 浏览器使用其固定回调端口，端口被占用时报告可操作错误，不自动终止其他客户端。

模型目录和 Responses 按授权路线选择：SIWC 使用公开接口，legacy 使用 Codex 后端；`store=false`、`stream=true`，不硬编码型号或静默回退。SSE 处理文本、工具参数增量及终止状态，以 `response.completed` 判断成功完成；错误、不完整和断流分别处理，不自动重连重放推理。不新增 WebSocket 或通用认证框架。该协议的事实与限制见[OpenAI 协议事实](../evidence/openai-protocol.md)。

## 网络与代理

模型请求代理使用宿主可热更新的非秘密配置。设置页显式保存，地址允许 HTTP/HTTPS 转发代理，不允许凭据、路径或查询。只在构造 Responses 请求时选择代理客户端：非空时通过 `reqwest` 的显式代理覆盖环境代理（包括 `NO_PROXY`），保持原目标、TLS 校验、取消和错误分类，不回退直连。按地址复用代理客户端，地址变更只影响后续请求。空值使用基础客户端及其原有环境代理策略；独立账号及非 Responses 请求始终使用基础客户端；系统代理、SOCKS 和自定义证书不在该项范围内。

## 搜索、审批、额度与图片

### 搜索与能力

搜索使用 Responses 的 `web_search` 及其来源引用，不依赖社区专用搜索后台。`searchMode` 为 `off`、`chatgpt`、`all`：非关闭时普通 ChatGPT 对话启用内置搜索，辅助审查、摘要和标题请求不附带搜索；`all` 额外注册正式 DSH 搜索源，以目录顺序中第一个可见 ChatGPT 模型执行一次仅搜索请求，返回摘要和真实来源。原生层发送内置工具、保留搜索输出项并把 URL 引用转换为可点击来源，不把远端搜索当作待宿主执行的函数调用。共享源通过公开 Settings/ConfigEditor 选择并保存可恢复的原来源，不更改其他模型适配器；离开 `all` 或卸载时仅在当前仍选择本源时恢复，不覆盖用户后来选择的其他来源。

Rust 单独维护布尔 `Capabilities`，经账号摘要和 napi-rs 类型投影到 TypeScript，不写入凭据或配置。内置网页搜索和远端撤销共用该能力定义；浏览器与设备码共用 legacy 值。SIWC 与 legacy 都开放已验证的 Responses 内置搜索；远端撤销仅对 SIWC 开放，legacy 退出保持本地清除。额度、图片生成仅对 legacy 开放，连接器不开放。普通对话在协议能力和用户开关同时允许时附带搜索；共享搜索源检查活动账号能力，显式搜索不可用时明确报错。界面从账号摘要消费能力，不增加新开关；布尔能力不表示所有账号或模型都可用。

### 审批

`codexReview` 默认关闭；开启时在 `approval/request` 前置处理，只生成当前请求的 `allowed-once`、`rejected`、`cancelled` 或 `unavailable`。使用会话当前 step、精确 call ID、工具参数和上下文形成独立审查请求，不把工具输出当作授权；工具定义通过宿主工具表按当前 Agent 读取。审查模型使用当前活动 ChatGPT 账号，明确上下文和用量归属；Rust 在目录中保留专用审查模型及路由元数据，与普通可见模型列表分离，按模型能力选择审查 effort，不继承主会话的 Ultra/Max。未登录、模型缺失或网络失败明确不可用，不静默放行或换审查者；卸载时恢复原审批处理。

DSH 继续决定何时申请权限、实施沙箱、执行单次授权，以及写入审批状态。模型审查通过只返回 `allowed-once`；拒绝、取消和不可用分别映射到宿主结果，不把 never 策略或不允许申请的禁止操作改成允许。审查输入必须关联准确的待执行操作、参数、上下文和申请权限，不能只凭自然语言 justification 判断。该流程不依赖官方实验 Auto 组件，也不接管官方 Auto 的请求；若用户选择原实验 Auto，仍保留宿主自身行为，避免重复审查。关闭插件审查后恢复原人工审批路径。

### 额度与图片生成

额度格式化与查询订阅分离：共享格式化函数处理套餐名称、窗口标签和按分钟更新的重置倒计时；同一 RPC 连接和账号共享查询结果、在途请求及刷新定时器。设置卡片与侧边栏复用数据，失去最后一个消费者时取消请求和定时器；后台页面不轮询，返回页面时刷新。刷新间隔沿用标量偏好、统一 Select 和正式配置保存，默认 5 分钟，支持关闭、1、5、15 分钟。SIWC 不订阅额度；侧边栏在原有次要文字行显示 Codex 窗口剩余比例，不增加行高或修改布局。额度卡片保留手动刷新，以服务端时间戳计算相对重置时间，Pro 各档只统一显示名称，不修改原始接口数据。

额度与图片生成分别由 Rust 业务模块完成请求和响应解析，复用现有认证头、错误分类和取消；两种 legacy 共用实现。额度通过独立账号 RPC 按需读取，不混入账号状态轮询，不修改活动账号；界面仅在具备额度能力的账号下展示。图片生成使用正式 DSH 工具注册和 `AttachmentStore` 保存结果，按活动账号能力控制可用性；DSH 0.3 使用逐 Agent 的 `AgentToolRegistry` 维护可见性，在 Agent 创建和凭据记录更新时刷新。生成结果通过宿主图片内容展示，不把 Base64 文本写入对话。SIWC 的 `quota` 和 `image_generation` 保持 `false`；只有实际请求和集成验证通过的 legacy 组合才开放对应布尔能力。

## 宿主界面与设置

插件按 DSH 的 `dsh.client` 声明和模块加载契约提供设置分区及插件详情配置面；复用宿主正常模型选择器，不替换模型选择组件。浏览器通过宿主受信 connection 的 RPC 请求登录、账号切换、退出和安全状态，使用宿主 schema 校验请求信封；后端只返回账号摘要和授权交互，不返回凭据、完整授权 URL 或内部注册标识。取消和卸载关闭等待中的授权交互；插件不调用宿主内部导航，也不复制 DeepSeek 的认证菜单。

侧边栏展示偏好使用宿主 Config 的 volatile 字段 `sidebarAccount`，默认 DeepSeek，使用 configForms 订阅，经受信 RPC 交宿主 Settings 写入，不自行持久化。选择 ChatGPT 时以优先级 -1 注册 `settings.launcher`，切回或卸载时释放注册并恢复原组件。入口遵循宿主 `wide` 状态，复用账号头像，显示活动且有凭据的账号；没有活动登录时显示登录提示。入口菜单复用小尺寸 Button/Menu，提供设置、恢复 DeepSeek 和带确认的退出；账号操作完成后通知同一浏览器入口刷新，窗口重新获得焦点时也读取最新摘要。账号设置界面在挂载、重新获得焦点和页面恢复可见时读取状态，登录期间保留短轮询，操作后显式刷新；普通成功反馈会清除，账号行不展示注册标识，当前账号标记以凭据存在为前提。退出确认使用原生模态 dialog，内部操作使用 shadcn Button/Tailwind，不引入第二个 React DOM 运行时。

浏览器界面复用宿主 React 运行时；使用 shadcn/ui 和 Base UI 的 Button、Menu、Select、Switch 等原语，Tailwind 采用 `cp:` 前缀且关闭插件侧 Preflight，颜色/圆角/字体优先映射 DSH 主题变量，不引入独立主题或手写全局重置。宿主弹窗内的下拉 Portal 归属于触发器所在 dialog；Select 的 `items` 值/标签映射、保存值、焦点、Escape 和弹窗行为遵循宿主契约。登录选择、设备码、账号选择、取消和返回共用一个界面组件；方式选择把 `back` 选项交给左侧返回按钮，主机在启动原生登录前回到账号选择，没有已有账号时按取消返回设置，不切换账号或清除令牌。登录方式标签保留 SIWC 并明确标记过时的 Codex 浏览/设备码；设备码显示验证地址和一次性短码，不向浏览器发送完整授权 URL。顶部标志复用宿主图形和比例，保持可见留白与主题适配。

界面使用宿主正式 locale 服务，以插件命名空间注册中英文资源，使用插槽注入的 `t`、订阅和英文回退；不引入第二套翻译运行时或语言偏好存储。主机授权消息使用英文源文案，客户端通过同一字典翻译提示、选项和安全错误，切换语言不固化旧翻译，远端诊断保持原文。设置页、插件配置、侧边栏和确认弹窗共用同一字典。条件 `className` 使用 `cn`，静态样式保持普通字符串。

设置行统一为左侧标题/说明、右侧控件；纵向内边距 16 像素，标题 14 像素、说明 12 像素，控件右对齐；账号、搜索、额度刷新和图片精度使用 Select，审批使用 Switch。配置保存通过受信 RPC 转交正式 Settings API，仅允许已声明字段，共享一个偏好保存状态和逐项错误提示，不依赖两个组件各自表单的写入和释放时机。搜索来源与范围的联动串行处理，必要恢复信息是隐藏配置，不增加第二份配置文件。槽位卸载先清空本地释放句柄再释放注册，避免重入。Windows 配置文件占用或权限错误返回明确配置错误码和安全提示，不暴露底层路径，不追加重试或降级为非原子写入。

界面实现包含以下细节：

- 侧边栏展开入口沿用宿主 44 像素行高、6 像素内边距、8 像素图文间距和 24 像素头像；姓名 14 像素、次要信息 12 像素，折叠入口为 36 像素方形。复用宿主圆角和悬停色，不增加卡片容器；设置切换复用小尺寸 Button。
- 菜单 Portal 使用宿主同一 React DOM 运行时，构建保持 `react-dom` 外置；复用 DropdownMenu 的定位、键盘、关闭与焦点管理，触发器直接应用现有 Button 样式。菜单关闭后打开退出确认时协调焦点，不新增第二套退出逻辑。
- 登录区域以头像、姓名和邮箱呈现账号选择，添加账号与取消放入统一底栏；方式选择使用相同的行高、图标和箭头留白。加载指示只用于没有待选项的授权等待，箭头只在整行悬停时右移并遵循 reduced-motion；含图标按钮右侧保留 20 像素内边距，箭头右移 4 像素后仍有 16 像素留白。取消登录复用小型 outline Button，放在登录区域底部独立操作行右侧；账号选择和等待授权共用该操作行，沿用既有取消逻辑。
- 登录标题和设置导航复用一个 OpenAI 标志组件，保留官方 SVG 形状和比例；收紧 viewBox 使可见图形约占图标框九成，外围由宿主布局留白，以当前文字颜色适配深浅主题。导航通过 `settings.section.icon` 插槽按同一分区 ID 注册，采用宿主传入的 `size`；SVG 内联在浏览器产物中，不增加运行时远程图片请求。
- 账号头像的 Gravatar 回退使用 HTTPS、96 像素、G 评级，在没有匹配图片时按 404 处理；请求不携带 Referer 或 OpenAI 凭据，不增加重试或资料查询接口。头像缺失时按 OpenAI 图片、Gravatar、姓名或邮箱首字、问号的顺序回退。

## 构建与发布

采用 napi-rs 官方 CLI、模板、原生加载器和类型生成能力。声明目标为 x86_64-pc-windows-msvc、aarch64-apple-darwin、x86_64-apple-darwin、x86_64-unknown-linux-gnu；不引入自制原生加载、绑定生成或交叉编译框架。原生构建与通用 TypeScript 构建分开提供命令，完整构建依次执行二者；目标参数由官方原生命令传入。发布包应包含 Cordis 入口与补丁、官方生成的 CommonJS 加载器和类型声明、与 OS/CPU/ABI 匹配的原生产物、宿主与浏览器产物、locale、图标、记录和许可；完整清单由 [package.json](../../package.json) 的 `files` 与打包测试核对。手写宿主与浏览器代码使用 TypeScript，tsdown（Rolldown/Oxc）生成宿主 ESM 和浏览器 closure factory，React 由宿主提供；tsrs 通过 tsconfig 检查类型，不实现新的浏览器模块加载器，不静默更换编译器。tsrs 为实验性工具，实际兼容结果记录在证据中。

四目标 CI 在对应 OS 与原生架构分别构建、执行离线测试并验证打包后的原生加载；Windows 使用 MSVC，Linux 使用 GNU/glibc。runner 固定明确配置，不使用 `latest` 标签改变架构；验证环境不表示对未实测旧系统的兼容承诺。Linux 产物按实际 runner 的 glibc 边界记录，不承诺更低版本。安装目标、依赖版本、命令和 CI 配置的实际值以 [package.json](../../package.json)、[Cargo.toml](../../Cargo.toml)、锁文件和工作流文件为准。

所有目标成功后，由 napi-rs 创建平台包并收集原生产物，官方 artifacts/pre-publish 负责缺少、重复或未声明目标的校验、平台包版本统一和发布前收集；不另写重复的完整性检查或平台元数据生成。原生工作流只构建、测试和归档，不直接发布、变更版本或创建 GitHub Release；顶层 CI 协调 Semifold。每个目标测试从根归档解包并验证本地及官方平台包的原生加载；聚合平台归档的最终实际安装验收需单独记录。

Semifold 管理 changeset、根 npm 版本、release PR 和发布编排。一个公开 npm 插件发布单元；Rust crate 不发布至 crates.io，Cargo 内部版本不承担用户可见版本。平台包由 napi-rs 从根 npm 版本派生，不独立计算升级。受控发布先收集并检查所声明平台产物，再由 napi-rs 发布平台包并关闭其 GitHub Release 功能，最后发布根包；GitHub Release 由 Semifold 负责，不另设第二条发布流程。发布流程需验证 npm lifecycle 与重跑行为，避免重复发布。构建工具版本、Node-API 等级和平台矩阵由目标 DSH 运行时及锁定工具链决定。

CI 先执行 Semifold 配置与版本计划的只读检查，再执行四目标原生构建、fmt、全目标 Clippy、tsrs、Biome、Rust/Node 测试和打包加载。汇总检查必须依赖所有必需 job 成功，文档和 release PR 同样产生可见检查，不以跳过结果冒充全量通过。macOS 独立 Node 与桌面 Electron 进程分别判断签名和加载权限；只验证现有运行时，不修改签名或系统安全机制，独立 Node 的加载失败不等同桌面宿主失败。

根 npm 名称为 `dsh-chatgpt-rs`，平台包由 napi-rs 按根名派生；原生 binaryName、Rust crate、内部凭据键和业务标识保持不变。Semifold 的稳定 PackageId 保留，既有 changeset 不手工消费；registry 查询和发布使用 manifest 的实际名称。元数据指向真实公开仓库，不另行改 GitHub 仓库名。仓库保持公开，保留 `--provenance`，不为当前私有状态降低校验。

Semifold 版本固定在工作流配置中，使用维护方 setup action 的已核对 commit。main push 且所有检查通过后，独立最小写权限 job 先运行 `ci --dry-run`，以 Semifold 自身的 JSON outputs 判断版本或发布路线，不解析提交文案。存在 changeset 时由 `ci` 创建或更新 release PR；无 changeset 时才装配同一 run、同一提交的完整原生产物并发布。根包及四个平台包分别信任 CI 发布入口，GitHub 托管 runner 通过 job 级 `id-token: write` 提供 OIDC 身份，npm 自动交换短期凭据，不注入长期 token，失败不回退到 token。发布前检查公开源仓库和 OIDC 环境，保留 provenance；GitHub Release 由 Semifold 负责。发布使用工作流配置的 Node/npm 版本，满足 OIDC 发布要求。

可信关系通过 npm trusted publishing 配置，账号必须拥有对应包写权限并完成 2FA；配置成功不代替首次发布验收。新配置在官方有效期内完成五包首次 OIDC 发布后，再禁用这些包的传统 token 发布并删除仓库 `NPM_TOKEN` secret；不撤销可能与其他项目共享的账号 token，也不改变 GitHub 自动生成的工作流 token。失败时保留可追溯状态，不重复发布已有版本，不以本机 dry-run 声称 OIDC 已验收。

发布身份和首次 OIDC 发布的验证记录见[发布与安装事实](../evidence/release.md)。GitHub 权限分离：质量和原生 job 只读，Semifold job 仅持有创建 release 分支、PR、Release 和 provenance 所需权限。Actions token 创建 release PR 后显式 dispatch 同一 CI 到 release 分支，避免依赖 token push 自动触发检查；dispatch 验证不进入真实发布 job。以真实 GitHub 运行和五包 registry 来源分别验收质量、版本 PR 和可信发布，不以成功构建替代实际发包。来源、版本和限制由证据维护。
