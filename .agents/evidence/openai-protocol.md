# OpenAI 与 Codex 协议事实

来源为官方公开文档、官方 Codex/pi-ai 代码和本项目的真实账号请求。日期、版本和条件随条目记录；这些是实施时的观察，不是 OpenAI 对第三方的长期兼容承诺。

## SIWC

- Sign in with ChatGPT 使用动态客户端注册、公共客户端、PKCE、state、nonce 和 ID token 校验。官方文档要求公开模型目录和 Responses；它和 Codex 后端不是同一条授权/路由，不能把某一方的请求能力推给另一方。来源：<https://developers.openai.com/siwc/token-sharing-open-source/sign-in>、<https://developers.openai.com/siwc/token-sharing-open-source/models-and-inference>。
- 2026-11-07，所测现有 SIWC 授权的 `/v1/responses` 能完成内置 `web_search`；合成 PDF、纯文本以内联 `input_file` 发送时，GPT-6.1 Sol 能返回附件中的校验码；`fast` 被拒绝，`priority` 完成但返回 `default`。这些结果只适用于所测账号、模型和接口。
- 2026-11-07 所测 SIWC 不支持 `max_output_tokens`、`temperature` 和 Files 上传 API；错误可能使用顶层 `detail`。限制来源：<https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations>。当前插件在 SIWC 路线省略不支持的参数；真实摘要压缩请求在后续版本中已完成，仍不代表所有模型都接受这些字段。
- SIWC 账户额度目前没有找到可用数据源。社区额度接口曾被尝试，返回 401；本地 token 计数不能代替官方额度。健康检查只在登录/刷新流程内进行，不能仅凭模型目录可读推断额度可用。
- 2026-11-07 的 SIWC 公开限制页和模型/推理页没有给出第三方 Fast 权限或专用请求字段；目录可声明 `service_tiers`，但不等于已获授权。细节见 [Fast](#fast)。
- 2026-11-08 对 SIWC 的模型输入测试显示，模型支持的图片输入可用；图片精度 `auto`、`low`、`high`、`original` 在测试模型上均被接受。只证明参数接受和推理完成，不证明画质、倍率或费用差异。

## Legacy Codex

- 浏览器与设备码登录来自 Codex 客户端/App Server 的公开实现；设备码需要用户在账号安全设置中启用。两份文档描述第一方客户端的行为，不是 OpenAI 对任意第三方公开接口的长期承诺。来源：<https://learn.chatgpt.com/docs/auth>、<https://learn.chatgpt.com/docs/app-server>。
- legacy 请求使用 `chatgpt.com/backend-api/codex/*`，并带有工作区账号、originator、Responses 实验标识等请求头；模型目录使用 `client_version`。这些是 Codex/pi-ai 发布实现的观察，而不是公开的第三方兼容保证。来源：<https://github.com/openai/codex>、DSH 随附的 pi-ai 发布实现。
- 模型目录的 `client_version` 是必填查询参数。2026-11-07 同凭据对照中，省略参数返回 HTTP 400；旧内部版本 `0.0.0` 缺少 GPT-6.1 Sol/Terra，`0.159.0` 和 `0.167.0` 返回这两项且 `visibility=list`。2026-12-15 核实的 Codex 最新正式版本为 `0.177.4`，当前插件将目录参数固定为该值；此次没有用真实账号验证 `0.177.4` 的新目录。来源：<https://github.com/openai/codex/releases/tag/rust-v0.177.4>、<https://registry.npmjs.org/@openai%2Fcodex>。
- 目录可以声明 `supported_reasoning_levels`、`default_reasoning_level`、`service_tiers`、`additional_speed_tiers`、`context_window`、`use_responses_lite` 和隐藏的审查模型。`context_window` 是当前容量，`max_context_window` 不是默认启用的容量。Ultra 是 Codex 的组合模式，不是可直接发送的普通 `reasoning.effort`；2026-11-06 对 Astra、Sol 的真实目录分别观察到 `272000`、`500000` 的容量和低/中/高/超高/最大档位。
- legacy 模型目录与 Responses 路线在 2026-11-07 至 11-08 的所测设备码凭据上完成了：内置 `web_search`（含共享搜索源）、额度查询、图片生成，以及模型目录恢复后的用户对话；这些结果不是浏览器授权的完整验收，也不保证其他套餐或模型。2026-11-06 的安装后用户反馈确认模型切换和原会话续聊正常；空完成通知和旧空快照修复通过合成工具闭环及安装核对验证，没有单独的用户验收记录。
- `configuration_update` 仅在过时登录且模型明确声明 `supports_reasoning_effort_updates=true` 时用于推理档位更新；2026-11-08 的真实合成工具闭环中，更新项可被后端接受但读写 token 均为零，不能证明长期缓存收益。SIWC 不启用该项。
- 2026-11-08 的真实测试表明，legacy 的额度接口返回有效用量窗口，图片生成可经原生工具和 DSH 本地附件服务保存；实测图片尺寸由服务端决定（曾出现 1536×1024，而非请求的首选尺寸）。接口和结果只针对所测账号与日期。

## 文件输入

- 官方 Responses 文件输入可使用内联文件数据或文件对象；OpenAI 的模型输入 token 计数文档声明支持 PDF `file_data`。SIWC 允许模型支持的文件输入，但不支持 Files 上传 API。来源：<https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations>、<https://developers.openai.com/api/docs/guides/file-inputs>、<https://developers.openai.com/api/docs/guides/token-counting>。
- 2026-11-07 的真实 SIWC 请求向 Sol 内联发送合成 PDF 和纯文本，均 HTTP 200 并返回附件校验码；该结果证明服务端接受内联文件输入。2026-11-07 对 SIWC 的输入 token 计数请求被当前授权拒绝，因此不能用该接口做发送前预算。
- 当前插件尚未实现原生文件上传；DSH 的文件计价、压缩和默认派发仍需处理。见[原生文件输入提案](../proposals/native-file-input.md)。

## Fast

- 官方 Codex 的 Speed 文档为第一方 ChatGPT 登录定义了 Fast，并与推理强度分开；通用 Responses 文档说明 `service_tier` 的 `fast`/`priority` 行为，要求以响应中的实际档位判断，不能只看 HTTP 成功。来源：<https://learn.chatgpt.com/docs/agent-configuration/speed>、<https://developers.openai.com/api/docs/guides/fast-mode>。
- 2026-11-06 对所测 SIWC 账号的真实请求：`fast` 返回 HTTP 400（`Unsupported service_tier: fast`）；`priority` 完成但响应为 `default`。第一方 Codex 的反馈说明响应回显不能简单等同于实际路由，但该说明不能直接推广到 SIWC。
- 账号目录声明 `priority`（名称 Fast，约 2 倍速度并增加用量），`additional_speed_tiers` 为 `fast`，没有默认速度档。目录能力不等于已测得的倍速或授权。
- 当前没有速度开关，详见[Fast 档提案](../proposals/fast-mode.md)。

## 其他协议边界

- OpenAI 建议第三方开源应用优先使用 SIWC；Codex 过时登录不属于该接入规范，未来可能受限、失效或被判定违规。来源：<https://developers.openai.com/siwc/token-sharing-open-source>。
- 社区插件的专用搜索、额度、图片生成和云端压缩接口不是 ChatGPT/SIWC 的公开承诺。社区专用额度/图片接口在 2026-11-07 的 SIWC 请求中返回 401；不能据此推断所有账号或未来策略。
- 官方 Responses 的流式输出、工具调用、图片输入、提示缓存、历史追加和压缩有各自的公开契约。`response.completed` 是成功终态；`store=false` 和流式读取是所测 SIWC 的要求。静态、合成和真实请求的验证层次不同，需在证据和待办中分别记录。

## 重验条件

官方文档、模型目录格式、认证端点、请求参数、模型或宿主版本发生变化时，重新核对本文件及相关规范；新的真实账号请求必须遵守当时的授权、样本范围和用量预算。不要把本文件当作未公开后端的稳定接口说明。
