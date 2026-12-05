# iSharkFly Health 文档

欢迎来到 iSharkFly Health 文档和手册。

项目源码：[https://src.sharkdat.com/iSharkFly-Docs/HealthIT](https://src.sharkdat.com/iSharkFly-Docs/HealthIT)

[联系我们](docs/CONTACT.md)

## 如何运行文档

本文档是通过 VitePress 进行编译和安装的。

### 安装 vitepress

本项目使用 pnpm 12.23.0（版本见 [package.json](package.json)，与 Jenkinsfile 一致），请运行下面的命令安装依赖：

```bash
corepack enable
pnpm install
```

### 校验安装结果

运行命令 `pnpm exec vitepress -v` 来校验安装结果，界面上应该显示：

```text
PS D:\WorkDir\iSharkFly\iSharkFly-Docs\HealthIT> pnpm exec vitepress -v

  vitepress v2.0.0-alpha.17

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h to show help

```

### 运行 文档

如果你希望在你的本地计算机上查看本文档，请运行  `pnpm run docs:dev` ， 在你的控制台上将会有下面的内如输出：

```powershell
PS D:\WorkDir\iSharkFly\iSharkFly-Docs\HealthIT> pnpm run docs:dev
Re-optimizing dependencies because vite config has changed

vitepress v2.0.0-alpha.17

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h to show help
```

## 快速导航

请参考 [docs/LINKS.md](docs/LINKS.md)。

## 部署

部署由 [Jenkinsfile](Jenkinsfile) 完成：使用 corepack + pnpm 安装并构建，然后用 Wrangler 发布到 Cloudflare Workers Static Assets（配置见 [wrangler.jsonc](wrangler.jsonc)）。

- `main` 分支：部署到线上 Worker；
- Tag：部署到 `production` 环境；
- 其他分支和 PR：生成 Preview，地址为 `https://<分支名>.health.sharkdat.com`。

## 许可证

本项目基于 [MIT License](LICENSE) 许可证开源。
