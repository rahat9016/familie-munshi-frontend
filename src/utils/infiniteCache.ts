import { IListMeta } from "@/src/types/common/common";
import { InfiniteData } from "@tanstack/react-query";

/** Cache shape written by useInfiniteGet. */
export type InfiniteListCache<T> = InfiniteData<{ data: T[]; meta?: IListMeta }>;

export const hasItem = <T extends { id: string }>(
  cache: InfiniteListCache<T> | undefined,
  id: string
) => !!cache?.pages.some((p) => p.data?.some((item) => item.id === id));

/** Put a new item on top of a newest-first list, unless it is already there. */
export const prependItem = <T extends { id: string }>(
  cache: InfiniteListCache<T> | undefined,
  item: T
) =>
  !cache || hasItem(cache, item.id)
    ? cache
    : {
        ...cache,
        pages: cache.pages.map((p, i) => (i === 0 ? { ...p, data: [item, ...(p.data ?? [])] } : p)),
      };

/** New arrivals shift the pages, so a row can be returned by two of them. */
export const uniqueById = <T extends { id: string }>(items: T[]) => [
  ...new Map(items.map((item) => [item.id, item])).values(),
];
