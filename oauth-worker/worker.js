/**
 * 豆芽 HTML Studio —— GitHub OAuth 中转 Worker
 *
 * 设计要点（安全优先）：
 * 1. client_secret 只存在于 Worker 环境变量中，前端永远拿不到；
 * 2. access_token 不落日志、不进 KV、不写任何持久化介质，只通过 URL fragment 交回前端；
 * 3. state = `${时间戳}.${HMAC-SHA256(时间戳)}`，签名 + 10 分钟有效期双重防 CSRF；
 * 4. 只用原生 fetch + Web Crypto API，无任何第三方依赖，ES Module 格式，可直接 wrangler deploy。
 */

const GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
const GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token";
/** OAuth App 申请的权限范围：固定 repo（仓库读写），不动态修改、不追加其他 scope */
const OAUTH_SCOPE = "repo";
/** state 有效期：10 分钟 */
const STATE_TTL_MS = 10 * 60 * 1000;
/** GitHub 要求所有 API 请求带 User-Agent，否则会被 403 拦截 */
const USER_AGENT = "Douya-HTML-Studio-OAuth";
/** STATE_SECRET 最少长度，长度不足直接拒绝服务，避免弱密钥签名被离线爆破 */
const MIN_STATE_SECRET_LENGTH = 32;

/* ------------------------------------------------------------------ *
 * 基础工具
 * ------------------------------------------------------------------ */

/** 统一 JSON 错误响应：所有异常都收敛成 {"error":"..."}，并带 no-store 防止缓存泄露 */
function jsonError(message, status = 400) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "referrer-policy": "no-referrer",
    },
  });
}

/** ArrayBuffer -> 小写十六进制字符串（HMAC 签名以 hex 放进 state，便于 URL 传输） */
function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * 常量时间字符串比较。
 * 普通 === 会在首个不同字符处提前返回，攻击者可据响应时间逐字节猜测签名；
 * 这里固定遍历全部字符并累积差异位，耗时与内容无关。
 */
function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/** 导入 HMAC 密钥（Workers 里没有 Node.js crypto，只能用 Web Crypto） */
async function importHmacKey(secret) {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

/** 对时间戳字符串做 HMAC-SHA256 签名，返回 hex */
async function signState(timestamp, secret) {
  const key = await importHmacKey(secret);
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(timestamp),
  );
  return toHex(signature);
}

/**
 * 生成 state：`${时间戳}.${签名}`
 * 时间戳参与签名，因此回传时无法被篡改；服务端无状态，靠时间戳判断是否过期。
 */
async function createState(secret) {
  const timestamp = Date.now().toString();
  const signature = await signState(timestamp, secret);
  return `${timestamp}.${signature}`;
}

/**
 * 校验 state：格式 -> 有效期 -> 重算签名比对。
 * 任一步失败都按 CSRF 处理，返回具体原因供前端提示（不暴露密钥信息）。
 */
async function verifyState(state, secret) {
  if (typeof state !== "string" || state.length === 0) {
    return { ok: false, reason: "缺少 state 参数" };
  }
  const dotIndex = state.indexOf(".");
  if (dotIndex <= 0 || dotIndex === state.length - 1) {
    return { ok: false, reason: "state 格式非法" };
  }
  const timestamp = state.slice(0, dotIndex);
  const signature = state.slice(dotIndex + 1);
  if (!/^\d{1,16}$/.test(timestamp)) {
    return { ok: false, reason: "state 时间戳非法" };
  }
  // 有效期校验：既拒绝过期，也拒绝明显超前的时间戳（防止伪造未来时间绕过）
  const issuedAt = Number(timestamp);
  const age = Date.now() - issuedAt;
  if (Number.isNaN(issuedAt) || age < 0 || age > STATE_TTL_MS) {
    return { ok: false, reason: "state 已过期，请重新发起授权" };
  }
  // 签名校验：密钥只存在 Worker 环境变量中，攻击者无法伪造合法签名
  const expected = await signState(timestamp, secret);
  if (!safeEqual(expected, signature)) {
    return { ok: false, reason: "state 签名不匹配，疑似 CSRF 攻击" };
  }
  return { ok: true };
}

/**
 * 读取并校验环境变量。
 * 任何一项缺失或 STATE_SECRET 过短都直接抛错，让服务"启动即失败"，绝不带着弱配置上线。
 */
function readConfig(env) {
  const clientId = (env.GITHUB_CLIENT_ID || "").trim();
  const clientSecret = (env.GITHUB_CLIENT_SECRET || "").trim();
  const stateSecret = (env.STATE_SECRET || "").trim();
  const siteUrl = (env.SITE_URL || "").trim();

  const missing = [];
  if (!clientId) missing.push("GITHUB_CLIENT_ID");
  if (!clientSecret) missing.push("GITHUB_CLIENT_SECRET");
  if (!stateSecret) missing.push("STATE_SECRET");
  if (!siteUrl) missing.push("SITE_URL");
  if (missing.length > 0) {
    throw new Error(`缺少环境变量: ${missing.join(", ")}`);
  }
  if (stateSecret.length < MIN_STATE_SECRET_LENGTH) {
    throw new Error(`STATE_SECRET 长度不足 ${MIN_STATE_SECRET_LENGTH} 字符，请用 openssl rand -hex 32 重新生成`);
  }
  return { clientId, clientSecret, stateSecret, siteUrl };
}

