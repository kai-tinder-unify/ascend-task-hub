import React from 'react';
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import TaskForm from './pages/TaskForm';
import TaskList from './pages/TaskList';
import SupportersDashboard from './pages/SupportersDashboard';
import SupportedDashboard from './pages/SupportedDashboard';

const navClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

export default function App() {
  return (
    <div className="app">
      <header className="header">
        <h1>Ascend Task Hub</h1>
        <p className="tagline">Tracking peer support across the onboarding program</p>
      </header>

      <nav className="nav">
        <NavLink to="/tasks" className={navClass}>Task List</NavLink>
        <NavLink to="/new" className={navClass}>New Task</NavLink>
        <NavLink to="/supporters" className={navClass}>Supporters</NavLink>
        <NavLink to="/supported" className={navClass}>Supported People</NavLink>
      </nav>

      <main className="main">
        <Routes>
          <Route path="/" element={<Navigate to="/tasks" replace />} />
          <Route path="/tasks" element={<TaskList />} />
          <Route path="/new" element={<TaskForm />} />
          <Route path="/supporters" element={<SupportersDashboard />} />
          <Route path="/supported" element={<SupportedDashboard />} />
        </Routes>
      </main>
    </div>
  );
}
