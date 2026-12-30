#!/bin/sh
# Foreground daemon launcher for OpenWrt procd (execs in-place so procd supervises the exact daemon PID)

INST_ID="$1"
LN_NAME="$2"
OUTPUT_LOG="$3"
shift 3

[ "$#" -gt 0 ] || exit 1
BIN_PATH="$1"
shift

CONFIG="kwall"
TMP_PATH="/tmp/etc/${CONFIG}_tmp"

case "$LN_NAME" in
	sing-box*|chinadns_ng*|dnsmasq*)
		if [ -w "/proc/$$/oom_score_adj" ]; then
			printf '%s' "-500" > "/proc/$$/oom_score_adj" 2>/dev/null || true
		fi
		;;
esac

# Self-heal TUN table-106 routing automatically whenever procd respawns sing-box_global after an unexpected crash
if [ "$INST_ID" = "sing-box_global" ] && [ -r "${TMP_PATH}/var_cache" ]; then
	_nft_rdy=$(sed -n 's/^NFT_READY=//p' "${TMP_PATH}/var_cache" 2>/dev/null | tail -n 1 | tr -d '"'"'"'')
	_tun_mod=$(sed -n 's/^ACTIVE_TUN_MODE=//p' "${TMP_PATH}/var_cache" 2>/dev/null | tail -n 1 | tr -d '"'"'"'')
	if [ "$_nft_rdy" = "1" ] && [ -n "$_tun_mod" ]; then
		(
			_tw=0
			while [ "$_tw" -lt 30 ] && ! ip link show kwl-tun >/dev/null 2>&1; do
				lua -e 'require("nixio").nanosleep(0, 80000000)' 2>/dev/null || sleep 1
				_tw=$((_tw + 1))
			done
			if ip link show kwl-tun >/dev/null 2>&1; then
				ip link set kwl-tun up 2>/dev/null
				sysctl -w net.ipv4.conf.kwl-tun.rp_filter=0 >/dev/null 2>&1
				ip route replace blackhole default table 106 metric 65535 2>/dev/null
				ip route replace default dev kwl-tun table 106 2>/dev/null
				ip rule del fwmark 0x4b000032/0xff0000ff table 106 2>/dev/null
				ip rule add fwmark 0x4b000032/0xff0000ff table 106 pref 106 2>/dev/null
				if [ "$(uci -q get ${CONFIG}.@global_forwarding[0].ipv6_tproxy || echo 0)" = "1" ]; then
					sysctl -w net.ipv6.conf.kwl-tun.disable_ipv6=0 >/dev/null 2>&1
					ip -6 route replace blackhole default table 106 metric 65535 2>/dev/null
					ip -6 route replace default dev kwl-tun table 106 2>/dev/null
					ip -6 rule del fwmark 0x4b000032/0xff0000ff table 106 2>/dev/null
					ip -6 rule add fwmark 0x4b000032/0xff0000ff table 106 pref 106 2>/dev/null
				fi
			fi
		) </dev/null >/dev/null 2>&1 &
	fi
fi

if [ -n "$OUTPUT_LOG" ] && [ "$OUTPUT_LOG" != "/dev/null" ]; then
	mkdir -p "$(dirname "$OUTPUT_LOG")" >/dev/null 2>&1 || true
	[ ! -f "$OUTPUT_LOG" ] && { : > "$OUTPUT_LOG" 2>/dev/null || true; }
	exec </dev/null >>"$OUTPUT_LOG" 2>&1
else
	exec </dev/null >/dev/null 2>&1
fi

case "$LN_NAME" in
	sing-box*)
		if [ -z "${GOMEMLIMIT:-}" ] && [ -r /proc/meminfo ]; then
			_mem_kb=$(awk '/^MemTotal:/ {print $2; exit}' /proc/meminfo 2>/dev/null)
			if [ -n "$_mem_kb" ] && [ "$_mem_kb" -gt 0 ] && [ "$_mem_kb" -le 560000 ] 2>/dev/null; then
				_mem_mib=$(( (_mem_kb * 45) / 102400 ))
				[ "$_mem_mib" -lt 96 ] && _mem_mib=96
				[ "$_mem_mib" -gt 240 ] && _mem_mib=240
				GOMEMLIMIT="${_mem_mib}MiB"
				export GOMEMLIMIT
			fi
		fi
		if [ -z "${TZ:-}" ] && [ -r /usr/share/kwall/utils.sh ]; then
			_go_tz=$(. /usr/share/kwall/utils.sh >/dev/null 2>&1; ensure_go_core_tz 2>/dev/null || true)
			if [ -n "$_go_tz" ]; then
				TZ="$_go_tz"
				export TZ
			fi
		fi
		_dgid="${DIRECT_GID:-9954}"
		if [ -r "${TMP_PATH}/var_cache" ]; then
			_cg=$(sed -n 's/^DIRECT_GID=//p' "${TMP_PATH}/var_cache" 2>/dev/null | tail -n 1 | tr -d '"'"'"'')
			[ -n "$_cg" ] && _dgid="$_cg"
		fi
		exec lua -e '
			local n = require "nixio"
			local unpack = table.unpack or unpack
			local g = tonumber(arg[1])
			if g and g > 0 then
				if not n.setgid(g) then os.exit(1) end
			end
			n.execp(unpack(arg, 2))
			os.exit(127)
		' "$_dgid" "$BIN_PATH" "$@"
		;;
	*)
		exec "$BIN_PATH" "$@"
		;;
esac
