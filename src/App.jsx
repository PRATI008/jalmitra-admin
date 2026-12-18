import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Pages/Login';
import Dashboard from './Pages/Dashboard';
import Users from './Pages/Users';
import Supplier from './Pages/Supplier';
import SupplierDetails from './Pages/SupplierDetails';
import Subscription from './Pages/Subscription';

// Admin pages open only after login
const Private = ({ children }) =>
  localStorage.getItem('adminToken') ? children : <Navigate to="/" replace />;

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path='/' element={<Login />} />
        <Route path='/dashboard' element={<Private><Dashboard /></Private>} />
        <Route path='/user' element={<Private><Users /></Private>} />
        <Route path='/supplier' element={<Private><Supplier /></Private>} />
        <Route path='/supplier/:id' element={<Private><SupplierDetails /></Private>} />
        <Route path='/subscription' element={<Private><Subscription /></Private>} />
        <Route path='*' element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
