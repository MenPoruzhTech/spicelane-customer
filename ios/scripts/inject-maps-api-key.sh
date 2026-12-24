#!/bin/sh
# Inject GOOGLE_MAPS_API_KEY from the project .env into the built Info.plist.
# The key is a client identifier, not a server secret. Do not echo the value.

set -e

ENV_FILE="${SRCROOT}/../.env"
PLIST="${TARGET_BUILD_DIR}/${INFOPLIST_PATH}"

if [ ! -f "$PLIST" ]; then
  echo "error: built Info.plist not found at ${PLIST}" >&2
  exit 1
fi

KEY=""
if [ -f "$ENV_FILE" ]; then
  KEY=$(grep -E '^GOOGLE_MAPS_API_KEY=' "$ENV_FILE" | tail -n 1 | cut -d '=' -f2- | tr -d '\r')
  KEY=$(printf '%s' "$KEY" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//")
fi

if [ -z "$KEY" ] || [ "$KEY" = "your_google_maps_api_key_here" ]; then
  echo "warning: GOOGLE_MAPS_API_KEY missing in .env; iOS Google Maps will not load."
  exit 0
fi

if /usr/libexec/PlistBuddy -c "Print :GMSApiKey" "$PLIST" >/dev/null 2>&1; then
  /usr/libexec/PlistBuddy -c "Set :GMSApiKey ${KEY}" "$PLIST"
else
  /usr/libexec/PlistBuddy -c "Add :GMSApiKey string ${KEY}" "$PLIST"
fi
