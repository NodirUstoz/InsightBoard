/**
 * DataSource Redux slice: CRUD, connection testing, query execution.
 */

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  datasourcesApi,
  DataSource,
  DataSourceCreatePayload,
  QueryResult,
} from "../api/datasources";

interface DataSourceState {
  items: DataSource[];
  currentSource: DataSource | null;
  queryResult: QueryResult | null;
  isLoading: boolean;
  isTesting: boolean;
  isQuerying: boolean;
  testResult: { success: boolean; message: string } | null;
  error: string | null;
}

const initialState: DataSourceState = {
  items: [],
  currentSource: null,
  queryResult: null,
  isLoading: false,
  isTesting: false,
  isQuerying: false,
  testResult: null,
  error: null,
};

export const fetchDataSources = createAsyncThunk(
  "datasources/fetchAll",
  async (params?: Record<string, string>) => {
    const response = await datasourcesApi.list(params);
    return response.data;
  }
);

export const fetchDataSource = createAsyncThunk(
  "datasources/fetchOne",
  async (id: string) => {
    const response = await datasourcesApi.get(id);
    return response.data;
  }
);

export const createDataSource = createAsyncThunk(
  "datasources/create",
  async (data: DataSourceCreatePayload) => {
    const response = await datasourcesApi.create(data);
    return response.data;
  }
);

export const updateDataSource = createAsyncThunk(
  "datasources/update",
  async ({ id, data }: { id: string; data: Partial<DataSourceCreatePayload> }) => {
    const response = await datasourcesApi.update(id, data);
    return response.data;
  }
);

export const deleteDataSource = createAsyncThunk(
  "datasources/delete",
  async (id: string) => {
    await datasourcesApi.delete(id);
    return id;
  }
);

export const testConnection = createAsyncThunk(
  "datasources/testConnection",
  async (id: string) => {
    const response = await datasourcesApi.testConnection(id);
    return response.data;
  }
);

export const executeQuery = createAsyncThunk(
  "datasources/executeQuery",
  async ({
    id,
    query,
    params,
  }: {
    id: string;
    query: string;
    params?: Record<string, unknown>;
  }) => {
    const response = await datasourcesApi.executeQuery(id, query, params);
    return response.data;
  }
);

const datasourceSlice = createSlice({
  name: "datasources",
  initialState,
  reducers: {
    clearTestResult(state) {
      state.testResult = null;
    },
    clearQueryResult(state) {
      state.queryResult = null;
    },
    clearError(state) {
      state.error = null;
    },
    clearCurrentSource(state) {
      state.currentSource = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDataSources.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDataSources.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.results;
      })
      .addCase(fetchDataSources.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || "Failed to fetch data sources.";
      })
      .addCase(fetchDataSource.fulfilled, (state, action) => {
        state.currentSource = action.payload;
      })
      .addCase(createDataSource.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateDataSource.fulfilled, (state, action) => {
        const index = state.items.findIndex((d) => d.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
        if (state.currentSource?.id === action.payload.id) {
          state.currentSource = action.payload;
        }
      })
      .addCase(deleteDataSource.fulfilled, (state, action) => {
        state.items = state.items.filter((d) => d.id !== action.payload);
      })
      .addCase(testConnection.pending, (state) => {
        state.isTesting = true;
        state.testResult = null;
      })
      .addCase(testConnection.fulfilled, (state, action) => {
        state.isTesting = false;
        state.testResult = action.payload;
      })
      .addCase(testConnection.rejected, (state, action) => {
        state.isTesting = false;
        state.testResult = {
          success: false,
          message: action.error.message || "Connection test failed.",
        };
      })
      .addCase(executeQuery.pending, (state) => {
        state.isQuerying = true;
        state.queryResult = null;
      })
      .addCase(executeQuery.fulfilled, (state, action) => {
        state.isQuerying = false;
        state.queryResult = action.payload;
      })
      .addCase(executeQuery.rejected, (state, action) => {
        state.isQuerying = false;
        state.error = action.error.message || "Query execution failed.";
      });
  },
});

export const { clearTestResult, clearQueryResult, clearError, clearCurrentSource } =
  datasourceSlice.actions;
export default datasourceSlice.reducer;
