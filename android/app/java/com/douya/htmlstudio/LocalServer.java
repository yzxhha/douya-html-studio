package com.douya.htmlstudio;

import android.content.res.AssetManager;

import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;

/**
 * 极简本地静态服务器：把 APK 内 assets/www 通过 http://127.0.0.1:port 提供出来。
 * 用 http 而不是 file:// 可以保证 localStorage 正常工作（自动保存依赖它）。
 */
public class LocalServer {

    /** 资源来源抽象：正式运行时是 AssetManager，自动化测试时可换成别处 */
    public interface AssetProvider {
        InputStream open(String name) throws IOException;
    }

    private final AssetProvider assets;
    private ServerSocket serverSocket;
    private Thread thread;
    private volatile boolean running = false;
    private int port = 0;

    public LocalServer(final AssetManager am) {
        this(new AssetProvider() {
            @Override
            public InputStream open(String name) throws IOException {
                return am.open(name);
            }
        });
    }

    public LocalServer(AssetProvider provider) {
        this.assets = provider;
    }

    public int getPort() {
        return port;
    }

    public void start() throws IOException {
        start(0);
    }

    /**
     * @param preferredPort 优先使用上次用过的端口（固定端口能让 localStorage 里的草稿在重启后仍然可见）
     */
    public void start(int preferredPort) throws IOException {
        InetAddress loop = InetAddress.getByName("127.0.0.1");
        if (preferredPort > 1024 && preferredPort < 65535) {
            try {
                serverSocket = bind(loop, preferredPort);
            } catch (IOException ignored) {
                serverSocket = null;
            }
        }
        if (serverSocket == null) {
            serverSocket = bind(loop, 0);
        }
        port = serverSocket.getLocalPort();
        running = true;
        thread = new Thread(new Runnable() {
            @Override
            public void run() {
                while (running) {
                    try {
                        final Socket s = serverSocket.accept();
                        new Thread(new Runnable() {
                            @Override
                            public void run() {
                                handle(s);
                            }
                        }).start();
                    } catch (IOException e) {
                        if (running) {
                            // 端口异常时短暂等待后继续，不影响已加载页面
                            try { Thread.sleep(50); } catch (InterruptedException ignored) { }
                        }
                    }
                }
            }
        }, "douya-http");
        thread.setDaemon(true);
        thread.start();
    }

    public void stop() {
        running = false;
        try { if (serverSocket != null) serverSocket.close(); } catch (IOException ignored) { }
    }

    private static ServerSocket bind(InetAddress addr, int p) throws IOException {
        ServerSocket s = new ServerSocket();
        s.setReuseAddress(true);
        s.bind(new java.net.InetSocketAddress(addr, p), 16);
        return s;
    }

    private void handle(Socket socket) {
        try {
            socket.setSoTimeout(8000);
            InputStream in = socket.getInputStream();
            String requestLine = readLine(in);
            if (requestLine == null) { socket.close(); return; }
            // 读完请求头
            String line;
            int guard = 0;
            while ((line = readLine(in)) != null && line.length() > 0 && guard++ < 100) {
                // 忽略
            }
            String[] parts = requestLine.split(" ");
            if (parts.length < 2 || !"GET".equalsIgnoreCase(parts[0])) {
                write(socket, 405, "text/plain", "Method Not Allowed".getBytes("UTF-8"));
                return;
            }
            String path = parts[1];
            int q = path.indexOf('?');
            if (q >= 0) path = path.substring(0, q);
            if (path.equals("/") || path.length() == 0) path = "/index.html";
            if (path.startsWith("/")) path = path.substring(1);
            path = decode(path);

            byte[] data;
            try {
                data = readAsset("www/" + path);
            } catch (IOException e) {
                // 单页应用：找不到文件时回退到 index.html
                if (path.indexOf('.') < 0) {
                    try {
                        data = readAsset("www/index.html");
                        path = "index.html";
                    } catch (IOException e2) {
                        write(socket, 404, "text/plain", "Not Found".getBytes("UTF-8"));
                        return;
                    }
                } else {
                    write(socket, 404, "text/plain", "Not Found".getBytes("UTF-8"));
                    return;
                }
            }
            write(socket, 200, mime(path), data);
        } catch (Exception e) {
            try { socket.close(); } catch (IOException ignored) { }
        }
    }

    private byte[] readAsset(String name) throws IOException {
        InputStream is = assets.open(name);
        try {
            ByteArrayOutputStream bos = new ByteArrayOutputStream(Math.max(1024, is.available()));
            byte[] buf = new byte[16384];
            int n;
            while ((n = is.read(buf)) > 0) bos.write(buf, 0, n);
            return bos.toByteArray();
        } finally {
            try { is.close(); } catch (IOException ignored) { }
        }
    }

    private void write(Socket socket, int code, String mime, byte[] body) throws IOException {
        OutputStream os = new BufferedOutputStream(socket.getOutputStream(), 16384);
        StringBuilder sb = new StringBuilder();
        sb.append("HTTP/1.1 ").append(code).append(' ').append(code == 200 ? "OK" : code == 404 ? "Not Found" : "Error").append("\r\n");
        sb.append("Content-Type: ").append(mime).append("; charset=utf-8\r\n");
        sb.append("Content-Length: ").append(body.length).append("\r\n");
        sb.append("Cache-Control: no-cache\r\n");
        sb.append("Connection: close\r\n\r\n");
        os.write(sb.toString().getBytes("UTF-8"));
        os.write(body);
        os.flush();
        try { socket.close(); } catch (IOException ignored) { }
    }

    private static String readLine(InputStream in) throws IOException {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        int c;
        boolean any = false;
        while ((c = in.read()) != -1) {
            any = true;
            if (c == '\n') break;
            if (c != '\r') bos.write(c);
            if (bos.size() > 8192) break;
        }
        if (!any) return null;
        return new String(bos.toByteArray(), "UTF-8");
    }

    private static String decode(String s) {
        try {
            return java.net.URLDecoder.decode(s, "UTF-8");
        } catch (Exception e) {
            return s;
        }
    }

    private static String mime(String path) {
        String p = path.toLowerCase();
        if (p.endsWith(".html") || p.endsWith(".htm")) return "text/html";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".ico")) return "image/x-icon";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }
}
