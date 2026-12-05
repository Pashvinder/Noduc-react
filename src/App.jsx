/*
 * Root application component for Nodus Student Profile Management System.
 * Course concept: Functional components, JSX, composition.
 */
import AppLayout from './components/AppLayout.jsx';

function App() {
  return (
    <AppLayout>
      <section className="page-section">
        <h1>Nodus — Student Profile Management System</h1>
        <p>Application shell ready.</p>
      </section>
    </AppLayout>
  );
}

export default App;
