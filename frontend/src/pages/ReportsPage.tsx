/**
 * Reports page: list, create, export, and schedule reports.
 */

import React, { useEffect, useState } from "react";
import { reportsApi, Report, ReportExport } from "../api/reports";
import { formatRelativeTime, formatFileSize, getStatusColor } from "../utils/formatters";

const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [exports, setExports] = useState<ReportExport[]>([]);
  const [exportingId, setExportingId] = useState<string | null>(null);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    setIsLoading(true);
    try {
      const response = await reportsApi.list();
      setReports(response.data.results);
    } catch (error) {
      console.error("Failed to load reports:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async (reportId: string, format: string) => {
    setExportingId(reportId);
    try {
      const response = await reportsApi.requestExport(reportId, format);
      // Add to exports list optimistically
      setExports((prev) => [response.data, ...prev]);
    } catch (error) {
      console.error("Export failed:", error);
    } finally {
      setExportingId(null);
    }
  };

  const handleViewExports = async (report: Report) => {
    setSelectedReport(report);
    try {
      const response = await reportsApi.listExports(report.id);
      setExports(response.data);
    } catch (error) {
      console.error("Failed to load exports:", error);
    }
  };

  const handlePublish = async (reportId: string) => {
    try {
      const response = await reportsApi.publish(reportId);
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? response.data : r))
      );
    } catch (error) {
      console.error("Failed to publish:", error);
    }
  };

  const handleArchive = async (reportId: string) => {
    try {
      const response = await reportsApi.archive(reportId);
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? response.data : r))
      );
    } catch (error) {
      console.error("Failed to archive:", error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <p className="text-sm text-gray-500 mt-1">
            Generate, schedule, and export analytical reports.
          </p>
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
          + New Report
        </button>
      </div>

      {/* Reports List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse bg-white rounded-xl border p-6">
              <div className="h-5 bg-gray-200 rounded w-48 mb-2" />
              <div className="h-3 bg-gray-200 rounded w-72" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <h3 className="text-lg font-semibold text-gray-900">{report.title}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(report.status)}`}>
                    {report.status}
                  </span>
                  {report.has_schedule && (
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                      Scheduled
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  <select
                    onChange={(e) => {
                      if (e.target.value) handleExport(report.id, e.target.value);
                      e.target.value = "";
                    }}
                    disabled={exportingId === report.id}
                    className="text-sm border border-gray-300 rounded-lg px-2 py-1"
                  >
                    <option value="">Export as...</option>
                    <option value="pdf">PDF</option>
                    <option value="excel">Excel</option>
                    <option value="csv">CSV</option>
                    <option value="html">HTML</option>
                  </select>
                  <button
                    onClick={() => handleViewExports(report)}
                    className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Exports ({report.export_count})
                  </button>
                  {report.status === "draft" && (
                    <button onClick={() => handlePublish(report.id)}
                      className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700">
                      Publish
                    </button>
                  )}
                  {report.status === "published" && (
                    <button onClick={() => handleArchive(report.id)}
                      className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
                      Archive
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm text-gray-500 mb-2">{report.description || "No description"}</p>
              <div className="flex items-center space-x-4 text-xs text-gray-400">
                <span>Format: {report.default_format.toUpperCase()}</span>
                <span>Created by {report.created_by_name}</span>
                <span>Updated {formatRelativeTime(report.updated_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Exports Panel */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-lg font-semibold">Exports: {selectedReport.title}</h2>
              <button onClick={() => setSelectedReport(null)} className="text-gray-400 hover:text-gray-600 text-xl">x</button>
            </div>
            <div className="p-6">
              {exports.length === 0 ? (
                <p className="text-center text-gray-400 py-8">No exports yet</p>
              ) : (
                <div className="space-y-3">
                  {exports.map((exp) => (
                    <div key={exp.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium">{exp.format.toUpperCase()}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(exp.status)}`}>
                            {exp.status}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {formatRelativeTime(exp.created_at)}
                          {exp.file_size_bytes > 0 && ` | ${formatFileSize(exp.file_size_bytes)}`}
                          {exp.generation_time_ms > 0 && ` | ${exp.generation_time_ms}ms`}
                        </div>
                      </div>
                      {exp.status === "completed" && exp.file && (
                        <a href={exp.file} download
                          className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                          Download
                        </a>
                      )}
                      {exp.status === "failed" && (
                        <span className="text-xs text-red-500">{exp.error_message}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
