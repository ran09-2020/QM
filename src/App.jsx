import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import { Loader2 } from 'lucide-react';
import { SchoolProvider, useSchool } from './contexts/SchoolContext';
import { useTracker } from './hooks/useTracker';
import ProgressLoader from './components/ProgressLoader';

const VisionCourseHub = lazy(() => import('./components/vision/VisionCourseHub'));
const VisionAnatomy = lazy(() => import('./components/vision/VisionAnatomy'));
const VisionLab = lazy(() => import('./components/vision/VisionLab'));
const VisionRoadmap = lazy(() => import('./components/vision/VisionRoadmap'));
const Auth = lazy(() => import('./components/Auth'));
const TopNav = lazy(() => import('./components/TopNav'));
const PersonalSidebar = lazy(() => import('./components/PersonalSidebar'));
const ChatInterface = lazy(() => import('./components/ChatInterface'));
const DashboardModal = lazy(() => import('./components/DashboardModal'));
const SettingsModal = lazy(() => import('./components/SettingsModal'));
const CalendarModal = lazy(() => import('./components/CalendarModal'));
const WelcomeModal = lazy(() => import('./components/WelcomeModal'));
const AdminStats = lazy(() => import('./pages/AdminStats'));
const AdminUsers = lazy(() => import('./pages/AdminUsers'));

const FullScreenLoader = () => (
  <div className="loading-screen" style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
    <ProgressLoader label="טוען את המערכת..." size={84} />
  </div>
);


const TrackerComponent = () => {
  useTracker();
  return null;
};


class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error('ErrorBoundary caught:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', color: 'red', direction: 'ltr', background: 'white', zIndex: 9999, position: 'relative' }}>
          <h2>Something went wrong.</h2>
          <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontSize: '1.2rem', fontWeight: 'bold' }}>{this.state.error && this.state.error.toString()}</div>
          <pre>{this.state.errorInfo && this.state.errorInfo.componentStack}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent({ session }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(280);
  const isResizing = useRef(false);
  const startX = useRef(0);
  const startWidth = useRef(0);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing.current) return;
      const deltaX = e.clientX - startX.current;
      const newWidth = startWidth.current - deltaX;
      if (newWidth > 150 && newWidth < 800) {
        setSidebarWidth(newWidth);
      }
    };
    const handleMouseUp = () => {
      if (isResizing.current) {
        isResizing.current = false;
        document.body.style.cursor = 'default';
        document.body.classList.remove('resizing');
      }
    };
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const handleMouseDown = (e) => {
    isResizing.current = true;
    startX.current = e.clientX;
    startWidth.current = sidebarWidth;
    document.body.style.cursor = 'col-resize';
    document.body.classList.add('resizing');
    e.preventDefault();
  };

  const [isDashboardModalOpen, setIsDashboardModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const { role, activeSchool, loading: schoolLoading } = useSchool();

  if (schoolLoading) {
    return <FullScreenLoader />;
  }

  const appStyle = role === 'mentor' 
    ? { 
        backgroundColor: activeSchool?.theme_color ? `${activeSchool.theme_color}0A` : '#f8fafc',
        borderTop: `4px solid ${activeSchool?.theme_color || '#4F46E5'}`,
        '--right-sidebar-width': `${sidebarWidth}px`
      } 
    : { backgroundColor: '#fafafa', '--right-sidebar-width': `${sidebarWidth}px` };

  return (
      <div className="app-container app-layout-new" style={appStyle}>
        <PersonalSidebar 
          isOpen={isSidebarOpen} 
          setIsOpen={setIsSidebarOpen} 
          session={session} 
          onOpenDashboard={() => setIsDashboardModalOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenCalendar={() => setIsCalendarOpen(true)}
        />
        <div 
          className="sidebar-resizer" 
          onMouseDown={handleMouseDown}
          title="גרור לשינוי גודל"
        >
          <div className="resizer-handle"></div>
        </div>
        
        <main className="main-content-area">
          <TopNav session={session} setIsSidebarOpen={setIsSidebarOpen} />
          <div className="page-wrapper">
            <Routes>
              <Route path="/" element={<ErrorBoundary><ChatInterface session={session} isSimulationMode={false} /></ErrorBoundary>} />
              <Route path="/vision-demo" element={<ErrorBoundary><VisionCourseHub /></ErrorBoundary>} />
              <Route path="/vision-demo/stations" element={<Navigate to="/vision-demo" replace />} />
              <Route path="/vision-demo/anatomy" element={<ErrorBoundary><VisionAnatomy /></ErrorBoundary>} />
              <Route path="/vision-demo/lab" element={<ErrorBoundary><VisionLab /></ErrorBoundary>} />
              <Route path="/vision-demo/roadmap" element={<ErrorBoundary><VisionRoadmap /></ErrorBoundary>} />
              <Route path="/simulation" element={<ErrorBoundary><ChatInterface session={session} isSimulationMode={true} /></ErrorBoundary>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>

        <Suspense fallback={null}>
          {isDashboardModalOpen && (
            <DashboardModal 
              isOpen={isDashboardModalOpen} 
              onClose={() => setIsDashboardModalOpen(false)} 
              session={session} 
            />
          )}

          {isSettingsOpen && (
            <SettingsModal 
              isOpen={isSettingsOpen} 
              onClose={() => setIsSettingsOpen(false)} 
              session={session} 
            />
          )}
          
          {isCalendarOpen && (
            <CalendarModal 
              isOpen={isCalendarOpen} 
              onClose={() => setIsCalendarOpen(false)} 
              session={session} 
            />
          )}

          <WelcomeModal />
        </Suspense>
      </div>
  );
}

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDashboardModalOpen, setIsDashboardModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  useEffect(() => {
    // Preload primary UI chunks in parallel with session check to eliminate network waterfall
    import('./components/ChatInterface');
    import('./components/TopNav');
    import('./components/PersonalSidebar');
    import('./components/WelcomeModal');

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <FullScreenLoader />;
  }

  if (!session) {
    return (
      <Suspense fallback={<FullScreenLoader />}>
        <Auth />
      </Suspense>
    );
  }

  return (
    <Router>
      <TrackerComponent />
      <Suspense fallback={<FullScreenLoader />}>
        <Routes>
          <Route path="/admin-stats" element={<ErrorBoundary><AdminStats /></ErrorBoundary>} />
          <Route path="/admin-users" element={<ErrorBoundary><AdminUsers /></ErrorBoundary>} />
          <Route path="/*" element={
            !session ? <Auth /> : (
              <SchoolProvider session={session}>
                <AppContent session={session} />
              </SchoolProvider>
            )
          } />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
