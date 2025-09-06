import React, { useState } from 'react';

const Login = ({ onLogin, setIsLoading }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // Sample user data
  const users = {
    'pengurus': { password: 'pengurus123', role: 'pengurus', name: 'Pengurus Umum' },
    'adminpengurus': { password: 'adminpengurus2025', role: 'admin_utama', name: 'Admin Utama' },
    'adminbapakamar': { password: 'admin123', role: 'admin_bidang', bidang: 'bapakamar', name: 'Admin Bapak Kamar' }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simulate API call delay
    setTimeout(() => {
      if (users[username] && users[username].password === password) {
        // Create JWT-like token
        const userData = {
          username: username,
          role: users[username].role,
          name: users[username].name,
          bidang: users[username].bidang,
          exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
        };

        const token = btoa(JSON.stringify({ header: 'fake' })) + '.' + 
                     btoa(JSON.stringify(userData)) + '.' + 
                     btoa('signature');

        localStorage.setItem('token', token);
        onLogin(userData);
      } else {
        setError('Username atau password salah!');
      }
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div id="loginPage" className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 fade-in">
        <div className="text-center mb-8">
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-mosque text-blue-600 text-2xl"></i>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">PP Al Imdad Putra</h1>
          <p className="text-gray-600 mt-2">Sistem Laporan Tugas Harian</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 rounded-lg text-sm bg-red-100 text-red-700">
              {error}
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
          </div>
          
          <button 
            type="submit" 
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition duration-200 font-medium"
          >
            Masuk
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;