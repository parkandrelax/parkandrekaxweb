import { apiDataLayer } from "./api";
import { mockDataLayer } from "./mock";
import type { DataLayer } from "./repositories";

export type DataSource = "mock" | "api";

/**
 * Single resolution point for the data layer. Every consumer imports `data`
 * (or `getDataLayer()`) — never a concrete mock/api module — so switching
 * backends is exactly this file plus the env flag.
 */
export function resolveDataSource(): DataSource {
  return process.env.NEXT_PUBLIC_DATA_SOURCE === "api" ? "api" : "mock";
}

export function getDataLayer(): DataLayer {
  return resolveDataSource() === "api" ? apiDataLayer : mockDataLayer;
}

/** Convenience singleton for the resolved layer. */
export const data: DataLayer = getDataLayer();

export type { DataLayer } from "./repositories";
