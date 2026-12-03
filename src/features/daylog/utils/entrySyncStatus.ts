import type { Entry } from '../types'
import { hasContent } from './entry'
import { sameEntry } from './sync'

export function entrySyncStatus(
  entry: Entry,
  remote: Entry | undefined,
  cloud: boolean,
  ready: boolean,
): string {
  if (!cloud) return 'Only on this device'
  if (!ready) return 'Cloud status not verified'
  if (!remote || !hasContent(remote))
    return 'Only on this device · not saved to Supabase'
  if (!sameEntry(entry, remote)) return 'Unsaved changes on this device'
  return 'Saved in Supabase'
}
