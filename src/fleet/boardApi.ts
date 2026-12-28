import axios from "axios";

import { limitFor, READ_TIMEOUT_MS } from "@/lib/api/requestTimeout";

import { apiBaseFor, type FleetBoard } from "./config";

/**
 * One board's API, for the page that asks several boards at once. No token and
 * no sign-out on a 401, as in `BoardScope`: the gateway vouches for the
 * operator, and one board's refusal is that board's alone. Every request has
 * its limit, so a board that hangs ends as "no answer".
 */
export function boardApi(board: FleetBoard) {
  const api = axios.create({
    baseURL: apiBaseFor(board),
    timeout: READ_TIMEOUT_MS,
  });
  api.interceptors.request.use((config) => {
    config.timeout = limitFor(config.method, config.timeout);
    return config;
  });
  return api;
}
