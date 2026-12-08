/** Tracks unsaved editor changes so navigation can warn before discarding them. */
const dirtyEditors = new Set<string>();

export function setDirty(id: string, dirty: boolean) {
  if (dirty) dirtyEditors.add(id);
  else dirtyEditors.delete(id);
}

export function hasUnsavedChanges() {
  return dirtyEditors.size > 0;
}

export function confirmDiscard() {
  return !hasUnsavedChanges() || window.confirm("You have unsaved changes. Leave without saving?");
}
