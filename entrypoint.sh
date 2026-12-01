#!/bin/sh
set -eu

# Generate default.conf từ default.conf.template
 envsubst '${APP_API_URL} ${APP_API_AUTH_URL} ${APP_API_EIU_APP} ${APP_KEYCLOAK_AUTHORITY} ${APP_API_VERSION}' \
  < /etc/nginx/conf.d/default.conf.template \
  > /etc/nginx/conf.d/default.conf

# Start nginx
exec "$@"
