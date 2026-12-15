# 发布与安装事实

本文件记录发布身份、可信发布和公开安装中无法由仓库代码单独证明的事实。

- 公开仓库为 <https://github.com/noctisynth/dsh-codex-provider>，根 npm 包为 `dsh-chatgpt-rs`；平台包由 napi-rs 根据根名和四个原生目标派生。仓库由私有改为公开时未改名称，既有内部 provider、凭据键、RPC、locale、Rust crate 和原生 binaryName 保留。
- 2026-11-26 的发布验收完成：根包与四个平台包通过 GitHub Actions 的 npm trusted publishing（OIDC）完成首次公开发布，保留 provenance；随后禁用这些包的传统 token 发布并删除仓库 `NPM_TOKEN` secret。当前 CI 不注入长期 npm token，平台包由 napi-rs 发布准备/收集，根包和版本编排由 Semifold 负责。来源：<https://github.com/noctisynth/dsh-codex-provider/actions>、<https://www.npmjs.com/package/dsh-chatgpt-rs>。
- GitHub Actions 的完整检查包含四个原生目标、打包加载、Rust/Node 测试、质量检查和 Semifold 版本规划。Semifold 在 main push 且检查通过后创建或更新 release PR；release PR 经检查并合并后才进入发布编排。本文件不记录某次 CI 的瞬时状态，运行结果以 GitHub Actions 为准。
- 用户确认公开 npm 环境下可以正常安装；此前“组合包未声明”和 `ERR_PNPM_FETCH_404` 报告被用户确认源于内部镜像，未作为本仓库归档缺失的证据。README 仍提示镜像可能未同步正式版本并提供切换 npm 官方源的处理方式。
- macOS 独立 Node、桌面 Electron 和已安装插件的签名/加载权限需要分别判断；实际安装文件与构建物的哈希核对不等同于真实 DSH 桌面交互验收。

重验条件：仓库可见性、包名、平台包派生、npm 账号/可信发布配置、GitHub Actions 权限或 Semifold 流程变化时，重新核对本文件与[原生插件技术方案](../specs/native-plugin.md)中的发布约定。
