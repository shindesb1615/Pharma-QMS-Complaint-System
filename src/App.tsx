import React, { useState, useEffect } from 'react';
import { Complaint } from './types/qms';
import {
  fetchAllComplaints,
  createComplaint,
  resetDatabase,
  runAiDuplicateCheck,
} from './services/qmsService';
import { Navbar } from './components/Navbar';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { ComplaintList } from './pages/ComplaintList';
import { NewComplaintForm } from './pages/NewComplaintForm';
import { ComplaintDetail } from './pages/ComplaintDetail';
import { AnalyticsDashboard } from './pages/AnalyticsDashboard';
import { QmsSettings } from './pages/QmsSettings';

export function App() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('complaints');
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);

  // Sync Dark mode class on body
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load complaints from backend Express API on mount
  const loadComplaints = async () => {
    setIsLoading(true);
    try {
      const data = await fetchAllComplaints();
      setComplaints(data);
    } catch (err) {
      console.error('Failed to load complaints from API:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  // Handle Reset Seed Data
  const handleResetSeed = async () => {
    setIsResetting(true);
    try {
      const { complaints: seedData } = await resetDatabase();
      setComplaints(seedData);
      setSelectedComplaintId(null);
      setActiveTab('complaints');
    } catch (err) {
      console.error('Reset seed failed:', err);
    } finally {
      setIsResetting(false);
    }
  };

  // Handle New Complaint Creation
  const handleCreateComplaint = async (newPartial: Partial<Complaint>) => {
    try {
      // Run AI Duplicate Check before creating
      const duplicateInfo = await runAiDuplicateCheck(newPartial);
      const created = await createComplaint({
        ...newPartial,
        duplicateCheckResult: duplicateInfo,
      });

      setComplaints((prev) => [created, ...prev]);
      setSelectedComplaintId(created.id);
      setActiveTab('complaints');
    } catch (err) {
      console.error('Create complaint failed:', err);
    }
  };

  // Handle Complaint Updates in local state
  const handleComplaintUpdated = (updated: Complaint) => {
    setComplaints((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
  };

  // Filter complaints by Navbar search query
  const searchedComplaints = complaints.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.id.toLowerCase().includes(q) ||
      c.batchNumber.toLowerCase().includes(q) ||
      c.productName.toLowerCase().includes(q) ||
      c.defectTitle.toLowerCase().includes(q) ||
      c.defectCategory.toLowerCase().includes(q)
    );
  });

  const selectedComplaint = complaints.find((c) => c.id === selectedComplaintId);

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors">
      
      {/* Global Navbar Header */}
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onResetSeed={handleResetSeed}
        isResetting={isResetting}
      />

      {/* Main Container Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">
        
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            if (tab !== 'complaints') {
              setSelectedComplaintId(null);
            }
          }}
          complaintCount={complaints.length}
        />

        {/* Main Content Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {isLoading ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                Loading Pharmaceutical Quality Management System Repository...
              </p>
            </div>
          ) : selectedComplaint ? (
            /* Single Complaint Detail View */
            <ComplaintDetail
              complaint={selectedComplaint}
              onBack={() => setSelectedComplaintId(null)}
              onSelectRelatedComplaint={(id) => setSelectedComplaintId(id)}
              onComplaintUpdated={handleComplaintUpdated}
            />
          ) : activeTab === 'new-complaint' ? (
            /* New Complaint Intake Form */
            <NewComplaintForm
              onSubmit={handleCreateComplaint}
              onCancel={() => setActiveTab('complaints')}
            />
          ) : activeTab === 'analytics' ? (
            /* Analytics Dashboard */
            <AnalyticsDashboard complaints={complaints} />
          ) : activeTab === 'settings' ? (
            /* QMS Rules & Settings */
            <QmsSettings />
          ) : (
            /* Complaint List Repository Table */
            <ComplaintList
              complaints={searchedComplaints}
              onSelectComplaint={(id) => setSelectedComplaintId(id)}
              onNewComplaintClick={() => setActiveTab('new-complaint')}
            />
          )}
        </main>

      </div>

    </div>
  );
}

export default App;
