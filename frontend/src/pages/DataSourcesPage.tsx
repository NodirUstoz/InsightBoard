/**
 * Data Sources page: list, create, test, and manage data source connections.
 */

import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchDataSources, createDataSource, deleteDataSource, testConnection, clearTestResult } from "../store/datasourceSlice";
import DataSourceConnector from "../components/common/DataSourceConnector";
import { DataSourceCreatePayload } from "../api/datasources";
import { formatRelativeTime, getStatusColor } from "../utils/formatters";

const DataSourcesPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { items: dataSources, isLoading, isTesting, testResult } = useAppSelector(
    (state) => state.datasources
  );

  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    dispatch(fetchDataSources());
  }, [dispatch]);

  const handleCreate = (data: DataSourceCreatePayload) => {
    dispatch(createDataSource(data))
      .unwrap()
      .then(() => setShowCreateForm(false));
  };

  const handleTestConnection = (data: DataSourceCreatePayload) => {
    // For testing we need an existing source, so this triggers test on latest
    if (dataSources.length > 0) {
      dispatch(testConnection(dataSources[0].id));
    }
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Delete data source "${name}"? Widgets using this source will lose their data.`)) {
      dispatch(deleteDataSource(id));
    }
  };

  const handleTest = (id: string) => {
    dispatch(clearTestResult());
    dispatch(testConnection(id));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Data Sources</h1>
          <p className="text-sm text-gray-500 mt-1">
            Connect to databases, APIs, and files to power your dashboards.
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
        >
          + Add Data Source
        </button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
          <DataSourceConnector
            onSubmit={handleCreate}
            onCancel={() => setShowCreateForm(false)}
            onTestConnection={handleTestConnection}
            isLoading={isLoading}
            testResult={testResult}
          />
        </div>
      )}

      {/* Data Sources List */}
      {isLoading && dataSources.length === 0 ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse bg-white rounded-xl border p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-5 bg-gray-200 rounded w-48" />
                  <div className="h-3 bg-gray-200 rounded w-72" />
                </div>
                <div className="h-6 bg-gray-200 rounded w-16" />
              </div>
            </div>
          ))}
        </div>
      ) : dataSources.length === 0 && !showCreateForm ? (
        <div className="text-center py-20 bg-white rounded-xl border">
          <div className="text-5xl mb-4 text-gray-300">[DB]</div>
          <h3 className="text-lg font-medium text-gray-500">No data sources connected</h3>
          <p className="text-sm text-gray-400 mt-1 mb-4">
            Connect your first data source to start building dashboards.
          </p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            + Add Data Source
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {dataSources.map((ds) => (
            <div key={ds.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:border-blue-200 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-1">
                    <h3 className="text-lg font-semibold text-gray-900">{ds.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(ds.status)}`}>
                      {ds.status}
                    </span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                      {ds.source_type_display}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">{ds.description || "No description"}</p>
                  <div className="flex items-center space-x-4 mt-2 text-xs text-gray-400">
                    <span>Created by {ds.created_by_name}</span>
                    {ds.last_synced_at && (
                      <span>Last synced {formatRelativeTime(ds.last_synced_at)}</span>
                    )}
                    {ds.sync_interval_minutes > 0 && (
                      <span>Auto-sync every {ds.sync_interval_minutes}m</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleTest(ds.id)}
                    disabled={isTesting}
                    className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                  >
                    {isTesting ? "Testing..." : "Test"}
                  </button>
                  <button
                    onClick={() => handleDelete(ds.id, ds.name)}
                    className="px-3 py-1.5 text-sm border border-red-300 text-red-600 rounded-lg hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DataSourcesPage;
