#!/usr/bin/env bash
# Run on root@10.31.0.1 AFTER Huawei Cloud DNS points piailab.cn (and optionally www.piailab.cn) to 183.6.47.156.
# Expands the existing Let's Encrypt certificate /etc/letsencrypt/live/piailab.cn to include the bare domain
# without interrupting any of the 12 existing *.piailab.cn subdomains, then reloads nginx-proxy.
set -euo pipefail

DOMAINS=(
  piailab.cn
  ai4snews.piailab.cn
  api.piailab.cn
  euler.piailab.cn
  github-hooks.piailab.cn
  omniknowledge.piailab.cn
  omnimind.piailab.cn
  omnipatent.piailab.cn
  omniplotter.piailab.cn
  omnischolar.data.piailab.cn
  omnischolar.piailab.cn
  omnisketch.piailab.cn
  omnislide.piailab.cn
)

# Also include www.piailab.cn automatically if its DNS already resolves to 183.6.47.156
if getent ahostsv4 www.piailab.cn 2>/dev/null | awk '{print $1}' | grep -qx '183.6.47.156'; then
  DOMAINS+=(www.piailab.cn)
fi

ARGS=()
for d in "${DOMAINS[@]}"; do
  ARGS+=(-d "$d")
done

echo "Requesting expanded certificate for ${#DOMAINS[@]} domains..."
/usr/bin/docker run --rm \
  -v /opt/nginx/certs:/etc/letsencrypt \
  -v /opt/nginx/webroot/html:/var/www/html \
  certbot/certbot certonly \
  --webroot -w /var/www/html \
  --cert-name piailab.cn \
  --expand \
  --non-interactive \
  --agree-tos \
  --keep-until-expiring \
  "${ARGS[@]}"

docker exec nginx-proxy nginx -t
docker exec nginx-proxy nginx -s reload
echo "Certificate updated and nginx-proxy reloaded successfully."
