# Fast 档位

状态：待定。关联：[产品规范](../specs/product.md)、[证据：OpenAI 协议](../evidence/openai-protocol.md)、[待办](../todos/fast-mode.md)。

## 问题

是否增加独立的 Fast 速度开关。Fast 与推理强度（`reasoning.effort`）不同，目标是请求服务端更快的处理档位，而不是降低推理强度。只有在明确支持的路线和模型上证明实际行为与权限后，才提供带实际效果的开关。

## 已知事实

- 官方 Codex 客户端将速度档位的请求值作为 `service_tier` 使用，并按模型目录的 `service_tiers` 选择；第三方 SIWC 文档没有给出 Fast 的独立权限或专用请求约定。通用 Responses 文档说明 `fast` 与 `priority` 在支持模型上的行为，并要求以响应返回的档位判断实际处理方式，不能仅按 HTTP 成功或请求值判断。
- 所测 SIWC 账号的目录为测试模型声明了 `service_tiers`：`priority`、名称 Fast、说明约 2 倍速度并增加用量；`additional_speed_tiers` 为 `fast`，没有默认速度档。当前插件没有发送 `service_tier`，也没有速度开关。
- 真实 SIWC 请求中，`service_tier=fast` 返回 HTTP 400（`Unsupported service_tier: fast`）；`priority` 完成但响应为 `default`。这个回显不足以单独证明服务端未加速；第一方 Codex 的讨论说明服务端路由与响应字段不能简单等同，但该解释不能直接套用到第三方 SIWC 公共请求。
- 未找到 SIWC 的专用 Fast scope、专用 header 或未授权第一方后端可使用于本插件的公开依据。

## 可选方向

- 若 SIWC 支持可验证的快速档位：复用宿主设置行增加默认关闭的开关，按目录声明的档位 ID 发起后续请求，每次请求读取当前配置，不打断进行中的流。不得把界面的 Fast 名称直接当作请求值。
- 若没有可验证的服务端效果或权限：保持不提供速度开关，不添加只有界面状态、没有实际效果的选项；不以降低推理强度、重复请求或耗时对比替代档位验证。
- 不切换服务端点、不借用未授权第一方后端、不把 `default` 回显一概解释为不支持。

## 进入实施前需要确认

1. 适用于当前第三方授权路线的公开协议、权限和计费说明。
2. 在明确授权的真实请求中验证实际处理档位、速度和用量差异；有必要时区分 `fast`、`priority` 和客户端响应回显。
3. 开关的默认值、保存语义及与其他请求选项的独立性。

相关真实验证和限制见[OpenAI 协议证据](../evidence/openai-protocol.md#fast)。
