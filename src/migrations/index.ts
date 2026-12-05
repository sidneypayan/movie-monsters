import * as migration_20260126_191500_add_site_stats_only from './20260126_191500_add_site_stats_only';
import * as migration_20260217_043323_add_dossiers from './20260217_043323_add_dossiers';
import * as migration_20261205_172533_baseline_sync from './20261205_172533_baseline_sync';
import * as migration_20261205_172806_drafts_versions from './20261205_172806_drafts_versions';
import * as migration_20261205_173500_enable_rls from './20261205_173500_enable_rls';
import * as migration_20261205_180000_backfill_versions from './20261205_180000_backfill_versions';

export const migrations = [
  {
    up: migration_20260126_191500_add_site_stats_only.up,
    down: migration_20260126_191500_add_site_stats_only.down,
    name: '20260126_191500_add_site_stats_only',
  },
  {
    up: migration_20260217_043323_add_dossiers.up,
    down: migration_20260217_043323_add_dossiers.down,
    name: '20260217_043323_add_dossiers',
  },
  {
    up: migration_20261205_172533_baseline_sync.up,
    down: migration_20261205_172533_baseline_sync.down,
    name: '20261205_172533_baseline_sync',
  },
  {
    up: migration_20261205_172806_drafts_versions.up,
    down: migration_20261205_172806_drafts_versions.down,
    name: '20261205_172806_drafts_versions'
  },
  {
    up: migration_20261205_173500_enable_rls.up,
    down: migration_20261205_173500_enable_rls.down,
    name: '20261205_173500_enable_rls',
  },
  {
    up: migration_20261205_180000_backfill_versions.up,
    down: migration_20261205_180000_backfill_versions.down,
    name: '20261205_180000_backfill_versions',
  },
];
