# Sourced by build.sh. Timings are local diagnostics, never deployment assets.
BUILD_TIMINGS_FILE="${BUILD_TIMINGS_FILE:-.generated/build-timings.tsv}"
export BUILD_TIMINGS_FILE
mkdir -p "$(dirname "$BUILD_TIMINGS_FILE")"
printf 'seconds\tstatus\tcommand\n' > "$BUILD_TIMINGS_FILE"
step() {
  local started=$EPOCHREALTIME finished code
  if "$@"; then code=0; else code=$?; fi
  finished=$EPOCHREALTIME
  # One append per step keeps concurrent task records intact.
  awk -v a="$started" -v b="$finished" -v code="$code" -v command="$*" 'BEGIN {printf "%.6f\t%d\t%s\n", b-a,code,command}' >> "$BUILD_TIMINGS_FILE"
  return "$code"
}
parallel_steps() {
  # At most two disjoint artifact writers. A serial override supports low RAM CI.
  local limit="${BUILD_CONCURRENCY:-2}" file pid status=0
  local -a pids=()
  case "$limit" in 1|2) ;; *) echo 'BUILD_CONCURRENCY must be 1 or 2' >&2; return 2;; esac
  for file in "$@"; do
    step node "$file" & pids+=("$!")
    if [ "${#pids[@]}" -eq "$limit" ]; then
      for pid in "${pids[@]}"; do wait "$pid" || status=$?; done
      [ "$status" -eq 0 ] || return "$status"
      pids=()
    fi
  done
  for pid in "${pids[@]}"; do wait "$pid" || status=$?; done
  return "$status"
}
