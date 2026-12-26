---
title: 从别的设备访问
description: 在家里的网络里打开，或者配好域名和 HTTPS 从外面访问。
---

刚装好的 FYMS 只有本机能打开。要给手机、电视用，按你的情况选一种。

## 只在家里用

打开 `docker-compose.yml`，把端口这一行最前面的 `127.0.0.1:` 去掉：

```yaml
    ports:
      - "8961:8961"
```

运行 `docker compose up -d --wait`，家里的设备就能用 `http://这台机器的内网地址:8961` 打开。

这样没有加密，密码在网络里是明文。**不要在路由器上把这个端口转发到公网。**

## 从外面访问

要有一个域名，再用反向代理加上 HTTPS。端口那一行保持原样，只让代理去连。

### Caddy

证书会自动申请，最省事：

```text
fyms.example.com {
    reverse_proxy 127.0.0.1:8961
}
```

### Nginx

证书要自己准备好：

```nginx
server {
    listen 443 ssl;
    server_name fyms.example.com;
    ssl_certificate     /etc/ssl/fyms/fullchain.pem;
    ssl_certificate_key /etc/ssl/fyms/privkey.pem;

    client_max_body_size 200m;

    location / {
        proxy_pass http://127.0.0.1:8961;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_buffering off;
        proxy_read_timeout 300s;
    }
}
```

`proxy_buffering off` 让视频边读边发，拖动进度更快。`Upgrade` 和 `Connection` 两行给[远程控制](../../guide/activity/#远程控制)用。

:::caution
代理的访问日志会记下完整网址，有的播放器把登录令牌写在网址里。日志不要给别人看，也可以让代理不记 `?` 后面的部分。
:::

## 核对访客的地址

配好代理以后，到后台「访问与安全 → 访问限额 → 真实 IP」，看「现在认到的你的 IP」对不对。

默认信任本机和内网的代理，多数情况不用改。认成了代理的地址时，把代理的地址填进「可信代理」。这一项错了，按地址算的限额和封禁都会不准。

## 几个地址都能用

家里一个地址、外面一个地址时，到「系统 → 服务设置 → 播放 → 播放器线路」把它们填上。支持切换线路的播放器登录以后可以直接选。
