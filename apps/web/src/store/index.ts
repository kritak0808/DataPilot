import { create } from "zustand";

interface TelemetryState {
  heapUsageBytes: number;
  totalStorageBytes: number;
  queryLatencyMs: number;
  updateTelemetry: (metrics: Partial<Omit<TelemetryState, "updateTelemetry">>) => void;
}

export const useTelemetryStore = create<TelemetryState>((set) => ({
  heapUsageBytes: 1240500000,
  totalStorageBytes: 9840200000000,
  queryLatencyMs: 18.5,
  updateTelemetry: (metrics) => set((state) => ({ ...state, ...metrics })),
}));
