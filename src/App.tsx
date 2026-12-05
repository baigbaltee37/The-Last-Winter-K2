import { useCallback, useEffect, useState } from 'react';
import { AdminDashboardPage } from './components/AdminDashboardPage.tsx';
import { AuthPage } from './components/AuthPage.tsx';
import { ExplorerPage } from './components/ExplorerPage.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './components/HomePage.tsx';
import { Navbar } from './components/Navbar.tsx';
import { ReportDetailModal } from './components/ReportDetailModal.tsx';
import { ReportFormPage } from './components/ReportFormPage.tsx';
import { StudentDashboardPage } from './components/StudentDashboardPage.tsx';
import { api, setAuthToken } from './lib/api.ts';
import type {
  AuthUser,
  Department,
  OverviewPayload,
  PageView,
  ReportItem,
  ReportStatus,
} from './types.ts';

function readInitialHashPage(): PageView {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace('#', '');
  if (
    raw === 'home' ||
    raw === 'explorer' ||
    raw === 'report' ||
    raw === 'dashboard' ||
    raw === 'admin' ||
    raw === 'auth'
  ) {
    return raw;
  }
  return 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageView>(readInitialHashPage);
  const [authRedirectTarget, setAuthRedirectTarget] = useState<PageView>('dashboard');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [explorerDepartmentFilter, setExplorerDepartmentFilter] = useState<number | ''>('');
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const [refreshSignal, setRefreshSignal] = useState(0);

  const navigate = useCallback((page: PageView) => {
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      window.location.hash = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(readInitialHashPage());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const loadCoreData = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const [ov, depts] = await Promise.all([api.getOverview(), api.getDepartments()]);
      setOverview(ov);
      setDepartments(depts.departments);
    } catch (err) {
      console.error('Failed to load CAMPUS PULSE overview:', err);
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    void loadCoreData();
  }, [loadCoreData, refreshSignal]);

  const bumpRefresh = useCallback(() => {
    setRefreshSignal((s) => s + 1);
  }, []);

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setSelectedReport(null);
    navigate('home');
    bumpRefresh();
  };

  const handleRequireAuth = (targetPage: PageView) => {
    setAuthRedirectTarget(targetPage);
    navigate('auth');
  };

  const handleOpenReport = async (report: ReportItem) => {
    setSelectedReport(report);
    try {
      const fresh = await api.getReport(report.id);
      setSelectedReport(fresh.report);
    } catch {
      // Keep snapshot if detail fetch fails
    }
  };

  const handleToggleVote = async (report: ReportItem) => {
    const res = report.viewerHasVoted
      ? await api.withdrawSupport(report.id)
      : await api.supportReport(report.id);
    setSelectedReport(res.report);
    bumpRefresh();
  };

  const handleAdminUpdate = async (
    reportId: number,
    status: ReportStatus,
    responseMessage: string
  ) => {
    const res = await api.updateReportStatus(reportId, {
      status,
      responseMessage: responseMessage.trim() || undefined,
    });
    setSelectedReport(res.report);
    bumpRefresh();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB] text-[#101B35]">
      <Navbar
        currentPage={currentPage}
        onNavigate={(p) => {
          if (p === 'explorer') setExplorerDepartmentFilter('');
          navigate(p);
        }}
        user={user}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            overview={overview}
            loading={loadingOverview}
            onNavigate={navigate}
            onExploreDepartment={(deptId) => {
              setExplorerDepartmentFilter(deptId);
              navigate('explorer');
            }}
            onOpenReport={(rep) => void handleOpenReport(rep)}
          />
        )}

        {currentPage === 'explorer' && (
          <ExplorerPage
            departments={departments}
            initialDepartmentId={explorerDepartmentFilter}
            user={user}
            onNavigate={navigate}
            onOpenReport={(rep) => void handleOpenReport(rep)}
            onRequireAuth={() => handleRequireAuth('explorer')}
            refreshSignal={refreshSignal}
          />
        )}

        {currentPage === 'report' && (
          <ReportFormPage
            departments={departments}
            user={user}
            onNavigate={navigate}
            onRequireAuth={() => handleRequireAuth('report')}
            onSubmitted={() => {
              bumpRefresh();
            }}
          />
        )}

        {currentPage === 'dashboard' && (
          <StudentDashboardPage
            user={user}
            onNavigate={navigate}
            onOpenReport={(rep) => void handleOpenReport(rep)}
            onRequireAuth={() => handleRequireAuth('dashboard')}
            refreshSignal={refreshSignal}
          />
        )}

        {currentPage === 'admin' && (
          <AdminDashboardPage
            user={user}
            departments={departments}
            onAuthenticated={(u) => {
              setUser(u);
              bumpRefresh();
            }}
            onNavigate={navigate}
            onOpenReport={(rep) => void handleOpenReport(rep)}
            onDataChanged={bumpRefresh}
            refreshSignal={refreshSignal}
          />
        )}

        {currentPage === 'auth' && (
          <AuthPage
            onAuthenticated={(u) => {
              setUser(u);
              bumpRefresh();
            }}
            onNavigate={navigate}
            redirectTarget={authRedirectTarget}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <ReportDetailModal
        report={selectedReport}
        user={user}
        onClose={() => setSelectedReport(null)}
        onToggleVote={handleToggleVote}
        onAdminUpdate={user?.role === 'admin' ? handleAdminUpdate : undefined}
        onRequireAuth={() => {
          setSelectedReport(null);
          handleRequireAuth(currentPage === 'home' ? 'explorer' : currentPage);
        }}
      />
    </div>
  );
}
