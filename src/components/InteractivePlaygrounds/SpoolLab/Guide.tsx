export function Guide() {
  return (
    <>
      <p>
        Select a sequence in the event log to inspect its history. Each 1 MiB
        slot holds one chunk, including reserved record space. The source waits
        when full. DATA and its stable stream ID + sequence are synced before
        source ACK. The source retains unaccepted input. Sequence numbers
        survive reclamation.
      </p>
      <b>Two phases per chunk</b>
      <p>
        1. PREPARE stages an invisible durable copy. READY means the destination
        can finish after a restart. The sender syncs an irrevocable COMMIT
        decision before sending COMMIT.
      </p>
      <p>
        2. The destination applies the effect and replies. The sender syncs a
        completion record after the final ACK. Only a contiguous completed
        prefix can be reclaimed. Pending includes ambiguous remote commits.
        Effects can arrive out of order.
      </p>
      <b>Try losing an ACK</b>
      <p>
        Drop the next ACK at 100% reliability. The sender retries after one
        second. Durable mode atomically records the effect and its ID forever. A
        retry returns success without another effect. Switch to no deduplication
        and repeat to see a duplicate. Changing modes resets the run.
      </p>
      <b>Try losing data</b>
      <p>
        Early ACK mode buffers effects until the next even simulated second.
        Take the destination offline after an early ACK to discard its volatile
        buffer. A locally completed chunk can now be missing. Loss counts
        discarded effects still missing, including any awaiting replay.
      </p>
      <b>Scope and timing</b>
      <p>
        Exactly-once effects require stable IDs, intact disks, atomic durable
        deduplication covering all effects, and eventual delivery. This is a
        single-participant, commit-only model. No aborts, disk corruption or
        external side effects are modeled. Sender crashes clear volatile state.
        Restart scans the simulated disk and retries undecided prepares or
        logged decisions. Reloading the page starts a fresh demo.
      </p>
      <p>
        Throughput caps new PREPARE attempts per second. Decisions retry
        independently. Reliability applies independently to the PREPARE
        exchange, COMMIT delivery and final ACK. Each step advances 100 ms.
        Reset clears the run and keeps settings. Capacity cannot shrink below
        occupied slots.
      </p>
    </>
  );
}
