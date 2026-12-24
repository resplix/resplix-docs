export type Mode = "safe" | "unsafe" | "early";
export interface Config {
  cap: number;
  rate: number;
  speed: number;
  reliability: number;
  mode: Mode;
}
export type Phase =
  "WAL" | "PREPARE" | "DECIDED" | "ACK" | "SYNC" | "DONE" | "WAIT";
export interface Chunk {
  id: number;
  phase: Phase;
  at: number;
  decision?: boolean;
  replay?: boolean;
  applied?: boolean;
  lost?: boolean;
  temp?: boolean;
}
export type EventType =
  | "FLOW"
  | "CRASH"
  | "RECOVER"
  | "LINK"
  | "LOSS"
  | "DEDUP"
  | "DUPLICATE"
  | "APPLY"
  | "RETRY"
  | "DECIDE"
  | "ACK"
  | "COMMIT"
  | "FREE"
  | "INGEST"
  | "WAL"
  | "REPLAY"
  | "PREPARE"
  | "EARLY";
export interface LogEntry {
  key: number;
  time: number;
  type: EventType;
  id: number;
  msg: string;
}
export const bounds = {
  cap: [1, 128],
  rate: [0, 20],
  speed: [0, 20],
  reliability: [0, 100],
} as const;
export type Setting = keyof typeof bounds;

