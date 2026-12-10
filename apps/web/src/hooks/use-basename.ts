"use client";

import { useQuery } from "@tanstack/react-query";

export function useBasename(address?: string) {
  const { data } = useQuery({
    queryKey: ["basename", address],
    enabled: Boolean(address),
    staleTime: 60 * 60_000,
    queryFn: async () =>
      ((await (await fetch(`/api/name?address=${address}`)).json()) as { name: string | null }).name,
  });
  return data ?? null;
}
