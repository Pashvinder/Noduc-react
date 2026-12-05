/*
 * Root application component configuring React Router routes.
 * Course concept: React Router (BrowserRouter, Routes, Route, nested layout).
 */
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppLayout from './components/AppLayout.jsx';

function PlaceholderPage({ title }) {
  return (
    <section className="page-section">
      <h1>{title}</h1>
    </section>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<PlaceholderPage title="Dashboard" />} />
          <Route path="/students" element={<PlaceholderPage title="Students" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