/** One sender, one destination. One tick is 50 ms. No wall clock or DOM dependency. */
export class Pipeline implements Config {
  cap = 32;
  rate = 6;
  speed = 5;
  reliability = 100;
  mode: Mode = "safe";
  t = 0;
  n = 0;
  done = 0;
  freed = 0;
  effects = 0;
  duplicates = 0;
  loss = 0;
  hits = 0;
  lastAck = 0;
  queue: Chunk[] = [];
  events: LogEntry[] = [];
  blocked = false;
  offline = false;
  dead = false;
  drop = false;
  private serial = 0;
  private seed = 77;
  private credit = 0;
  private input = 0;
  // Early ACKs can leave a volatile effect after the sender has reclaimed its slot.
  private buffer: Chunk[] = [];
  constructor(config: Partial<Config> = {}) {
    for (const key of Object.keys(bounds) as Setting[])
      this.configure(key, config[key] ?? this[key]);
    this.mode = config.mode ?? "safe";
  }
  configure(key: Setting, value: number) {
    if (!Number.isFinite(value)) return;
    const [min, max] = bounds[key];
    this[key] = Math.max(
      key === "cap" ? Math.max(min, this.queue.length) : min,
      Math.min(max, Math.round(value)),
    );
    this.pressure();
  }
  // A reducer must never mutate a previously rendered snapshot. Keep buffered
  // entries linked to the same cloned chunk when it is still in the queue.
  copy() {
    const copy = Object.assign(new Pipeline(), this);
    copy.queue = this.queue.map((q) => ({ ...q }));
    copy.buffer = this.buffer.map(
      (q) => copy.queue.find((item) => item.id === q.id) ?? { ...q },
    );
    copy.events = this.events.slice();
    return copy;
  }
  private log(type: EventType, id: number, msg: string) {
    this.events.unshift({
      key: ++this.serial,
      time: this.t / 20,
      type,
      id,
      msg,
    });
    this.events.length = Math.min(400, this.events.length);
  }
  private chance() {
    this.seed = (1664525 * this.seed + 1013904223) >>> 0;
    return this.seed / 4294967296 < this.reliability / 100;
  }
  private pressure() {
    let b = this.queue.length >= this.cap && this.rate > 0;
    if (b !== this.blocked) {
      this.blocked = b;
      this.log(
        "FLOW",
        0,
        b ? "Spool full · source paused" : "Source unblocked",
      );
    }
  }
  crash() {
    this.dead = true;
    this.log("CRASH", 0, "Sender stopped · volatile state lost");
    this.credit = this.input = 0;
    for (let q of this.queue) if (q.phase !== "DONE") q.phase = "WAL";
  }
  restart() {
    this.dead = false;
    this.log(
      "RECOVER",
      0,
      "Scanned WAL · " + (this.n - this.done) + " pending",
    );
    for (let q of this.queue)
      if (q.phase !== "DONE") {
        q.at = this.t;
        q.replay = true;
        q.phase = q.decision ? "DECIDED" : "WAL";
      }
  }
  outage() {
    this.offline = !this.offline;
    this.log(
      "LINK",
      0,
      this.offline ? "Destination offline" : "Destination restored",
    );
    if (this.offline)
      for (let q of this.buffer)
        if (q.temp) {
          q.temp = false;
          if (!q.applied && !q.lost) {
            this.loss++;
            this.log("LOSS", q.id, "Early ACK · volatile effect lost");
            q.lost = true;
          }
        }
    if (this.offline) this.buffer = [];
  }
  private apply(q: Chunk) {
    if (q.applied) {
      if (this.mode !== "unsafe") {
        this.hits++;
        this.log("DEDUP", q.id, "Already committed · returning ACK");
        return;
      }
      this.duplicates++;
      this.log("DUPLICATE", q.id, "COMMIT applied again");
    } else {
      q.applied = true;
      if (q.lost) {
        this.loss--;
        q.lost = false;
      }
      this.log("APPLY", q.id, "Destination effect durable");
    }
    this.effects++;
  }
  private retry(q: Chunk, msg: string) {
    q.phase = "WAIT";
    q.at = this.t + 20;
    q.replay = true;
    this.log("RETRY", q.id, msg + " · retry in 1 s");
  }
  tick() {
    this.t++;
    if (this.t % 40 === 0) {
      for (let q of this.buffer)
        if (q.temp) {
          this.apply(q);
          q.temp = false;
        }
      this.buffer = [];
    }
    if (this.dead) return;
    for (let q of this.queue) {
      if (q.at > this.t) continue;
      switch (q.phase) {
        case "PREPARE":
          if (this.offline || !this.chance()) {
            this.retry(q, "No READY");
            break;
          }
          q.decision = true;
          q.at = this.t + 2;
          q.phase = "DECIDED";
          this.log("DECIDE", q.id, "READY received · COMMIT decision synced");
          break;
        case "ACK":
          this.lastAck = q.id;
          this.log("ACK", q.id, "Final ACK received");
          q.phase = "SYNC";
          q.at = this.t + 2;
          break;
        case "SYNC":
          q.phase = "DONE";
          this.done++;
          this.log("COMMIT", q.id, "Local completion record synced");
          q.at = this.t + 3;
          break;
        case "WAIT":
          q.phase = q.decision ? "DECIDED" : "WAL";
          break;
      }
    }
    // Reclaim only a contiguous completed prefix. A lost ACK can hold later slots.
    while (this.queue[0]?.phase === "DONE" && this.queue[0].at <= this.t) {
      let q = this.queue.shift()!;
      this.freed = q.id;
      this.log("FREE", q.id, "Reclaimed 1 MiB");
    }
    this.pressure();
    if (!this.blocked) {
      this.input += this.rate;
      if (this.input >= 20) {
        this.input -= 20;
        let id = ++this.n;
        this.log("INGEST", id, "Source chunk received");
        this.queue.push({ id, phase: "WAL", at: this.t + 1 });
        this.log("WAL", id, "DATA synced · source acknowledged");
      }
    }
    this.pressure();
    // Cap banked bandwidth when the queue drains.
    this.credit = this.speed ? this.credit + this.speed : 0;
    let q = this.queue.find((x) => x.phase === "WAL" && x.at <= this.t);
    if (q && this.credit >= 20 && this.speed) {
      this.credit -= 20;
      q.phase = "PREPARE";
      q.at = this.t + 4;
      this.log(q.replay ? "REPLAY" : "PREPARE", q.id, "Sent PREPARE");
    }
    this.credit = Math.min(20, this.credit);
    for (let q of this.queue)
      if (q.phase === "DECIDED") {
        if (q.at > this.t) continue;
        if (q.replay) this.log("REPLAY", q.id, "Retrying COMMIT from WAL");
        if (this.offline || !this.chance()) {
          this.retry(q, "COMMIT unreachable");
          continue;
        }
        if (this.mode === "early" && !q.applied) {
          if (!q.temp) this.buffer.push(q);
          q.temp = true;
          this.log("EARLY", q.id, "ACK before durable effect");
        } else this.apply(q);
        if (this.drop || !this.chance()) {
          this.drop = false;
          this.retry(q, "Final ACK lost");
          continue;
        }
        q.phase = "ACK";
        q.at = this.t + 4;
      }
  }
}
