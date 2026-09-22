// substrate-witness-log: The canonical chain-of-observations primitive.
// The witness log is the substrate's typed memory. Each entry has a typed
// relationship to the previous entry (via prev_hash).

const { fnv1a64Hex, Observation } = require('@superinstance/observation-primitive');

class WitnessLog {
  constructor(opts = {}) {
    this.entries = [];
    this.genesis_hash = opts.genesis_hash || '0xcbf29ce484222325d0c47a99a89c4fdae1d04f6b3e0b3e7c2a5d3b8e0c4d7e0a';
  }

  /** Append a new observation. prev_hash links to the prior entry. */
  append(observation) {
    const o = observation instanceof Observation ? observation : new Observation(observation);
    const prev = this.entries[this.entries.length - 1];
    const entry = {
      seq: this.entries.length + 1,
      observation: o.toJSON ? o.toJSON() : o,
      prev_hash: prev ? prev.entry_hash : this.genesis_hash,
      time: o.time ?? Date.now(),
    };
    entry.entry_hash = fnv1a64Hex(JSON.stringify({
      seq: entry.seq,
      o: entry.observation,
      p: entry.prev_hash,
      t: entry.time,
    }));
    this.entries.push(entry);
    return entry;
  }

  /** Traverse from a known entry forward. */
  traverse(startSeq = 0) {
    return this.entries.filter(e => e.seq >= startSeq);
  }

  /** Find observations referencing a given observation id. */
  findById(id) {
    return this.entries.find(e => (e.observation?.id || e.observation?.id) === id);
  }

  /** The current head. */
  head() {
    return this.entries[this.entries.length - 1] || null;
  }

  /** Number of entries. */
  size() {
    return this.entries.length;
  }

  /** Serialize for storage or transmission. */
  serialize() {
    return JSON.stringify({
      genesis_hash: this.genesis_hash,
      entries: this.entries,
    });
  }

  /** Restore from a serialized log. */
  static deserialize(json) {
    const data = typeof json === 'string' ? JSON.parse(json) : json;
    const log = new WitnessLog({ genesis_hash: data.genesis_hash });
    log.entries = data.entries || [];
    return log;
  }
}

module.exports = { WitnessLog };
