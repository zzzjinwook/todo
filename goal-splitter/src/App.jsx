import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import GoalPage from './pages/GoalPage';
import SettingsPage from './pages/SettingsPage';

function App() {
  return (
    <Router>
      <div className="fixed top-4 right-4 z-10">
        <Link to="/settings" className="p-2 bg-primary text-primary-content rounded-full shadow-cute hover:opacity-90 transition-opacity">
          <span className="material-symbols-outlined">settings</span>
        </Link>
      </div>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/goal/:goalId" element={<GoalPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </Router>
  );
}

export default App;
