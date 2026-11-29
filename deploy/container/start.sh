#!/bin/sh
# 同一个容器里拉起 rpc、mq、api。参数三个一组：日志名 二进制 配置。二进制为 "-" 时跳过。
pids=""

shutdown() {
	# shellcheck disable=SC2086
	kill $pids 2>/dev/null || true
	wait
}

trap 'shutdown; exit 0' INT TERM

while [ "$#" -ge 3 ]; do
	tag=$1
	bin=$2
	cfg=$3
	shift 3
	if [ "$bin" = "-" ]; then
		continue
	fi
	fifo=$(mktemp -u "/tmp/${tag}.XXXXXX")
	mkfifo "$fifo"
	while IFS= read -r line || [ -n "$line" ]; do
		printf '%s %s\n' "$tag" "$line"
	done < "$fifo" &
	"$bin" -f "$cfg" >"$fifo" 2>&1 &
	pids="$pids $!"
done

while true; do
	for pid in $pids; do
		if ! kill -0 "$pid" 2>/dev/null; then
			shutdown
			exit 1
		fi
	done
	sleep 1
done
