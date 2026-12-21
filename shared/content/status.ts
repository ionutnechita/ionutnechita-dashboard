// 'sample' marks an entry that is not ready: it is kept in the code but not shown.
export type ContentStatus = "sample" | "published";

export function published<T extends { status: ContentStatus }>(items: readonly T[]): T[] {
  return items.filter((item) => item.status === "published");
}
