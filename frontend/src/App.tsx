import React, { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext';
import type { AppView, ResumeData } from './types/resume';
import { createEmptyResume } from './types/resume';
import { deleteUserResume, loadUserResumes, upsertUserResume } from './lib/storage';
import { tailorResumeApi } from './lib/api';
import { LoginScreen } from './components/auth/LoginScreen';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { Footer } from './components/layout/Footer';
import { HomeHub } from './components/onboarding/HomeHub';
import { ScratchEditor } from './components/editor/ScratchEditor';
import { TailorFlow } from './components/tailor/TailorFlow';
import { ExportModal } from './components/export/ExportModal';
import { StaticPageView } from './components/pages/StaticPageView';
import { Toast, type ToastMessage } from './components/common/Toast';
import { AtsTemplateRenderer } from './components/preview/templates/AtsTemplateRenderer';

export default function App() {
  const { user, authReady, logout } = useAuth();

  const [activeView, setActiveView] = useState<AppView>('home');
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [activeResume, setActiveResume] = useState<ResumeData | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [unauthStaticPage, setUnauthStaticPage] = useState<
    Extract<AppView, 'privacy' | 'terms' | 'about' | 'tips'> | null
  >(null);

  const notify = (type: ToastMessage['type'], message: string) => {
    const id = String(Date.now());
    setToast({ id, type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4000);
  };

  // Load user's saved workspace on login
  useEffect(() => {
    if (!user) {
      setResumes([]);
      setActiveResume(null);
      setActiveView('home');
      return;
    }
    const stored = loadUserResumes(user.uid);
    setResumes(stored);
  }, [user]);

  const persistResume = (next: ResumeData) => {
    setActiveResume(next);
    if (!user) return;
    const updatedList = upsertUserResume(user.uid, next);
    setResumes(updatedList);
  };

  const handleStartScratch = () => {
    const fresh = createEmptyResume({
      title: `${user?.name.split(' ')[0] || 'My'}_Resume_${resumes.length + 1}`,
      personalInfo: {
        firstName: user?.name.split(' ')[0] || '',
        lastName: user?.name.split(' ').slice(1).join(' ') || '',
        email: user?.email || '',
        phone: '',
        location: '',
        linkedin: '',
        github: '',
        portfolio: '',
      },
    });
    persistResume(fresh);
    setActiveView('scratch');
  };

  const handleStartTailor = () => {
    setActiveResume(null);
    setActiveView('tailor');
  };

  const handleSelectResume = (resume: ResumeData) => {
    setActiveResume(resume);
    setActiveView('scratch');
  };

  const handleDeleteResume = (id: string) => {
    if (!user) return;
    const updated = deleteUserResume(user.uid, id);
    setResumes(updated);
    if (activeResume?.id === id) {
      setActiveResume(null);
      setActiveView('home');
    }
    notify('info', 'Removed saved resume version.');
  };

  const handleEnhanceObjective = async () => {
    if (!activeResume) return;
    setEnhancing(true);
    try {
      const res = await tailorResumeApi({
        resume: activeResume,
        targetRole: activeResume.targetRole || 'Software Engineer',
        targetCompany: activeResume.targetCompany || '',
        jobDescription,
        newSkills: [],
        newCertifications: [],
        focus: 'objective',
      });
      persistResume({ ...activeResume, objective: res.suggestedObjective });
      notify(
        'success',
        res.mode === 'ai'
          ? 'Objective refined with AI!'
          : 'Objective drafted using smart role template!'
      );
    } catch {
      notify('error', 'Could not reach server — start the backend to use AI enhance.');
    } finally {
      setEnhancing(false);
    }
  };

  // Wait briefly for Firebase auth state to resolve before showing LoginScreen
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gemini-bg dark:bg-gemini-darkBg text-slate-500 dark:text-gemini-darkMuted text-sm">
        Loading workspace…
      </div>
    );
  }

  // Unauthenticated view (with static pages accessible for AdSense readiness)
  if (!user) {
    if (unauthStaticPage) {
      return (
        <div className="min-h-screen bg-gemini-bg dark:bg-gemini-darkBg text-slate-900 dark:text-gemini-darkText flex flex-col">
          <StaticPageView
            pageId={unauthStaticPage}
            onBack={() => setUnauthStaticPage(null)}
          />
          <Footer onNavigate={(p) => setUnauthStaticPage(p)} />
        </div>
      );
    }
    return <LoginScreen onOpenStaticPage={(p) => setUnauthStaticPage(p)} />;
  }

  const isStaticPage =
    activeView === 'privacy' ||
    activeView === 'terms' ||
    activeView === 'about' ||
    activeView === 'tips';

  const isEditorView = activeView === 'scratch' || activeView === 'tailor';

  return (
    <>
      {/* Interactive Application Shell — hidden completely during @media print */}
      <div className="min-h-screen w-full overflow-x-hidden flex bg-gemini-bg dark:bg-gemini-darkBg text-slate-900 dark:text-gemini-darkText transition-colors print:hidden">
        <Sidebar
          user={user}
          resumes={resumes}
          activeResumeId={activeResume?.id || null}
          activeView={activeView}
          collapsed={sidebarCollapsed}
          mobileOpen={mobileSidebarOpen}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onNewResume={handleStartScratch}
          onOpenTailor={handleStartTailor}
          onSelectResume={handleSelectResume}
          onDeleteResume={handleDeleteResume}
          onNavigate={(v) => setActiveView(v)}
          onLogout={logout}
        />

        <div className="flex-1 flex flex-col min-w-0 w-full">
          <TopBar
            activeView={activeView}
            resumeTitle={activeResume?.title}
            onChangeTitle={
              activeResume
                ? (title) => persistResume({ ...activeResume, title })
                : undefined
            }
            lastSavedAt={activeResume?.updatedAt}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            onGoHome={() => setActiveView('home')}
            onOpenExport={
              activeResume ? () => setExportOpen(true) : undefined
            }
          />

          <main className="flex-1 flex flex-col min-w-0 w-full">
            {activeView === 'home' && (
              <>
                <HomeHub
                  user={user}
                  resumes={resumes}
                  onStartScratch={handleStartScratch}
                  onStartTailor={handleStartTailor}
                  onOpenResume={handleSelectResume}
                  onOpenTips={() => setActiveView('tips')}
                />
                <Footer onNavigate={(v) => setActiveView(v)} />
              </>
            )}

            {activeView === 'scratch' && activeResume && (
              <ScratchEditor
                resume={activeResume}
                jobDescription={jobDescription}
                onChange={persistResume}
                onExport={() => setExportOpen(true)}
                onEnhanceObjective={handleEnhanceObjective}
                enhancing={enhancing}
              />
            )}

            {activeView === 'tailor' && (
              <TailorFlow
                initialResume={activeResume?.source === 'uploaded' ? activeResume : null}
                jobDescription={jobDescription}
                onJobDescriptionChange={setJobDescription}
                onSaveResume={persistResume}
                onOpenFullEditor={(r) => {
                  persistResume(r);
                  setActiveView('scratch');
                }}
                onExport={(r) => {
                  persistResume(r);
                  setExportOpen(true);
                }}
                onNotify={notify}
              />
            )}

            {isStaticPage && (
              <>
                <StaticPageView
                  pageId={activeView}
                  onBack={() => setActiveView('home')}
                />
                <Footer onNavigate={(v) => setActiveView(v)} />
              </>
            )}
          </main>
        </div>

        {activeResume && (
          <ExportModal
            open={exportOpen}
            resume={activeResume}
            jobDescription={jobDescription}
            onClose={() => setExportOpen(false)}
            onUpdateResume={persistResume}
            onNotify={notify}
          />
        )}

        {!isEditorView && toast === null ? null : (
          <Toast toast={toast} onDismiss={() => setToast(null)} />
        )}
      </div>

      {/* Dedicated, unclipped top-level Print Layer (ONLY visible in @media print) */}
      {activeResume && (
        <div id="print-resume-portal" className="hidden print:block bg-white text-slate-900">
          <AtsTemplateRenderer resume={activeResume} />
        </div>
      )}
    </>
  );
}
