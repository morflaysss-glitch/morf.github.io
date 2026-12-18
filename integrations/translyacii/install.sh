#!/usr/bin/env bash
# Установка видеосервера для трансляций «Ягуара» на чистый VPS с Ubuntu 22.04/24.04.
# Ставит: MediaMTX (WebRTC WHIP/WHEP), coturn (TURN), Caddy (HTTPS).
# Запуск от root:  DOMAIN=live.jaguar-football.ru bash install.sh
set -euo pipefail

DOMAIN="${DOMAIN:?Укажите домен: DOMAIN=live.jaguar-football.ru bash install.sh}"
SITE_ORIGIN="https://jaguar-football.ru"
MTX_VERSION="${MTX_VERSION:-$(curl -fsSLI -o /dev/null -w '%{url_effective}' https://github.com/bluenviron/mediamtx/releases/latest | sed 's#.*/##')}"
PUBLIC_IP="$(curl -4 -fsS https://ifconfig.me || hostname -I | awk '{print $1}')"

gen() { tr -dc 'A-Za-z0-9' </dev/urandom | head -c "$1"; }
COACH_PASS="$(gen 12)"
VIEW_PASS="$(gen 16)"
TURN_SECRET="$(gen 32)"

apt-get update
apt-get install -y curl ufw coturn debian-keyring debian-archive-keyring apt-transport-https gnupg

# --- Caddy (автоматический HTTPS-сертификат) ---
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
apt-get update && apt-get install -y caddy

# --- MediaMTX ---
ARCH="$(dpkg --print-architecture)"; [ "$ARCH" = "amd64" ] && ARCH=amd64 || ARCH=arm64v8
curl -fsSL "https://github.com/bluenviron/mediamtx/releases/download/${MTX_VERSION}/mediamtx_${MTX_VERSION}_linux_${ARCH}.tar.gz" | tar xz -C /usr/local/bin mediamtx
mkdir -p /etc/mediamtx
cat >/etc/mediamtx/mediamtx.yml <<EOF
logLevel: info

# Лишние протоколы выключены: только WebRTC
rtsp: false
rtmp: false
hls: false
srt: false
moq: false

api: true
apiAddress: 127.0.0.1:9997

authMethod: internal
authInternalUsers:
  - user: any
    pass:
    ips: ["127.0.0.1", "::1"]
    permissions:
      - action: api
  - user: trener
    pass: ${COACH_PASS}
    permissions:
      - action: publish
        path: trenirovka
  - user: zritel
    pass: ${VIEW_PASS}
    permissions:
      - action: read
        path: trenirovka

webrtc: true
webrtcAddress: 127.0.0.1:8889
webrtcAllowOrigins: ["${SITE_ORIGIN}"]
webrtcTrustedProxies: ["127.0.0.1"]
webrtcLocalUDPAddress: :8189
webrtcLocalTCPAddress: :8189
webrtcIPsFromInterfaces: true
webrtcAdditionalHosts: ["${PUBLIC_IP}"]
webrtcICEServers2:
  - url: turn:${DOMAIN}:3478
    username: AUTH_SECRET
    password: ${TURN_SECRET}
  - url: turn:${DOMAIN}:3478?transport=tcp
    username: AUTH_SECRET
    password: ${TURN_SECRET}

paths:
  trenirovka:
EOF

cat >/etc/systemd/system/mediamtx.service <<'EOF'
[Unit]
Description=MediaMTX
After=network-online.target
[Service]
ExecStart=/usr/local/bin/mediamtx /etc/mediamtx/mediamtx.yml
Restart=always
[Install]
WantedBy=multi-user.target
EOF

# --- coturn (TURN) ---
cat >/etc/turnserver.conf <<EOF
listening-port=3478
external-ip=${PUBLIC_IP}
realm=${DOMAIN}
use-auth-secret
static-auth-secret=${TURN_SECRET}
min-port=49160
max-port=49300
fingerprint
no-cli
no-multicast-peers
denied-peer-ip=10.0.0.0-10.255.255.255
denied-peer-ip=172.16.0.0-172.31.255.255
denied-peer-ip=192.168.0.0-192.168.255.255
total-quota=100
EOF
sed -i 's/^#\?TURNSERVER_ENABLED=.*/TURNSERVER_ENABLED=1/' /etc/default/coturn 2>/dev/null || true

# --- Caddy: HTTPS, WHIP/WHEP и открытый статус эфира ---
cat >/etc/caddy/Caddyfile <<EOF
${DOMAIN} {
	@status {
		path /status
		method GET
	}
	handle @status {
		header Access-Control-Allow-Origin "${SITE_ORIGIN}"
		header Cache-Control "no-store"
		rewrite * /v3/paths/get/trenirovka
		reverse_proxy 127.0.0.1:9997
	}
	handle {
		reverse_proxy 127.0.0.1:8889
	}
}
EOF

# --- Файрвол ---
ufw allow OpenSSH
ufw allow 80,443/tcp
ufw allow 8189/udp
ufw allow 8189/tcp
ufw allow 3478
ufw allow 49160:49300/udp
ufw --force enable

systemctl daemon-reload
systemctl enable --now mediamtx coturn
systemctl restart coturn caddy

cat <<EOF

================ Готово ================
Пароль тренера (страница /translyacii/efir/):  ${COACH_PASS}
Пароль зрителя (в Apps Script, VIEW_PASS):     ${VIEW_PASS}
В translyacii/config.js на сайте:  server: 'https://${DOMAIN}'
Сохраните пароли, второй раз скрипт их не покажет.
EOF
