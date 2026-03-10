/**
 * Dashboard list page: displays all dashboards with search, filter, and create actions.
 */

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchDashboards, createDashboard, deleteDashboard, cloneDashboard } from "../store/dashboardSlice";
import { formatRelativeTime } from "../utils/formatters";
import { useDebounce } from "../hooks/useDebounce";

const DashboardPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { items: dashboards, isLoading } = useAppSelector((state) => state.dashboards);

  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const debouncedSearch = useDebounce(searchQuery, 300);

  useEffect(() => {
    dispatch(fetchDashboards(debouncedSearch ? { search: debouncedSearch } : undefined));
  }, [dispatch, debouncedSearch]);

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    dispatch(createDashboard({ title: newTitle, description: newDescription }))
      .unwrap()
      .then((dashboard) => {
        setShowCreateModal(false);
        setNewTitle("");
        setNewDescription("");
        navigate(`/dashboards/${dashboard.id}/edit`);
      });
  };

  const handleDelete = (id: string, title: string) => {
    if (window.confirm(`Delete dashboard "${title}"? This cannot be undone.`)) {
      dispatch(deleteDashboard(id));
    }
  };

  const handleClone = (id: string) => {
    dispatch(cloneDashboard({ id }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboards</h1>
          <p className="text-sm text-gray-500 mt-1">
            {dashboards.length} dashboard{dashboards.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
        >
          + New Dashboard
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search dashboards..."
          className="w-full max-w-md border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Dashboard Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse bg-white rounded-xl border p-6">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
              <div className="h-3 bg-gray-200 rounded w-full mb-2" />
              <div className="h-3 bg-gray-200 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : dashboards.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4 text-gray-300">[=]</div>
          <h3 className="text-lg font-medium text-gray-500">No dashboards yet</h3>
          <p className="text-sm text-gray-400 mt-1">Create your first dashboard to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dashboards.map((dashboard) => (
            <div
              key={dashboard.id}
              className="bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
              onClick={() => navigate(`/dashboards/${dashboard.id}`)}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                    {dashboard.title}
                  </h3>
                  {dashboard.is_public && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                      Public
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                  {dashboard.description || "No description"}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>{dashboard.widget_count} widget{dashboard.widget_count !== 1 ? "s" : ""}</span>
                  <span>Updated {formatRelativeTime(dashboard.updated_at)}</span>
                </div>
                {dashboard.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {dashboard.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex border-t border-gray-100 divide-x divide-gray-100">
                <button
                  onClick={(e) => { e.stopPropagation(); navigate(`/dashboards/${dashboard.id}/edit`); }}
                  className="flex-1 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
                >
                  Edit
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleClone(dashboard.id); }}
                  className="flex-1 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
                >
                  Clone
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(dashboard.id, dashboard.title); }}
                  className="flex-1 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-xl font-semibold mb-4">Create New Dashboard</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  placeholder="Sales Overview"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  placeholder="Key sales metrics and trends"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleCreate} disabled={!newTitle.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
