import type { DocPage } from '../types';

export const RECOVERY_PAGES: DocPage[] = [
  {
    id: 'pgstream-overview', slug: 'pg-stream', title: 'PostgreSQL', category: 'database-connectors',
    categoryLabel: 'Database connectors', summary: 'Stream PostgreSQL base backups and physical WAL, and verify direct migrations.',
    readTime: '4 min read', githubRepo: 'https://github.com/resplix/pg-stream',
    sections: [
      {
        id: 'quickstart', title: 'Local migration', content: 'Run the disposable source and target from the repository. The recovery campaign uses the repository’s own TCP proxy fixture.',
        codeSnippets: [{ language: 'bash', label: 'Terminal', code: 'make db-start\nmake dataset\nmake build-rust\nmake migrate-rust\nmake verify-rust\nmake test-recovery' }],
      },
      { id: 'physical', title: 'Physical backup and WAL', content: 'Use backup-stream for base backup capture, backup-transfer for an existing archive, and wal-stream for physical WAL. Keep the source cluster identity, timeline, and LSN alongside the artifact. Verify the restored PostgreSQL instance before directing applications to it.' },
    ],
    relatedPages: ['backup-recovery'],
  },
  {
    id: 'mongo-stream', slug: 'mongo-stream', title: 'MongoDB', category: 'database-connectors',
    categoryLabel: 'Database connectors', summary: 'Transfer physical archives and migrate MongoDB collections with durable checkpoints.',
    readTime: '3 min read', githubRepo: 'https://github.com/resplix/mongo-stream',
    sections: [
      { id: 'quickstart', title: 'Build and run', content: 'The source build includes the Rust library and the CLI. Use the repository fixtures for a disposable migration.',
        codeSnippets: [{ language: 'bash', label: 'Terminal', code: 'cargo build --locked --release\nmake e2e\nmake durability-e2e' }] },
      { id: 'recovery', title: 'Checkpoints', content: 'Use plan, migrate, resume, and verify for collection migration. Use stream for live change streams on a replica set. Use backup-transfer for an immutable cold archive. Transfer verification covers the bytes, and the MongoDB restore procedure verifies and activates the database.' },
    ],
    relatedPages: ['backup-recovery'],
  },
  {
    id: 'mysql-stream', slug: 'mysql-stream', title: 'MySQL', category: 'database-connectors',
    categoryLabel: 'Database connectors', summary: 'Back up MySQL 8.4, migrate InnoDB snapshots, and verify GTID catch-up at cutover.',
    readTime: '4 min read', githubRepo: 'https://github.com/resplix/mysql-stream',
    sections: [
      { id: 'quickstart', title: 'Local MySQL 8.4 rehearsal', content: 'Build the Rust workspace, then create disposable source and destination instances.',
        codeSnippets: [{ language: 'bash', label: 'Terminal', code: 'cargo build --locked\nmake db-start\nmake dataset\nmake plan\nmake migrate\nmake verify' }] },
      { id: 'cutover', title: 'Cutover and recovery', content: 'After live snapshot migration, catch up from the recorded GTID anchor. Pause source writes and record the final GTID set, then run binlog-stream --until-gtid and verify --at-gtid with the same state directory. Use a fresh baseline if the live read view was lost or required GTIDs have been purged.' },
    ],
    relatedPages: ['backup-recovery'],
  },
  {
    id: 'cassandra-stream', slug: 'cassandra-stream', title: 'Cassandra', category: 'database-connectors',
    categoryLabel: 'Database connectors', summary: 'Plan Murmur3 ranges and capture verified node-local SSTable snapshots.',
    readTime: '4 min read', githubRepo: 'https://github.com/resplix/cassandra-stream',
    sections: [
      { id: 'backup', title: 'Capture a node-local backup', content: 'Run with access to nodetool and all data directories for one node. The Rust library also exposes partition planning, snapshot discovery, and archive creation.',
        codeSnippets: [{ language: 'bash', label: 'Terminal', code: 'cassandra-stream backup --keyspace app --table items --tag nightly --data-dir /var/lib/cassandra/data --output snapshot.tar\ncassandra-stream verify-snapshot --source snapshot.tar' }] },
      {
        id: 'relay', title: 'Stream a retained SSTable snapshot',
        content: 'Relay mode builds the same TAR stream from the retained snapshot without storing a source TAR. Keep the tagged snapshot and both state directories until the destination archive is verified. On retry, reuse the same output and pass --existing-snapshot.',
        codeSnippets: [{ language: 'bash', label: 'Relay mode', code: 'cassandra-stream backup --mode relay --existing-snapshot --keyspace app --table items --tag nightly --data-dir /var/lib/cassandra/data --output restored.tar --state-dir ./relay --destination-state-dir ./destination' }],
      },
      { id: 'restore', title: 'Restore the archive', content: 'Create a matching table on a compatible Cassandra 5.0 instance. Stage SSTables in the matching keyspace and table subtrees and import them with nodetool. Compare the restored rows before using the target. Cluster-wide consistency is coordinated by the caller.' },
    ],
    relatedPages: ['backup-recovery'],
  },
  {
    id: 'sentinel-io', slug: 'sentinel-io', title: 'Sentinel IO', category: 'reliability',
    categoryLabel: 'Reliability', summary: 'Detect process signals and infrastructure degradation from Rust.',
    readTime: '2 min read', githubRepo: 'https://github.com/resplix/sentinel-io',
    sections: [
      { id: 'install', title: 'Install', content: 'Add the crate to an application that owns the retry and checkpoint policy.',
        codeSnippets: [{ language: 'bash', label: 'Cargo', code: 'cargo add resplix-sentinel-io' }] },
      { id: 'integration', title: 'Integration', content: 'Use the library’s signal and watcher APIs at the application boundary. Let the application decide whether to pause intake, drain, or persist a checkpoint. Consult the repository for the platform support of each detector.' },
    ],
    relatedPages: ['wal', 'backup-recovery'],
  },
  {
    id: 'wal', slug: 'wal', title: 'Write-ahead log', category: 'reliability',
    categoryLabel: 'Reliability', summary: 'Embed durable records and checkpoints in Rust or Go applications.',
    readTime: '2 min read', githubRepo: 'https://github.com/resplix/wal-rs',
    sections: [
      { id: 'rust', title: 'Rust', content: 'Use wal-rs for binary records and durable checkpoints. Preserve the state directory across process restarts and acknowledge application progress after the durability boundary.',
        codeSnippets: [{ language: 'bash', label: 'Cargo', code: 'cargo add resplix-wal-rs' }] },
      { id: 'go', title: 'Go', content: 'The wal-go repository provides the Go implementation. Use the import path declared in its go.mod and follow its recovery API for Go control-plane tools.' },
    ],
    relatedPages: ['backup-recovery'],
  },
  {
    id: 'backup-recovery', slug: 'backup-recovery', title: 'Backup recovery contract', category: 'reliability',
    categoryLabel: 'Reliability', summary: 'Understand byte offsets, verified restore, and database recovery positions.',
    readTime: '4 min read', githubRepo: 'https://github.com/resplix/wal-rs/tree/main/crates/backup-relay',
    sections: [
      { id: 'transport', title: 'Transfer a retained artifact', content: 'Use a dedicated relay state directory and a separate destination state directory. Recovery binds the original immutable source, chunk size, and restore destination. Plan capacity for both bounded spools and the complete destination output.' },
      { id: 'checkpoint', title: 'Resume at the durable offset', content: 'A checkpoint gives the first byte after the last durable chunk. A process can write another chunk and crash before recording it. Reapply that range at the same offset or truncate the unfinished tail to the checkpoint first.' },
      { id: 'activation', title: 'Verify before activation', content: 'Verify the complete restored artifact by length and BLAKE3. Then follow the connector’s database recovery and verification procedure. A PostgreSQL LSN, MongoDB change-stream resume token, or MySQL GTID describes database progress separately from byte-transfer progress.' },
    ],
    relatedPages: ['pgstream-overview', 'mongo-stream', 'mysql-stream', 'cassandra-stream'],
  },
  {
    id: 'fault-harness', slug: 'fault-harness', title: 'Fault Harness', category: 'reliability',
    categoryLabel: 'Reliability', summary: 'Exercise recovery against controlled failures in disposable infrastructure.',
    readTime: '2 min read', githubRepo: 'https://github.com/resplix/fault-harness',
    sections: [
      { id: 'rehearsal', title: 'Recovery rehearsal', content: 'Place the test TCP proxy between a test client and its disposable database, interrupt the transport, and verify recovery and the destination data. The Rust and Go repositories document their respective APIs and examples.' },
    ],
    relatedPages: ['backup-recovery'],
  },
];
