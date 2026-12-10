/*
 * Root application component with RoleRoute guards and lazy-loaded pages.
 * Course concept: React.lazy, Suspense code splitting, Context API, React Router.
 */
import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { StudentProvider } from './context/StudentContext.jsx';
import RoleRoute from './routes/RoleRoute.jsx';
import AppLayout from './components/AppLayout.jsx';
import IdleWatcher from './components/auth/IdleWatcher.jsx';
import Loader from './components/Loader.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Students from './pages/Students.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';

const Battle = lazy(() => import('./pages/Battle.jsx'));
const Wrap = lazy(() => import('./pages/Wrap.jsx'));
const Career = lazy(() => import('./pages/Career.jsx'));
const Teammates = lazy(() => import('./pages/Teammates.jsx'));
const AdminUsers = lazy(() => import('./pages/AdminUsers.jsx'));
const AccountSettings = lazy(() => import('./pages/AccountSettings.jsx'));
const StudentOverview = lazy(() => import('./pages/StudentOverview.jsx'));
const StudentSemester = lazy(() => import('./pages/StudentSemester.jsx'));
const StudentReports = lazy(() => import('./pages/StudentReports.jsx'));
const StudentCareer = lazy(() => import('./pages/StudentCareer.jsx'));
const StudentProfileEdit = lazy(() => import('./pages/StudentProfileEdit.jsx'));

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <StudentProvider>
            <BrowserRouter>
              <IdleWatcher />
              <Suspense fallback={<Loader message="Loading..." showLogo />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password" element={<ResetPassword />} />

                  <Route element={<RoleRoute roles={['admin', 'viewer']} />}>
                    <Route element={<AppLayout />}>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/students" element={<Students />} />
                      <Route path="/students/:id" element={<Profile />} />
                      <Route path="/battle" element={<Battle />} />
                      <Route path="/career" element={<Career />} />
                      <Route path="/teammates" element={<Teammates />} />
                    </Route>
                    <Route path="/wrapped/:id" element={<Wrap />} />
                    <Route path="/wrapped/:id/:sem" element={<Wrap />} />
                  </Route>

                  <Route element={<RoleRoute roles={['admin']} />}>
                    <Route element={<AppLayout />}>
                      <Route path="/admin/users" element={<AdminUsers />} />
                    </Route>
                  </Route>

                  <Route element={<RoleRoute roles={['admin', 'viewer', 'student']} />}>
                    <Route element={<AppLayout />}>
                      <Route path="/account" element={<AccountSettings />} />
                    </Route>
                  </Route>

                  <Route element={<RoleRoute roles={['student']} />}>
                    <Route element={<AppLayout />}>
                      <Route path="/me" element={<StudentOverview />} />
                      <Route path="/me/semester/:sem" element={<StudentSemester />} />
                      <Route path="/me/reports" element={<StudentReports />} />
                      <Route path="/me/career" element={<StudentCareer />} />
                      <Route path="/me/profile" element={<StudentProfileEdit />} />
                    </Route>
                    <Route path="/me/wrapped/all" element={<Wrap modeOverride="journey" />} />
                    <Route path="/me/wrapped/:sem" element={<Wrap />} />
                  </Route>

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </StudentProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
