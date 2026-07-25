"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
import type { CrudRepository } from "@/lib/data/repositories/types";
import type { ID, ListParams, Paginated } from "@/lib/data/types";

interface ResourceKeys {
  all: readonly unknown[];
  list: (params?: ListParams) => readonly unknown[];
  detail: (id: ID) => readonly unknown[];
}

/**
 * Builds the standard list/detail/create/update/delete hooks for a resource
 * from its repository + query keys. Components use these and never touch the
 * data layer directly, so the mock->api swap never reaches a component.
 */
export function createResourceHooks<T, CreateInput, UpdateInput, TFilter>(
  repo: CrudRepository<T, CreateInput, UpdateInput, TFilter>,
  keys: ResourceKeys,
) {
  function useList(params?: ListParams<TFilter>): UseQueryResult<Paginated<T>> {
    return useQuery({
      queryKey: keys.list(params as ListParams | undefined),
      queryFn: () => repo.list(params),
    });
  }

  function useDetail(id: ID | undefined): UseQueryResult<T | null> {
    return useQuery({
      queryKey: keys.detail(id ?? "__none__"),
      queryFn: () => repo.get(id as ID),
      enabled: Boolean(id),
    });
  }

  function useCreate() {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: (input: CreateInput) => repo.create(input),
      onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
    });
  }

  function useUpdate() {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: ({ id, input }: { id: ID; input: UpdateInput }) =>
        repo.update(id, input),
      onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
    });
  }

  function useRemove() {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: (id: ID) => repo.remove(id),
      onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
    });
  }

  return { useList, useDetail, useCreate, useUpdate, useRemove };
}
