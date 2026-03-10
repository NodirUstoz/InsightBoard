/**
 * Alerts page: manage alert rules, view history, and acknowledge alerts.
 */

import React, { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store";
import {
  fetchAlertRules,
  fetchAlertHistory,
  pauseAlertRule,
  resumeAlertRule,
  deleteAlertRule,
  acknowledgeAlert,
} from "../store/alertSlice";
import { formatRelativeTime, getSeverityColor, getStatusColor } from "../utils/formatters";

const AlertsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { rules, history, isLoading } = useAppSelector((state) => state.alerts);

  useEffect(() => {
    dispatch(fetchAlertRules());
    dispatch(fetchAlertHistory());
  }, [dispatch]);

  const handlePause = (id: string) => dispatch(pauseAlertRule(id));
  const handleResume = (id: string) => dispatch(resumeAlertRule(id));
  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Delete alert rule "${name}"?`)) {
      dispatch(deleteAlertRule(id));
    }
  };
  const handleAcknowledge = (historyId: string) => dispatch(acknowledgeAlert(historyId));

  const triggeredCount = rules.filter((r) => r.status === "triggered").length;
  const activeCount = rules.filter((r) => r.status === "active").length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Alerts</h1>
          <p className="text-sm text-gray-500 mt-1">
            {activeCount} active, {triggeredCount} triggered
          </p>
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
          + New Alert Rule
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Rules", value: rules.length, color: "bg-gray-50" },
          { label: "Active", value: activeCount, color: "bg-green-50" },
          { label: "Triggered", value: triggeredCount, color: "bg-red-50" },
          { label: "Paused", value: rules.filter((r) => r.status === "paused").length, color: "bg-yellow-50" },
        ].map((stat) => (
          <div key={stat.label} className={`${stat.color} rounded-lg p-4 border`}>
            <div className="text-sm text-gray-600">{stat.label}</div>
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Alert Rules */}
      <div className="mb-10">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Alert Rules</h2>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse bg-white rounded-lg border p-4">
                <div className="h-5 bg-gray-200 rounded w-48 mb-2" />
                <div className="h-3 bg-gray-200 rounded w-72" />
              </div>
            ))}
          </div>
        ) : rules.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border">
            <p className="text-gray-400">No alert rules configured yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {rules.map((rule) => (
              <div key={rule.id} className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-1">
                      <h3 className="font-semibold text-gray-900">{rule.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getSeverityColor(rule.severity)}`}>
                        {rule.severity_display}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(rule.status)}`}>
                        {rule.status_display}
                      </span>
                      {rule.is_muted && (
                        <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">Muted</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">{rule.description || `Monitoring ${rule.metric_field} on ${rule.data_source_name}`}</p>
                    <div className="flex items-center space-x-4 mt-2 text-xs text-gray-400">
                      <span>Checks every {rule.evaluation_interval_minutes}m</span>
                      {rule.last_value !== null && <span>Last value: {rule.last_value}</span>}
                      {rule.last_evaluated_at && <span>Last checked {formatRelativeTime(rule.last_evaluated_at)}</span>}
                      {rule.last_triggered_at && <span>Last triggered {formatRelativeTime(rule.last_triggered_at)}</span>}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {rule.status === "active" || rule.status === "triggered" ? (
                      <button onClick={() => handlePause(rule.id)}
                        className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50">
                        Pause
                      </button>
                    ) : (
                      <button onClick={() => handleResume(rule.id)}
                        className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50">
                        Resume
                      </button>
                    )}
                    <button onClick={() => handleDelete(rule.id, rule.name)}
                      className="px-3 py-1.5 text-sm border border-red-300 text-red-600 rounded-lg hover:bg-red-50">
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Alert History */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent History</h2>
        {history.length === 0 ? (
          <div className="text-center py-8 bg-white rounded-lg border">
            <p className="text-gray-400">No alert events yet.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Alert</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Event</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Value</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Time</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {history.slice(0, 20).map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{entry.alert_name}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(entry.event_type)}`}>
                        {entry.event_type_display}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {entry.metric_value !== null ? entry.metric_value : "-"}
                    </td>
                    <td className="px-4 py-3 text-gray-400">{formatRelativeTime(entry.created_at)}</td>
                    <td className="px-4 py-3">
                      {entry.event_type === "triggered" && !entry.acknowledged_at && (
                        <button onClick={() => handleAcknowledge(entry.id)}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                          Acknowledge
                        </button>
                      )}
                      {entry.acknowledged_at && (
                        <span className="text-xs text-gray-400">
                          Acked by {entry.acknowledged_by_name}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertsPage;
