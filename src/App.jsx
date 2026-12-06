/*
 * Root application component with lazy-loaded heavy pages and Suspense fallback.
 * Course concept: React.lazy, Suspense code splitting, Context API, React Router.
 */
import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { StudentProvider } from './context/StudentContext.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import AppLayout from './components/AppLayout.jsx';
import Loader from './components/Loader.jsx';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Students from './pages/Students.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';

const Battle = lazy(() => import('./pages/Battle.jsx'));
const Wrapped = lazy(() => import('./pages/Wrapped.jsx'));
const Career = lazy(() => import('./pages/Career.jsx'));
const Teammates = lazy(() => import('./pages/Teammates.jsx'));

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <StudentProvider>
            <BrowserRouter>
              <Suspense fallback={<Loader message="Loading..." showLogo />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route element={<ProtectedRoute />}>
                    <Route element={<AppLayout />}>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/students" element={<Students />} />
                      <Route path="/students/:id" element={<Profile />} />
                      <Route path="/battle" element={<Battle />} />
                      <Route path="/wrapped/:id" element={<Wrapped />} />
                      <Route path="/career" element={<Career />} />
                      <Route path="/teammates" element={<Teammates />} />
                    </Route>
                  </Route>
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </StudentProvider>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
