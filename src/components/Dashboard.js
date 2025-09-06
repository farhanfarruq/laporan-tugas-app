import React from 'react';

const Dashboard = ({ user, onOpenForm, onShowAdmin }) => {
  const bidangList = [
    { id: 'bapakamar', name: 'Pengurus Bapak Kamar', icon: 'fas fa-bed', color: 'bg-blue-500' },
    { id: 'bk_keamanan', name: 'Pengurus BK dan Keamanan', icon: 'fas fa-shield-alt', color: 'bg-green-500' },
    { id: 'minat_bakat', name: 'Pengurus Minat Bakat', icon: 'fas fa-palette', color: 'bg-purple-500' },
    { id: 'kebersihan', name: 'Pengurus Kebersihan', icon: 'fas fa-broom', color: 'bg-yellow-500' },
    { id: 'sarpras', name: 'Pengurus Sarpras', icon: 'fas fa-tools', color: 'bg-orange-500' },
    { id: 'kesehatan', name: 'Pengurus Kesehatan', icon: 'fas fa-heartbeat', color: 'bg-red-500' }
  ];

  // Filter bidang based on user role
  let availableBidang = bidangList;
  if (user.role === 'admin_bidang') {
    availableBidang = bidangList.filter(b => b.id === user.bidang);
  }

  return (
    <div id="dashboard" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Dashboard</h2>
        <p className="text-gray-600">Pilih bidang untuk membuat atau melihat laporan</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {availableBidang.map(bidang => (
          <div 
            key={bidang.id} 
            className="bg-white rounded-lg shadow-md p-6 card-hover cursor-pointer" 
            onClick={() => onOpenForm(bidang.id)}
          >
            <div className="flex items-center mb-4">
              <div className={`${bidang.color} w-12 h-12 rounded-lg flex items-center justify-center text-white mr-4`}>
                <i className={`${bidang.icon} text-xl`}></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-800">{bidang.name}</h3>
            </div>
            <p className="text-gray-600 text-sm">Klik untuk membuat laporan atau melihat data</p>
          </div>
        ))}
        
        {(user.role === 'admin_utama' || user.role === 'admin_bidang') && (
          <div 
            className="bg-white rounded-lg shadow-md p-6 card-hover cursor-pointer" 
            onClick={onShowAdmin}
          >
            <div className="flex items-center mb-4">
              <div className="bg-gray-600 w-12 h-12 rounded-lg flex items-center justify-center text-white mr-4">
                <i className="fas fa-cog text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-800">Admin Panel</h3>
            </div>
            <p className="text-gray-600 text-sm">Kelola data dan lihat rekap laporan</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;