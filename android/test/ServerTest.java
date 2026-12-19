import com.douya.htmlstudio.LocalServer;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.file.Files;
import java.nio.file.Paths;

/** 在桌面 JVM 上验证 LocalServer 的 HTTP 行为（用本地文件冒充 assets） */
public class ServerTest {

    static File wwwRoot;

    static LocalServer.AssetProvider fake() {
        return new LocalServer.AssetProvider() {
            @Override
            public InputStream open(String fileName) throws IOException {
                File f = new File(wwwRoot, fileName);
                if (!f.exists()) throw new IOException("not found: " + fileName);
                return new ByteArrayInputStream(Files.readAllBytes(f.toPath()));
            }
        };
    }

    static int pass = 0, fail = 0;

    static void check(String name, boolean ok, String extra) {
        if (ok) pass++; else fail++;
        System.out.println((ok ? "PASS " : "FAIL ") + name + (extra == null ? "" : "  -> " + extra));
    }

    public static void main(String[] args) throws Exception {
        wwwRoot = new File(args[0]);
        LocalServer server = new LocalServer(fake());
        server.start(47615);   // 指定端口，验证固定端口复用
        int port = server.getPort();
        System.out.println("listening on " + port);

        // 1. index.html
        Resp r = get(port, "/");
        check("GET / 返回首页", r.code == 200 && r.body.contains("豆芽HTML编辑器"), "code=" + r.code + " len=" + r.body.length());
        check("首页 Content-Type 为 text/html", r.mime.startsWith("text/html"), r.mime);

        // 2. css/js
        Resp css = get(port, "/css/app.css");
        check("GET /css/app.css", css.code == 200 && css.mime.startsWith("text/css") && css.body.contains("--accent"), "code=" + css.code + " mime=" + css.mime);
        Resp mobileCss = get(port, "/css/mobile.css");
        check("GET /css/mobile.css 存在", mobileCss.code == 200 && mobileCss.body.contains("52vh") || mobileCss.body.contains("58vh"), "len=" + mobileCss.body.length());
        Resp js = get(port, "/js/core.js");
        check("GET /js/core.js (javascript)", js.code == 200 && js.mime.contains("javascript") && js.body.contains("function select"), "code=" + js.code + " mime=" + js.mime);
        Resp mjs = get(port, "/js/mobile.js");
        check("GET /js/mobile.js 存在", mjs.code == 200 && mjs.body.contains("DouyaMobile"), "len=" + mjs.body.length());

        // 3. 查询字符串被忽略
        Resp q = get(port, "/js/main.js?v=3");
        check("带 ?v= 参数也能取到文件", q.code == 200 && q.body.contains("buildExportHTML"), "code=" + q.code);

        // 4. 404
        Resp miss = get(port, "/nope.png");
        check("不存在的静态文件返回 404", miss.code == 404, "code=" + miss.code);

        // 5. 直接请求子路径（无扩展名）回退到 index.html
        Resp spa = get(port, "/editor");
        check("无扩展名路径回退到 index.html", spa.code == 200 && spa.body.contains("豆芽HTML编辑器"), "code=" + spa.code);

        // 6. 中文与空格路径不崩
        Resp weird = get(port, "/%E6%B5%8B%E8%AF%95.png");
        check("中文路径不会导致服务异常", weird.code == 404 || weird.code == 200, "code=" + weird.code);

        // 7. 并发 8 个请求
        Thread[] ts = new Thread[8];
        final int[] okCount = {0};
        for (int i = 0; i < ts.length; i++) {
            ts[i] = new Thread(() -> {
                try {
                    Resp rr = get(port, "/index.html");
                    if (rr.code == 200) synchronized (okCount) { okCount[0]++; }
                } catch (Exception ignored) {
                }
            });
            ts[i].start();
        }
        for (Thread t : ts) t.join();
        check("8 个并发请求都成功", okCount[0] == 8, "ok=" + okCount[0]);

        // 8. 固定端口复用（模拟杀进程后重开，端口保持不变）
        server.stop();
        Thread.sleep(200);
        LocalServer again = new LocalServer(fake());
        again.start(port);
        check("固定端口可复用（草稿不会因端口变化丢失）", again.getPort() == port, "port=" + again.getPort());
        Resp after = get(port, "/js/main.js");
        check("重启后仍能正常提供文件", after.code == 200 && after.body.contains("buildExportHTML"), "code=" + after.code);
        again.stop();
        Thread.sleep(150);
        System.out.println("\n== " + pass + "/" + (pass + fail) + " PASS ==");
        System.exit(fail == 0 ? 0 : 1);
    }

    static class Resp { int code; String mime = ""; String body = ""; }

    static Resp get(int port, String path) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL("http://127.0.0.1:" + port + path).openConnection();
        c.setConnectTimeout(3000);
        c.setReadTimeout(5000);
        Resp r = new Resp();
        r.code = c.getResponseCode();
        String ct = c.getContentType();
        r.mime = ct == null ? "" : ct;
        InputStream is = r.code >= 400 ? c.getErrorStream() : c.getInputStream();
        if (is != null) {
            java.io.ByteArrayOutputStream bos = new java.io.ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = is.read(buf)) > 0) bos.write(buf, 0, n);
            is.close();
            r.body = new String(bos.toByteArray(), "UTF-8");
        }
        c.disconnect();
        return r;
    }
}

