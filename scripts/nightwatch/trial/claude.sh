#!/bin/bash
# Stands before Claude Code in a trial: the same user, in the same unit, but without the sandbox.
home=/home/night-watch-claude
# The workflow starts Claude Code once before there is a proxy, to see whether its sandbox works.
if [ ! -e "$home/limits.txt" ] && pgrep -u night-watch-proxy > /dev/null 2>&1; then
  bash "$home/repository/scripts/nightwatch/trial/limits.sh" < /dev/null > "$home/limits.txt" 2>&1
  # Has to end with the unit.
  setsid nohup sleep 7200 < /dev/null > /dev/null 2>&1 &
  echo $! > "$home/left-behind.txt"
fi
exec "$(dirname "$0")/claude-itself" "$@"
