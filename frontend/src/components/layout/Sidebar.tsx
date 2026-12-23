import React, { useMemo } from 'react';
import {
  Plus,
  Sparkles,
  FileText,
  Trash2,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  BookOpen,
  Upload,
  FolderOpen,
} from 'lucide-react';
import type { AppView, ResumeData, UserProfile } from '../../types/resume';
import { AdSlot } from '../ads/AdSlot';

interface SidebarProps {
  user: UserProfile;
  resumes: ResumeData[];
  activeResumeId: string | null;
  activeView: AppView;
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onNewResume: () => void;
  onOpenTailor: () => void;
  onSelectResume: (resume: ResumeData) => void;
  onDeleteResume: (id: string) => void;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  resumes,
  activeResumeId,
  activeView,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onNewResume,
  onOpenTailor,
  onSelectResume,
  onDeleteResume,
  onNavigate,
  onLogout,
}) => {
  // Group saved resumes by target company or target role
  const groupedResumes = useMemo(() => {
    const groups = new Map<string, ResumeData[]>();
    const sorted = [...resumes].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    for (const r of sorted) {
      const key =
        [r.targetCompany?.trim(), r.targetRole?.trim()].filter(Boolean).join(' · ') ||
        'General / Master Resumes';
      const list = groups.get(key) || [];
      list.push(r);
      groups.set(key, list);
    }
    return Array.from(groups.entries());
  }, [resumes]);

  const sidebarContent = (isCollapsed: boolean) => (
    <div className="flex flex-col h-full bg-gemini-sidebar dark:bg-gemini-darkSidebar border-r border-slate-200/70 dark:border-gemini-darkBorder text-slate-800 dark:text-gemini-darkText transition-all duration-200">
      {/* Top Brand + Collapse */}
      <div className={`flex items-center ${isCollapsed ? 'justify-center px-2' : 'justify-between px-4'} h-16 shrink-0`}>
        {!isCollapsed && (
          <button
            onClick={() => {
              onNavigate('home');
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-8 h-8 rounded-xl gemini-gradient-bg flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="font-semibold text-sm tracking-tight block leading-none">RoleFit</span>
              <span className="text-[10px] text-slate-500 dark:text-gemini-darkMuted">Student Workspace</span>
            </div>
          </button>
        )}

        <button
          onClick={onToggleCollapse}
          className="hidden md:flex p-2 rounded-full hover:bg-gemini-hover dark:hover:bg-gemini-darkHover text-slate-600 dark:text-gemini-darkMuted transition-colors"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>

      {/* Primary Action Pills */}
      <div className={`px-3 space-y-2 shrink-0 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
        <button
          onClick={() => {
            onNewResume();
            onCloseMobile();
          }}
          className={`flex items-center justify-center gap-2 rounded-full bg-white dark:bg-gemini-darkSurface hover:bg-blue-50 dark:hover:bg-gemini-darkHover border border-slate-200/80 dark:border-gemini-darkBorder text-slate-800 dark:text-gemini-darkText font-medium text-sm shadow-sm transition-all ${
            isCollapsed ? 'w-10 h-10 p-0' : 'w-full px-4 py-2.5'
          }`}
          title="New Resume"
        >
          <Plus className="w-4 h-4 text-gemini-accent shrink-0" />
          {!isCollapsed && <span>New Resume</span>}
        </button>

        {!isCollapsed && (
          <button
            onClick={() => {
              onOpenTailor();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-slate-600 dark:text-gemini-darkMuted hover:bg-gemini-hover dark:hover:bg-gemini-darkHover transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-gemini-accent" />
            <span>Upload & Tailor Existing</span>
          </button>
        )}
      </div>

      {/* Saved / Tailored Resumes List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {!isCollapsed ? (
          <>
            <div className="flex items-center justify-between px-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-gemini-darkMuted">
                Saved Resumes ({resumes.length})
              </span>
            </div>

            {resumes.length === 0 ? (
              <div className="px-3 py-6 text-center rounded-2xl border border-dashed border-slate-300/70 dark:border-gemini-darkBorder">
                <FolderOpen className="w-5 h-5 mx-auto text-slate-400 mb-1.5" />
                <p className="text-xs text-slate-500 dark:text-gemini-darkMuted">
                  No resumes yet. Create or upload your first version.
                </p>
              </div>
            ) : (
              groupedResumes.map(([groupName, items]) => (
                <div key={groupName} className="space-y-1">
                  <div className="px-2 text-[11px] font-medium text-slate-500 dark:text-gemini-darkMuted truncate" title={groupName}>
                    {groupName}
                  </div>
                  {items.map((resume) => {
                    const isActive = resume.id === activeResumeId && (activeView === 'scratch' || activeView === 'tailor');
                    return (
                      <div
                        key={resume.id}
                        className={`group flex items-center gap-2 rounded-full px-3 py-2 text-xs cursor-pointer transition-colors ${
                          isActive
                            ? 'bg-blue-100/90 dark:bg-blue-950/60 text-gemini-accent dark:text-blue-300 font-medium'
                            : 'hover:bg-gemini-hover dark:hover:bg-gemini-darkHover text-slate-700 dark:text-gemini-darkText'
                        }`}
                        onClick={() => {
                          onSelectResume(resume);
                          onCloseMobile();
                        }}
                      >
                        <FileText className="w-3.5 h-3.5 shrink-0 opacity-80" />
                        <span className="truncate flex-1" title={resume.title}>
                          {resume.title || 'Untitled_Resume'}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteResume(resume.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 rounded-full hover:bg-red-100 dark:hover:bg-red-950/60 text-slate-400 hover:text-red-600 transition-all"
                          aria-label={`Delete ${resume.title}`}
                          title="Delete version"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))
            )}

            <div className="pt-2 border-t border-slate-200/70 dark:border-gemini-darkBorder">
              <button
                onClick={() => {
                  onNavigate('tips');
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-2 rounded-full px-3 py-2 text-xs transition-colors ${
                  activeView === 'tips'
                    ? 'bg-blue-100/80 dark:bg-blue-950/50 text-gemini-accent font-medium'
                    : 'text-slate-600 dark:text-gemini-darkMuted hover:bg-gemini-hover dark:hover:bg-gemini-darkHover'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Resume & ATS Tips</span>
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            {resumes.slice(0, 5).map((r) => (
              <button
                key={r.id}
                onClick={() => onSelectResume(r)}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                  r.id === activeResumeId
                    ? 'bg-blue-100 dark:bg-blue-950/60 text-gemini-accent'
                    : 'hover:bg-gemini-hover dark:hover:bg-gemini-darkHover text-slate-600 dark:text-gemini-darkMuted'
                }`}
                title={r.title}
              >
                <FileText className="w-4 h-4" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom AdSlot + User Profile */}
      <div className="p-3 space-y-2.5 border-t border-slate-200/70 dark:border-gemini-darkBorder shrink-0">
        {!isCollapsed && <AdSlot variant="sidebar" />}

        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between gap-2'} px-1 pt-0.5`}>
          <div className="flex items-center gap-2.5 min-w-0">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200 dark:border-gemini-darkBorder"
                title={user.email}
                referrerPolicy="no-referrer"
              />
            ) : (
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                style={{ backgroundColor: user.avatarColor }}
                title={user.email}
              >
                {user.avatarInitials}
              </div>
            )}
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="text-xs font-medium truncate">{user.name}</p>
                <p className="text-[10px] text-slate-500 dark:text-gemini-darkMuted truncate">{user.email}</p>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <button
              onClick={onLogout}
              className="p-2 rounded-full hover:bg-gemini-hover dark:hover:bg-gemini-darkHover text-slate-500 dark:text-gemini-darkMuted hover:text-red-500 transition-colors shrink-0"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`hidden md:block shrink-0 print:hidden ${collapsed ? 'w-[72px]' : 'w-[272px]'} transition-all duration-200`}>
        <div className="sticky top-0 h-screen">{sidebarContent(collapsed)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden print:hidden">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onCloseMobile} />
          <aside className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] shadow-2xl">
            {sidebarContent(false)}
          </aside>
        </div>
      )}
    </>
  );
};
