# Fast 档位决策

关联：[Fast 档提案](../proposals/fast-mode.md)、[证据：OpenAI 协议](../evidence/openai-protocol.md#fast)。

阻塞：SIWC 下 `service_tier=fast` 被拒绝、`priority` 完成但回显 `default`，实际加速与权限尚未证明；没有速度开关，也不能据一次回显或耗时下结论。

- [ ] 核对适用于第三方 SIWC 路线的公开协议、权限、计费和请求约定，确认是否需要额外的档位字段或权限。
- [ ] 在用户明确授权和预算下验证真实服务端处理档位、实际效果与用量差异；不借用其他实验预算。
- [ ] 若确认可验证的 Fast 行为，再按[提案](../proposals/fast-mode.md)设计默认关闭的开关和请求映射；否则保持不提供，不用界面状态代替实际效果。
