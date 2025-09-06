import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import FormLaporan from './components/FormLaporan';
import AdminPanel from './components/AdminPanel';
import LoadingSpinner from './components/LoadingSpinner';
import SuccessModal from './components/SuccessModal';
import './App.css';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('login');
  const [currentBidang, setCurrentBidang] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    // Cek token di localStorage saat app dimuat
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const userData = JSON.parse(atob(token.split('.')[1]));
        if (userData.exp > Date.now() / 1000) {
          setCurrentUser(userData);
          setCurrentPage('dashboard');
        }
      } catch (e) {
        localStorage.removeItem('token');
      }
    }
  }, []);

  const handleLogin = (userData) => {
    setCurrentUser(userData);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    setCurrentPage('login');
  };

  const openForm = (bidangId) => {
    setCurrentBidang(bidangId);
    setCurrentPage('form');
  };

  const showAdminPanel = () => {
    setCurrentPage('admin');
  };

  const showDashboard = () => {
    setCurrentPage('dashboard');
  };

  const showSuccess = (message) => {
    setSuccessMessage(message);
    setShowSuccessModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <LoadingSpinner isLoading={isLoading} />
      
      {currentPage === 'login' && (
        <Login onLogin={handleLogin} setIsLoading={setIsLoading} />
      )}
      
      {currentPage !== 'login' && currentUser && (
        <div className="main-app">
          <Header user={currentUser} onLogout={handleLogout} />
          
          {currentPage === 'dashboard' && (
            <Dashboard 
              user={currentUser} 
              onOpenForm={openForm} 
              onShowAdmin={showAdminPanel} 
            />
          )}
          
          {currentPage === 'form' && (
            <FormLaporan 
              bidang={currentBidang} 
              user={currentUser} 
              onBack={showDashboard}
              onSuccess={showSuccess}
            />
          )}
          
          {currentPage === 'admin' && (
            <AdminPanel 
              user={currentUser} 
              onBack={showDashboard}
            />
          )}
        </div>
      )}
      
      <SuccessModal 
        isOpen={showSuccessModal}
        message={successMessage}
        onClose={() => setShowSuccessModal(false)}
      />
    </div>
  );
}

const Header = ({ user, onLogout }) => {
  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="bg-blue-100 w-8 h-8 rounded-full flex items-center justify-center mr-3">
              <i className="fas fa-mosque text-blue-600 text-sm"></i>
            </div>
            <h1 className="text-xl font-semibold text-gray-800">PP Al Imdad Putra</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">{user.name}</span>
            <button onClick={onLogout} className="text-gray-500 hover:text-gray-700">
              <i className="fas fa-sign-out-alt"></i>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default App;