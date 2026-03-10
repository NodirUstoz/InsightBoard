/**
 * Dashboard Redux slice: CRUD, widget management, layout updates.
 */

import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import {
  dashboardsApi,
  Dashboard,
  DashboardCreatePayload,
  WidgetCreatePayload,
  LayoutItem,
} from "../api/dashboards";

interface DashboardState {
  items: Dashboard[];
  currentDashboard: Dashboard | null;
  isLoading: boolean;
  isWidgetLoading: boolean;
  error: string | null;
  totalCount: number;
}

const initialState: DashboardState = {
  items: [],
  currentDashboard: null,
  isLoading: false,
  isWidgetLoading: false,
  error: null,
  totalCount: 0,
};

export const fetchDashboards = createAsyncThunk(
  "dashboards/fetchAll",
  async (params?: Record<string, string>) => {
    const response = await dashboardsApi.list(params);
    return response.data;
  }
);

export const fetchDashboard = createAsyncThunk(
  "dashboards/fetchOne",
  async (id: string) => {
    const response = await dashboardsApi.get(id);
    return response.data;
  }
);

export const createDashboard = createAsyncThunk(
  "dashboards/create",
  async (data: DashboardCreatePayload) => {
    const response = await dashboardsApi.create(data);
    return response.data;
  }
);

export const updateDashboard = createAsyncThunk(
  "dashboards/update",
  async ({ id, data }: { id: string; data: Partial<DashboardCreatePayload> }) => {
    const response = await dashboardsApi.update(id, data);
    return response.data;
  }
);

export const deleteDashboard = createAsyncThunk(
  "dashboards/delete",
  async (id: string) => {
    await dashboardsApi.delete(id);
    return id;
  }
);

export const cloneDashboard = createAsyncThunk(
  "dashboards/clone",
  async ({ id, title }: { id: string; title?: string }) => {
    const response = await dashboardsApi.clone(id, title);
    return response.data;
  }
);

export const addWidget = createAsyncThunk(
  "dashboards/addWidget",
  async ({
    dashboardId,
    data,
  }: {
    dashboardId: string;
    data: WidgetCreatePayload;
  }) => {
    const response = await dashboardsApi.addWidget(dashboardId, data);
    return response.data;
  }
);

export const deleteWidget = createAsyncThunk(
  "dashboards/deleteWidget",
  async (widgetId: string) => {
    await dashboardsApi.deleteWidget(widgetId);
    return widgetId;
  }
);

export const updateLayout = createAsyncThunk(
  "dashboards/updateLayout",
  async ({
    dashboardId,
    layouts,
  }: {
    dashboardId: string;
    layouts: LayoutItem[];
  }) => {
    await dashboardsApi.updateLayout(dashboardId, layouts);
    return layouts;
  }
);

const dashboardSlice = createSlice({
  name: "dashboards",
  initialState,
  reducers: {
    clearCurrentDashboard(state) {
      state.currentDashboard = null;
    },
    clearError(state) {
      state.error = null;
    },
    updateWidgetPosition(
      state,
      action: PayloadAction<{
        widgetId: string;
        x: number;
        y: number;
        w: number;
        h: number;
      }>
    ) {
      if (state.currentDashboard) {
        const widget = state.currentDashboard.widgets.find(
          (w) => w.id === action.payload.widgetId
        );
        if (widget) {
          widget.position_x = action.payload.x;
          widget.position_y = action.payload.y;
          widget.width = action.payload.w;
          widget.height = action.payload.h;
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboards.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDashboards.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.results;
        state.totalCount = action.payload.results.length;
      })
      .addCase(fetchDashboards.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || "Failed to fetch dashboards.";
      })
      .addCase(fetchDashboard.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentDashboard = action.payload;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || "Failed to fetch dashboard.";
      })
      .addCase(createDashboard.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateDashboard.fulfilled, (state, action) => {
        const index = state.items.findIndex((d) => d.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
        if (state.currentDashboard?.id === action.payload.id) {
          state.currentDashboard = action.payload;
        }
      })
      .addCase(deleteDashboard.fulfilled, (state, action) => {
        state.items = state.items.filter((d) => d.id !== action.payload);
        if (state.currentDashboard?.id === action.payload) {
          state.currentDashboard = null;
        }
      })
      .addCase(cloneDashboard.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(addWidget.fulfilled, (state, action) => {
        if (state.currentDashboard) {
          state.currentDashboard.widgets.push(action.payload);
        }
      })
      .addCase(deleteWidget.fulfilled, (state, action) => {
        if (state.currentDashboard) {
          state.currentDashboard.widgets =
            state.currentDashboard.widgets.filter(
              (w) => w.id !== action.payload
            );
        }
      });
  },
});

export const { clearCurrentDashboard, clearError, updateWidgetPosition } =
  dashboardSlice.actions;
export default dashboardSlice.reducer;
