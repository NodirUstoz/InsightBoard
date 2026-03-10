/**
 * Dashboard Builder page: view/edit a single dashboard with drag-and-drop widgets.
 */

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "react-grid-layout";
import { useAppDispatch, useAppSelector } from "../store";
import {
  fetchDashboard,
  addWidget,
  deleteWidget,
  updateLayout,
  updateDashboard,
  clearCurrentDashboard,
} from "../store/dashboardSlice";
import { fetchDataSources } from "../store/datasourceSlice";
import DashboardGrid from "../components/dashboard/DashboardGrid";
import WidgetEditor from "../components/dashboard/WidgetEditor";
import { WidgetCreatePayload, Widget, LayoutItem } from "../api/dashboards";
import { useAutoRefresh } from "../hooks/useAutoRefresh";

const DashboardBuilderPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { currentDashboard: dashboard, isLoading } = useAppSelector((state) => state.dashboards);
  const { items: dataSources } = useAppSelector((state) => state.datasources);

  const [isEditing, setIsEditing] = useState(false);
  const [showWidgetEditor, setShowWidgetEditor] = useState(false);
  const [editingWidget, setEditingWidget] = useState<Widget | null>(null);
  const [unsavedLayouts, setUnsavedLayouts] = useState<LayoutItem[] | null>(null);

  // Determine if we are in edit mode from the URL
  const isEditRoute = window.location.pathname.endsWith("/edit");

  useEffect(() => {
    if (id) {
      dispatch(fetchDashboard(id));
      dispatch(fetchDataSources());
    }
    return () => {
      dispatch(clearCurrentDashboard());
    };
  }, [dispatch, id]);

  useEffect(() => {
    setIsEditing(isEditRoute);
  }, [isEditRoute]);

  // Auto-refresh
  const { refresh, isPaused, pause, resume } = useAutoRefresh({
    intervalSeconds: dashboard?.auto_refresh_seconds || 0,
    enabled: !isEditing && (dashboard?.auto_refresh_seconds || 0) > 0,
    onRefresh: async () => {
      if (id) await dispatch(fetchDashboard(id));
    },
  });

  const handleLayoutChange = useCallback(
    (layouts: Layout[]) => {
      const mapped: LayoutItem[] = layouts.map((l) => ({
        widget_id: l.i,
        x: l.x,
        y: l.y,
        w: l.w,
        h: l.h,
      }));
      setUnsavedLayouts(mapped);
    },
    []
  );

  const handleSaveLayout = useCallback(async () => {
    if (id && unsavedLayouts) {
      await dispatch(updateLayout({ dashboardId: id, layouts: unsavedLayouts }));
      setUnsavedLayouts(null);
    }
  }, [dispatch, id, unsavedLayouts]);

  const handleAddWidget = useCallback(
    (widgetData: WidgetCreatePayload) => {
      if (id) {
        dispatch(addWidget({ dashboardId: id, data: widgetData }));
      }
    },
    [dispatch, id]
  );

  const handleDeleteWidget = useCallback(
    (widgetId: string) => {
      if (window.confirm("Delete this widget?")) {
        dispatch(deleteWidget(widgetId));
      }
    },
    [dispatch]
  );

  const handleEditWidget = useCallback((widget: Widget) => {
    setEditingWidget(widget);
    setShowWidgetEditor(true);
  }, []);

  if (isLoading || !dashboard) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-full mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate("/dashboards")}
                className="text-gray-500 hover:text-gray-700"
              >
                &lt; Back
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{dashboard.title}</h1>
                <p className="text-xs text-gray-500">
                  {dashboard.widget_count} widgets | Owner: {dashboard.owner_name}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {!isEditing && dashboard.auto_refresh_seconds > 0 && (
                <button
                  onClick={isPaused ? resume : pause}
                  className="px-3 py-1.5 text-sm border rounded-lg"
                >
                  {isPaused ? "Resume Auto-refresh" : "Pause Auto-refresh"}
                </button>
              )}
              {!isEditing && (
                <button onClick={() => refresh()}
                  className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50">
                  Refresh
                </button>
              )}
              {isEditing && (
                <>
                  <button
                    onClick={() => setShowWidgetEditor(true)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                  >
                    + Add Widget
                  </button>
                  {unsavedLayouts && (
                    <button
                      onClick={handleSaveLayout}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    >
                      Save Layout
                    </button>
                  )}
                </>
              )}
              <button
                onClick={() => {
                  if (isEditing) {
                    navigate(`/dashboards/${id}`);
                  } else {
                    navigate(`/dashboards/${id}/edit`);
                  }
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  isEditing
                    ? "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {isEditing ? "Done Editing" : "Edit"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Grid */}
      <div className="p-4">
        <DashboardGrid
          widgets={dashboard.widgets || []}
          isEditing={isEditing}
          onLayoutChange={handleLayoutChange}
          onWidgetEdit={handleEditWidget}
          onWidgetDelete={handleDeleteWidget}
        />
      </div>

      {/* Widget Editor Modal */}
      <WidgetEditor
        isOpen={showWidgetEditor}
        onClose={() => {
          setShowWidgetEditor(false);
          setEditingWidget(null);
        }}
        onSave={handleAddWidget}
        dataSources={dataSources.map((ds) => ({
          id: ds.id,
          name: ds.name,
          source_type: ds.source_type,
        }))}
        initialValues={editingWidget ? {
          title: editingWidget.title,
          widget_type: editingWidget.widget_type,
          data_source: editingWidget.data_source || undefined,
          query_config: editingWidget.query_config,
          visualization_config: editingWidget.visualization_config,
          width: editingWidget.width,
          height: editingWidget.height,
        } : undefined}
      />
    </div>
  );
};

export default DashboardBuilderPage;
