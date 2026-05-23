'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { adminService, AdminUser, AdminPost, AdminReport } from '@/services/adminService';
import Link from 'next/link';

// Tab Components
import AdminOverviewTab from './admin/AdminOverviewTab';
import AdminUsersTab from './admin/AdminUsersTab';
import AdminPostsTab from './admin/AdminPostsTab';
import AdminReportsTab from './admin/AdminReportsTab';
import AdminAddUserModal from './admin/AdminAddUserModal';

type Tab = 'OVERVIEW' | 'USERS' | 'REPORTS' | 'POSTS';

function getErrorMessage(error: unknown, fallback: string) {
  const response = (error as { response?: { data?: { message?: string | string[] } } }).response;
  const message = response?.data?.message;
  return Array.isArray(message) ? message.join(', ') : message || fallback;
}

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('OVERVIEW');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  /* ── Add User Modal State ── */
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserData, setNewUserData] = useState<{ fullName: string; email: string; password?: string; role: string }>({
    fullName: '',
    email: '',
    password: '',
    role: 'USER',
  });
  const [addUserLoading, setAddUserLoading] = useState(false);

  /* ── Auth guard ── */
  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'ADMIN')) {
      router.replace('/');
    }
  }, [user, isLoading, router]);

  /* ── Data fetching ── */
  const fetchData = useCallback(async (query: string = '') => {
    setDataLoading(true);
    try {
      const [uRes, rRes, pRes] = await Promise.all([
        adminService.getUsers(query),
        adminService.getReports(),
        adminService.getPosts(query),
      ]);
      setUsers(uRes);
      setReports(rRes);
      setPosts(pRes);
    } catch (err) {
      console.error('Admin data fetch failed', err);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (user?.role === 'ADMIN') fetchData(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, fetchData, user]);

  /* ── Actions ── */
  const toggleFreeze = async (userId: string) => {
    setActionLoading(userId);
    try {
      await adminService.toggleUserFreeze(userId);
      setUsers((p) => p.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u)));
    } catch {
      alert('İşlem başarısız.');
    } finally {
      setActionLoading(null);
    }
  };

  const dismissReport = async (reportId: string) => {
    setActionLoading(reportId);
    try {
      await adminService.dismissReport(reportId);
      setReports((p) => p.map((r) => (r.id === reportId ? { ...r, status: 'DISMISSED' } : r)));
    } catch {
      alert('İşlem başarısız.');
    } finally {
      setActionLoading(null);
    }
  };

  const removePost = async (reportId: string) => {
    if (!window.confirm('Bu ilanı kalıcı olarak silmek istediğinize emin misiniz?')) return;
    setActionLoading(reportId);
    try {
      await adminService.removePostByReport(reportId);
      setReports((p) => p.map((r) => (r.id === reportId ? { ...r, status: 'REVIEWED' } : r)));
      fetchData(searchQuery);
    } catch {
      alert('Silme başarısız.');
    } finally {
      setActionLoading(null);
    }
  };

  const deletePostDirectly = async (postId: string) => {
    if (!window.confirm('Bu ilanı kalıcı olarak silmek istediğinize emin misiniz?')) return;
    setActionLoading(postId);
    try {
      await adminService.deletePostDirectly(postId);
      setPosts((p) => p.filter((item) => item.id !== postId));
    } catch {
      alert('Silme başarısız.');
    } finally {
      setActionLoading(null);
    }
  };

  const changeUserRole = async (userId: string, newRole: string) => {
    setActionLoading(userId);
    try {
      await adminService.changeUserRole(userId, newRole);
      setUsers((p) => p.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    } catch {
      alert('Rol güncelleme başarısız.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddUserLoading(true);
    try {
      const res = await adminService.createUser(newUserData);
      setUsers([res, ...users]);
      setShowAddUserModal(false);
      setNewUserData({ fullName: '', email: '', password: '', role: 'USER' });
    } catch (err: unknown) {
      alert(getErrorMessage(err, 'Kullanıcı oluşturulamadı.'));
    } finally {
      setAddUserLoading(false);
    }
  };

  /* ── Derived data ── */
  const openReports = reports.filter((r) => r.status === 'OPEN').length;
  const activeUsers = users.filter((u) => u.isActive).length;

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' });

  /* ── Loading / guard ── */
  if (isLoading || !user || user.role !== 'ADMIN') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  /* ──────────────────────────── Render ──────────────────────────── */
  return (
    <div className="flex min-h-[calc(100vh-80px)] w-full justify-center px-4 py-8 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-amber-50/50 to-rose-50" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-orange-200/30 to-amber-100/20 blur-3xl animate-pulse" style={{ animationDuration: '6s' }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-rose-200/20 to-orange-100/20 blur-3xl animate-pulse" style={{ animationDuration: '8s' }} />
      </div>

      {/* Floating Decorations */}
      <div className="absolute top-[10%] left-[8%] text-4xl opacity-10 animate-bounce" style={{ animationDuration: '3s' }}>🛡️</div>
      <div className="absolute top-[25%] right-[12%] text-3xl opacity-10 animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }}>⚙️</div>
      <div className="absolute bottom-[15%] left-[15%] text-5xl opacity-[0.07] animate-bounce" style={{ animationDuration: '5s', animationDelay: '2s' }}>🐾</div>

      {/* Main Card */}
      <div className="relative w-full max-w-[1200px] overflow-hidden rounded-3xl bg-white/80 backdrop-blur-xl shadow-2xl shadow-orange-100/50 border border-white/60">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 via-orange-400 to-amber-400 px-8 py-7 relative overflow-hidden">
          <div className="absolute top-[-40px] right-[-40px] w-[160px] h-[160px] rounded-full bg-white/10" />
          <div className="absolute bottom-[-20px] left-[-20px] w-[120px] h-[120px] rounded-full bg-white/10" />
          <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-lg">🛡️</span>
                Yönetim Paneli
              </h1>
              <p className="text-white/80 text-sm mt-1">Hoş geldiniz, {user.fullName}</p>
            </div>
            <Link href="/" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/20 backdrop-blur-sm text-white text-sm font-semibold hover:bg-white/30 transition-all">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Ana Sayfa
            </Link>
          </div>

          {/* Tab Bar */}
          <div className="relative z-10 flex gap-2 mt-6 overflow-x-auto pb-2 scrollbar-hide">
            {([['OVERVIEW', '📊', 'Genel Bakış'], ['USERS', '👥', 'Kullanıcılar'], ['POSTS', '🐾', 'İlanlar'], ['REPORTS', '🚨', 'Şikayetler']] as [Tab, string, string][]).map(([key, icon, label]) => (
              <button
                key={key}
                onClick={() => {
                  setActiveTab(key);
                  setSearchQuery('');
                }}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                  activeTab === key ? 'bg-white text-orange-600 shadow-lg' : 'text-white/80 hover:bg-white/20'
                }`}
              >
                <span>{icon}</span> {label}
                {key === 'REPORTS' && openReports > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold">{openReports}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6 sm:p-8">
          {dataLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {activeTab === 'OVERVIEW' && (
                <AdminOverviewTab
                  users={users}
                  posts={posts}
                  reports={reports}
                  openReports={openReports}
                  activeUsers={activeUsers}
                  setActiveTab={setActiveTab}
                  formatDate={formatDate}
                />
              )}

              {activeTab === 'USERS' && (
                <AdminUsersTab
                  users={users}
                  currentUser={user}
                  actionLoading={actionLoading}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  toggleFreeze={toggleFreeze}
                  changeUserRole={changeUserRole}
                  setShowAddUserModal={setShowAddUserModal}
                  formatDate={formatDate}
                />
              )}

              {activeTab === 'POSTS' && (
                <AdminPostsTab
                  posts={posts}
                  actionLoading={actionLoading}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  deletePostDirectly={deletePostDirectly}
                  formatDate={formatDate}
                />
              )}

              {activeTab === 'REPORTS' && (
                <AdminReportsTab
                  reports={reports}
                  actionLoading={actionLoading}
                  dismissReport={dismissReport}
                  removePost={removePost}
                  formatDate={formatDate}
                />
              )}
            </>
          )}
        </div>

        {/* Modal */}
        <AdminAddUserModal
          showAddUserModal={showAddUserModal}
          setShowAddUserModal={setShowAddUserModal}
          handleAddUser={handleAddUser}
          newUserData={newUserData}
          setNewUserData={setNewUserData}
          addUserLoading={addUserLoading}
        />
      </div>
    </div>
  );
}
