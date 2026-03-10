/**
 * Settings page: user profile, organization, team management, notification preferences.
 */

import React, { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store";
import { updateProfile, fetchProfile } from "../store/authSlice";
import { authApi, User } from "../api/auth";

type Tab = "profile" | "organization" | "notifications" | "security";

const SettingsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Profile form state
  const [firstName, setFirstName] = useState(user?.first_name || "");
  const [lastName, setLastName] = useState(user?.last_name || "");
  const [jobTitle, setJobTitle] = useState(user?.job_title || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [timezone, setTimezone] = useState(user?.timezone || "UTC");
  const [emailNotifications, setEmailNotifications] = useState(user?.email_notifications ?? true);

  // Password form state
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name);
      setLastName(user.last_name);
      setJobTitle(user.job_title);
      setPhone(user.phone);
      setTimezone(user.timezone);
      setEmailNotifications(user.email_notifications);
    }
  }, [user]);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setSaveMessage(null);
    try {
      await dispatch(
        updateProfile({
          first_name: firstName,
          last_name: lastName,
          job_title: jobTitle,
          phone,
          timezone,
          email_notifications: emailNotifications,
        } as Partial<User>)
      ).unwrap();
      setSaveMessage("Profile updated successfully.");
    } catch {
      setSaveMessage("Failed to update profile.");
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveMessage(null), 3000);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      setSaveMessage("Passwords do not match.");
      return;
    }
    setIsSaving(true);
    setSaveMessage(null);
    try {
      await authApi.changePassword(oldPassword, newPassword);
      setSaveMessage("Password changed successfully.");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setSaveMessage("Failed to change password. Please check your current password.");
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveMessage(null), 3000);
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "profile", label: "Profile" },
    { key: "organization", label: "Organization" },
    { key: "notifications", label: "Notifications" },
    { key: "security", label: "Security" },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Settings</h1>

      {/* Tabs */}
      <div className="flex space-x-1 mb-8 bg-gray-100 rounded-lg p-1 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "bg-white text-gray-900 shadow"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Save Message */}
      {saveMessage && (
        <div className={`mb-6 p-3 rounded-lg text-sm ${
          saveMessage.includes("successfully")
            ? "bg-green-50 text-green-700"
            : "bg-red-50 text-red-700"
        }`}>
          {saveMessage}
        </div>
      )}

      {/* Profile Tab */}
      {activeTab === "profile" && (
        <div className="bg-white rounded-xl border p-6 space-y-6">
          <h2 className="text-lg font-semibold">Profile Information</h2>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={user?.email || ""} disabled
                className="w-full border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 text-gray-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
              <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2" placeholder="Data Analyst" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
              <select value={timezone} onChange={(e) => setTimezone(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2">
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="America/Chicago">Central Time</option>
                <option value="America/Denver">Mountain Time</option>
                <option value="America/Los_Angeles">Pacific Time</option>
                <option value="Europe/London">London</option>
                <option value="Europe/Berlin">Berlin</option>
                <option value="Asia/Tokyo">Tokyo</option>
              </select>
            </div>
          </div>
          <div className="flex items-center">
            <input type="checkbox" id="emailNotifs" checked={emailNotifications}
              onChange={(e) => setEmailNotifications(e.target.checked)} className="h-4 w-4 text-blue-600 rounded" />
            <label htmlFor="emailNotifs" className="ml-2 text-sm text-gray-700">
              Receive email notifications
            </label>
          </div>
          <div className="pt-4 border-t">
            <button onClick={handleSaveProfile} disabled={isSaving}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      )}

      {/* Organization Tab */}
      {activeTab === "organization" && (
        <div className="bg-white rounded-xl border p-6 space-y-6">
          <h2 className="text-lg font-semibold">Organization</h2>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-600">Organization Name</div>
            <div className="text-lg font-medium">{user?.organization_name || "No organization"}</div>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-600">Your Role</div>
            <div className="text-lg font-medium capitalize">{user?.role}</div>
          </div>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === "notifications" && (
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <h2 className="text-lg font-semibold">Notification Preferences</h2>
          {[
            { label: "Alert Triggered", key: "alert_triggered" },
            { label: "Alert Resolved", key: "alert_resolved" },
            { label: "Dashboard Shared", key: "dashboard_shared" },
            { label: "Report Ready", key: "report_ready" },
            { label: "Report Failed", key: "report_failed" },
            { label: "Data Source Errors", key: "datasource_error" },
          ].map((pref) => (
            <div key={pref.key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-700">{pref.label}</span>
              <input type="checkbox" defaultChecked className="h-4 w-4 text-blue-600 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Security Tab */}
      {activeTab === "security" && (
        <div className="bg-white rounded-xl border p-6 space-y-6">
          <h2 className="text-lg font-semibold">Change Password</h2>
          <div className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
              <input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
            <button onClick={handleChangePassword} disabled={isSaving || !oldPassword || !newPassword}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
              {isSaving ? "Changing..." : "Change Password"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
