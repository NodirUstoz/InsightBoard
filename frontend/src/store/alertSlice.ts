/**
 * Alert Redux slice: rules, history, actions.
 */

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  alertsApi,
  AlertRule,
  AlertHistoryEntry,
  AlertRuleCreatePayload,
} from "../api/alerts";

interface AlertState {
  rules: AlertRule[];
  currentRule: AlertRule | null;
  history: AlertHistoryEntry[];
  isLoading: boolean;
  error: string | null;
}

const initialState: AlertState = {
  rules: [],
  currentRule: null,
  history: [],
  isLoading: false,
  error: null,
};

export const fetchAlertRules = createAsyncThunk(
  "alerts/fetchRules",
  async (params?: Record<string, string>) => {
    const response = await alertsApi.listRules(params);
    return response.data;
  }
);

export const fetchAlertRule = createAsyncThunk(
  "alerts/fetchRule",
  async (id: string) => {
    const response = await alertsApi.getRule(id);
    return response.data;
  }
);

export const createAlertRule = createAsyncThunk(
  "alerts/createRule",
  async (data: AlertRuleCreatePayload) => {
    const response = await alertsApi.createRule(data);
    return response.data;
  }
);

export const deleteAlertRule = createAsyncThunk(
  "alerts/deleteRule",
  async (id: string) => {
    await alertsApi.deleteRule(id);
    return id;
  }
);

export const pauseAlertRule = createAsyncThunk(
  "alerts/pauseRule",
  async (id: string) => {
    const response = await alertsApi.pauseRule(id);
    return response.data;
  }
);

export const resumeAlertRule = createAsyncThunk(
  "alerts/resumeRule",
  async (id: string) => {
    const response = await alertsApi.resumeRule(id);
    return response.data;
  }
);

export const fetchAlertHistory = createAsyncThunk(
  "alerts/fetchHistory",
  async (params?: Record<string, string>) => {
    const response = await alertsApi.listHistory(params);
    return response.data;
  }
);

export const acknowledgeAlert = createAsyncThunk(
  "alerts/acknowledge",
  async (historyId: string) => {
    const response = await alertsApi.acknowledgeAlert(historyId);
    return response.data;
  }
);

const alertSlice = createSlice({
  name: "alerts",
  initialState,
  reducers: {
    clearCurrentRule(state) {
      state.currentRule = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAlertRules.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAlertRules.fulfilled, (state, action) => {
        state.isLoading = false;
        state.rules = action.payload.results;
      })
      .addCase(fetchAlertRules.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || "Failed to fetch alert rules.";
      })
      .addCase(fetchAlertRule.fulfilled, (state, action) => {
        state.currentRule = action.payload;
      })
      .addCase(createAlertRule.fulfilled, (state, action) => {
        state.rules.unshift(action.payload);
      })
      .addCase(deleteAlertRule.fulfilled, (state, action) => {
        state.rules = state.rules.filter((r) => r.id !== action.payload);
      })
      .addCase(pauseAlertRule.fulfilled, (state, action) => {
        const index = state.rules.findIndex((r) => r.id === action.payload.id);
        if (index !== -1) state.rules[index] = action.payload;
        if (state.currentRule?.id === action.payload.id) {
          state.currentRule = action.payload;
        }
      })
      .addCase(resumeAlertRule.fulfilled, (state, action) => {
        const index = state.rules.findIndex((r) => r.id === action.payload.id);
        if (index !== -1) state.rules[index] = action.payload;
        if (state.currentRule?.id === action.payload.id) {
          state.currentRule = action.payload;
        }
      })
      .addCase(fetchAlertHistory.fulfilled, (state, action) => {
        state.history = action.payload.results;
      })
      .addCase(acknowledgeAlert.fulfilled, (state, action) => {
        const index = state.history.findIndex(
          (h) => h.id === action.payload.id
        );
        if (index !== -1) state.history[index] = action.payload;
      });
  },
});

export const { clearCurrentRule, clearError } = alertSlice.actions;
export default alertSlice.reducer;
