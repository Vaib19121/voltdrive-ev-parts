import type { AuditEntry } from '@/features/admin/users/types/user-admin.types'
import { readStore, writeStore } from './storage'

const AUDIT_KEY = 'ev-mock:audit:v1'

/** Append-only record of administrative changes (role, status, product, order updates). */
export const auditDb = {
  all: (): AuditEntry[] => readStore<AuditEntry[]>(AUDIT_KEY, []),
  record: (entry: Omit<AuditEntry, 'id' | 'at'>) => {
    const full: AuditEntry = { ...entry, id: `aud_${crypto.randomUUID().slice(0, 8)}`, at: new Date().toISOString() }
    writeStore(AUDIT_KEY, [full, ...auditDb.all()].slice(0, 500))
    return full
  },
  forTarget: (targetType: AuditEntry['targetType'], targetId: string) =>
    auditDb.all().filter((e) => e.targetType === targetType && e.targetId === targetId),
}
