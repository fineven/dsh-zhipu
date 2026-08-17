# 分享用文案（不随 npm 包发布，files 白名单未含本文件）

## 1. awesome-dsh-plugin 收录申请（issue 正文）

仓库：https://github.com/billLiao/awesome-dsh-plugin/issues
标题：`[插件收录] dsh-zhipu — 智谱 BigModel 全家桶（搜索/阅读/视觉/贴图识别）`

正文：

> **项目**：https://github.com/fineven/dsh-zhipu
> **安装**：`dsh plugin --profile web add github:fineven/dsh-zhipu`（或 npm `dsh-zhipu`）
>
> 一个插件接全智谱 BigModel 能力，一把 `ZAI_API_KEY` 通吃：
> - **联网搜索**：`web_search_prime` MCP 提供方（内置 web_search 工具，search_pro 引擎）
> - **网页阅读**：`webReader` MCP 提供方（服务端渲染，JS 页面可读，点亮内置 web_fetch）
> - **视觉理解**：`vision_analyze` 工具（GLM-4.6V，8 任务模式，镜像官方视觉 MCP 提示词）
> - **贴图识别**：`agent/pre-step` 钩子，对话贴图自动转围栏包裹的文字描述，纯文本模型无感
>
> bundle 自接线（加进 bundles 列表即用，无需手改 patch）；GLM Coding Plan 套餐内抵扣；
> 经两轮 code review + 三路安全审查（外发披露/响应体预算/注入围栏全部落盘在 README）。
> 顺带请给仓库加 `dsh-plugin` topic 的话我自加过了，谢谢！

（注：投稿前把 fineven 换成实际 GitHub 用户名）

## 2. dshmarket / DSH 插件商店

- dshmarket（GUI 设置→插件市场）与 dsh.deepseek404.com 均自动收录带 `dsh-plugin`
  GitHub topic 的仓库——**给仓库加 topic 即完成投稿**：仓库页 → 齿轮 → Topics →
  添加 `dsh-plugin`（顺手加 `zhipu`、`glm`、`vision`）。

## 3. 发布 npm（两步，需登录态）

```powershell
npm adduser        # 首次：浏览器登录 npmjs.org（本机 registry 是镜像，publishConfig 已钉回官方）
npm publish        # 在 ~/.dsh/plugins/dsh-zhipu 下
```

## 4. GitHub 建仓推送（无 gh CLI 时）

github.com → New repository → 名称 dsh-zhipu → Public → Create（不要初始化 README）：

```powershell
cd "$env:USERPROFILE\.dsh\plugins\dsh-zhipu"
git remote add origin https://github.com/<用户名>/dsh-zhipu.git
git push -u origin master --tags
```