/* ------------------------------------------------------------------ *
 * 路由实现
 * ------------------------------------------------------------------ */

/** GET /auth：生成带签名 state，302 跳到 GitHub 授权页 */
async function handleAuth(request, config) {
  const url = new URL(request.url);
  // redirect_uri 可选：显式传入则透传，否则默认用 Worker 自身的 /callback
  const redirectUri = url.searchParams.get("redirect_uri") || `${url.origin}/callback`;

  const state = await createState(config.stateSecret);
  const authorizeUrl = new URL(GITHUB_AUTHORIZE_URL);
  authorizeUrl.searchParams.set("client_id", config.clientId);
  authorizeUrl.searchParams.set("scope", OAUTH_SCOPE);
  authorizeUrl.searchParams.set("state", state);
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);

  // 302 到 GitHub；响应本身不可缓存，避免同一个 state 被复用
  return new Response(null, {
    status: 302,
    headers: {
      location: authorizeUrl.toString(),
      "cache-control": "no-store",
      "referrer-policy": "no-referrer",
    },
  });
}

/** GET /callback：校验 state -> 授权码换 token -> 用 fragment 交回前端 */
async function handleCallback(request, config) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const githubError = url.searchParams.get("error");
  const githubErrorDescription = url.searchParams.get("error_description");

  // ① GitHub 侧拒绝授权（用户点取消、应用被限制等），直接转成 JSON 错误
  if (githubError) {
    const detail = githubErrorDescription ? `: ${githubErrorDescription}` : "";
    return jsonError(`GitHub 授权失败 (${githubError})${detail}`, 400);
  }

  // ② 参数完整性
  if (!code) return jsonError("缺少 code 参数", 400);
  if (!state) return jsonError("缺少 state 参数", 403);

  // ③④ 有效期 + 签名双重校验，失败统一 403，防止 CSRF / 重放
  const stateCheck = await verifyState(state, config.stateSecret);
  if (!stateCheck.ok) {
    return jsonError(stateCheck.reason, 403);
  }

  // ⑤ 授权码换 access_token：请求头必须带 Accept + User-Agent + JSON Content-Type
  const tokenResponse = await fetch(GITHUB_TOKEN_URL, {
    method: "POST",
    headers: {
      "accept": "application/json",
      "user-agent": USER_AGENT,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      code,
      // 与 /auth 中使用的 redirect_uri 保持一致，否则 GitHub 会报 redirect_uri mismatch
      redirect_uri: `${url.origin}/callback`,
    }),
  });

  let payload;
  try {
    payload = await tokenResponse.json();
  } catch {
    return jsonError("GitHub 返回了非 JSON 响应", 500);
  }

  if (!tokenResponse.ok || payload.error) {
    // 只回传 GitHub 的错误码/描述，绝不回传请求体或密钥
    const reason = payload.error_description || payload.error || `HTTP ${tokenResponse.status}`;
    return jsonError(`授权码换取 token 失败: ${reason}`, 401);
  }

  const accessToken = payload.access_token;
  const login = typeof payload.login === "string" ? payload.login : "";
  if (!accessToken) return jsonError("GitHub 未返回 access_token", 500);

  // ⑦ token 放进 fragment：浏览器不会把 #后面 的内容发给服务器，也就不会进访问日志/CDN 日志
  const fragment = new URLSearchParams({ token: accessToken });
  if (login) fragment.set("login", login);
  const siteUrl = config.siteUrl.includes("#")
    ? config.siteUrl.split("#")[0]
    : config.siteUrl;

  return new Response(null, {
    status: 302,
    headers: {
      location: `${siteUrl}#${fragment.toString()}`,
      "cache-control": "no-store",
      "referrer-policy": "no-referrer",
    },
  });
}

/* ------------------------------------------------------------------ *
 * 入口：只暴露 /auth、/callback、/health 三个路由
 * ------------------------------------------------------------------ */
export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const config = readConfig(env);

      switch (url.pathname) {
        case "/auth":
          if (request.method !== "GET") return jsonError("只支持 GET", 405);
          return await handleAuth(request, config);

        case "/callback":
          if (request.method !== "GET") return jsonError("只支持 GET", 405);
          return await handleCallback(request, config);

        case "/health":
          return new Response("OK", {
            status: 200,
            headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
          });

        default:
          return jsonError("未找到该接口", 404);
      }
    } catch (error) {
      // 兜底：任何未预期异常都收敛成 JSON，且只返回通用描述（不含堆栈、密钥、token）
      const message = error instanceof Error ? error.message : "未知错误";
      return jsonError(`服务内部错误: ${message}`, 500);
    }
  },
};
