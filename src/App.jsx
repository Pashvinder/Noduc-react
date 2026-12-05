/*
 * Root application component wiring Context providers and React Router routes.
 * Course concept: Context API providers, protected routes, 404 wildcard route.
 */
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { StudentProvider } from './context/StudentContext.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import AppLayout from './components/AppLayout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Students from './pages/Students.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';

function PlaceholderPage({ title }) {
  return (
    <section className="page-section">
      <h1>{title}</h1>
    </section>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <StudentProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route element={<ProtectedRoute />}>
                  <Route element={<AppLayout />}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/students" element={<Students />} />
                    <Route path="/students/:id" element={<Profile />} />
                    <Route path="/battle" element={<PlaceholderPage title="Battle Mode" />} />
                    <Route path="/wrapped/:id" element={<PlaceholderPage title="Semester Wrapped" />} />
                    <Route path="/career" element={<PlaceholderPage title="Career Predictor" />} />
                    <Route path="/teammates" element={<PlaceholderPage title="Teammate Finder" />} />
                  </Route>
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </StudentProvider>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
