export function parseCompletedLibraryStorage(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string' && id.trim().length > 0);
  } catch {
    return [];
  }
}

export function markLibraryModuleCompleted(
  completedIds: string[],
  moduleId: string
): string[] {
  if (!moduleId || completedIds.includes(moduleId)) return completedIds;
  return [...completedIds, moduleId];
}

export function getNextRecommendedModuleId(
  moduleIds: readonly string[],
  completedIds: readonly string[]
): string {
  const unread = moduleIds.find((id) => !completedIds.includes(id));
  return unread || moduleIds[0] || '';
}
