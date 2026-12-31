# GitHub OAuth 中转 Worker

豆芽 HTML Studio 是纯前端静态站点，无法安全保管 `client_secret`，因此用一个 Cloudflare Worker
只做「授权码换 token」这一件事：secret 只存在 Worker 环境变量里，`access_token` 不落日志、不进 KV，
通过 URL fragment 交回前端。

## 文件

| 文件 | 说明 |
|------|------|
| `worker.js` | Worker 全部源码，仅 `/auth`、`/callback`、`/health` 三个路由，无第三方依赖 |
| `wrangler.toml` | 部署配置 |
| `frontend-example.html` | 前端对接示例（触发授权 + 解析 fragment + `PUT /contents` 推送文件） |

## 部署

```bash
npm install -D wrangler
npx wrangler login
openssl rand -hex 32                 # 生成 STATE_SECRET（≥32 字符）

npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler secret put STATE_SECRET
npx wrangler secret put SITE_URL      # 例：https://yzxhha.github.io/douya-html-studio/

npx wrangler deploy
curl -i https://<你的-worker>.workers.dev/health
```

## 安全设计

- `state = 时间戳.HMAC-SHA256(时间戳)`，签名 + 10 分钟有效期双重防 CSRF，签名比对使用常量时间比较
- `scope` 固定 `repo`，不动态修改、不申请其他权限
- 换取 token 的请求固定携带 `Accept: application/json` 与 `User-Agent`，避免 GitHub 403
- 所有异常统一返回 `{"error":"..."}`，不泄露密钥、token、请求体
- token 通过 `#token=…&login=…` 返回，fragment 不会发往服务器，也就不会进访问日志

## 前置条件

GitHub → Settings → Developer settings → OAuth Apps → New OAuth App，
**Authorization callback URL** 必须精确填 `https://<你的-worker>.workers.dev/callback`。
`scope=repo` 表示授权后可读写你账号下所有仓库（含私有库），可在 Settings → Applications 撤销。
