#!/usr/bin/env bats
# Runs the real assistant against a stand-in AI on this machine. Root commands run only on a CI machine.

AI="${BATS_TEST_DIRNAME}/../../linux/ai/maddix-ai.sh"

setup_file() {
  command -v jq >/dev/null || sudo apt-get install -y jq iptables
  python3 "${BATS_TEST_DIRNAME}/../helpers/fake-ai.py" >/dev/null 2>&1 3>&- &
  echo $! >"$BATS_FILE_TMPDIR/pid"
  for _ in $(seq 50); do curl -s -o /dev/null http://localhost:20128/models && break; sleep 0.1; done
}
teardown_file() { kill "$(cat "$BATS_FILE_TMPDIR/pid")"; }
setup() {
  export MADDIX_HOME="$BATS_TEST_TMPDIR/home" MADDIX_GUARD_SECONDS=14
  mkdir -p "$MADDIX_HOME"
  echo '{"provider":"router","url":"http://localhost:20128/v1","model":"m-one","key":"test-key-123"}' >"$MADDIX_HOME/ai.conf"
}
chat() { printf '%s\n' "$@" /quit | bash "$AI" 2>&1; }
ci() { [[ -n "${CI:-}" ]] || skip "changes the system, so only on a CI machine"; }

@test "asks before it writes a script" { run chat hello; [[ "$output" == *"Which domain?"* ]]; }
@test "saves the settings for the user only" {
  rm -r "$MADDIX_HOME"; printf '7\ntest-key-123\nm-one\n/quit\n' | bash "$AI" >/dev/null 2>&1
  [ "$(stat -c %a "$MADDIX_HOME/ai.conf")" = 600 ]
}
@test "does not run without a yes" { run chat file /run no; [[ "$output" == *"Not run"* ]]; [ ! -d "$MADDIX_HOME/runs" ]; }
@test "refuses a script that deletes the system" { run chat bad /run; [[ "$output" == *"will not run"* && "$output" == *"No script yet"* ]]; }
@test "sends a broken script back" { run chat broken; [[ "$output" == *"has a mistake"* ]]; }
@test "shows the reason when the key is wrong" { sed -i 's/test-key-123/nope/' "$MADDIX_HOME/ai.conf"; run chat hello; [[ "$output" == *"bad key"* ]]; }
@test "refuses plain http to another machine" { run bash -c "source '$AI'; safe_url http://example.com/v1"; [ "$status" -ne 0 ]; }
@test "runs after a yes and masks secrets it sends back" {
  ci; run chat file /run yes y; [[ "$output" == *Finished* ]]; [ "$(sudo cat /root/maddix-test)" = hi ]
  run jq -r '.messages[-1].content' /tmp/last.json; [[ "$output" == *"password=(hidden)"* && "$output" != *hunter2secret* ]]
}
@test "puts the firewall back when nobody confirms" {
  ci; sudo iptables -A INPUT -p tcp --dport 4444 -j ACCEPT; run chat wall /run yes no n; [[ "$output" == *"settings return"* ]]
  sleep 16; run sudo iptables -S INPUT; [[ "$output" == *"-P INPUT ACCEPT"* && "$output" == *4444* ]]
}
