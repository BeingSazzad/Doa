import type { DatabaseSnapshot } from './AmalDatabase';

export async function initNativeSqliteSnapshot(): Promise<DatabaseSnapshot> {
  throw new Error('initNativeSqliteSnapshot should not be called on web');
}

export async function syncNativeUserTables(_snap: DatabaseSnapshot): Promise<void> {
  // Web uses localStorage in AmalDatabase
}
