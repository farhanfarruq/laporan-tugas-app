import React, { useState, useEffect } from 'react';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const AdminPanel = ({ user, onBack }) => {
  const [activeTab, setActiveTab] = useState('rekap');
  const [masterTab, setMasterTab] = useState('pengurus');
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [filterTanggalMulai, setFilterTanggalMulai] = useState('');
  const [filterTanggalAkhir, setFilterTanggalAkhir] = useState('');
  const [filterBidang, setFilterBidang] = useState('');
  const [selectedReport, setSelectedReport] = useState(null); // For modal detail

  const bidangList = [
    { id: 'bapakamar', name: 'Pengurus Bapak Kamar', icon: 'fas fa-bed', color: 'bg-blue-500' },
    { id: 'bk_keamanan', name: 'Pengurus BK dan Keamanan', icon: 'fas fa-shield-alt', color: 'bg-green-500' },
    { id: 'minat_bakat', name: 'Pengurus Minat Bakat', icon: 'fas fa-palette', color: 'bg-purple-500' },
    { id: 'kebersihan', name: 'Pengurus Kebersihan', icon: 'fas fa-broom', color: 'bg-yellow-500' },
    { id: 'sarpras', name: 'Pengurus Sarpras', icon: 'fas fa-tools', color: 'bg-orange-500' },
    { id: 'kesehatan', name: 'Pengurus Kesehatan', icon: 'fas fa-heartbeat', color: 'bg-red-500' }
  ];

  useEffect(() => {
    // Load reports from localStorage
    const storedReports = JSON.parse(localStorage.getItem('reports') || '[]');
    setReports(storedReports);
    setFilteredReports(storedReports); // Initially, show all reports
  }, []);

  const applyFilters = () => {
    let filtered = [...reports];
    
    // Filter by user role (admin_bidang can only see their own reports)
    if (user.role === 'admin_bidang') {
      filtered = filtered.filter(r => r.bidang === user.bidang);
    }
    
    // Filter by date range
    if (filterTanggalMulai) {
      filtered = filtered.filter(r => new Date(r.tanggal) >= new Date(filterTanggalMulai));
    }
    if (filterTanggalAkhir) {
      filtered = filtered.filter(r => new Date(r.tanggal) <= new Date(filterTanggalAkhir));
    }
    
    // Filter by bidang (only for admin_utama)
    if (filterBidang && user.role === 'admin_utama') {
      filtered = filtered.filter(r => r.bidang === filterBidang);
    }
    
    setFilteredReports(filtered);
  };
  
  // Apply filters whenever filter state changes
  useEffect(() => {
    applyFilters();
  }, [filterTanggalMulai, filterTanggalAkhir, filterBidang, reports, user]);


  // --- Chart Data Preparation ---
  const statusCounts = filteredReports.reduce((acc, report) => {
    const completedTasks = report.jobdesk?.filter(Boolean).length || 0;
    const totalTasks = report.jobdesk?.length || 0;
    const percentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    
    if (percentage === 100) acc.selesai100 += 1;
    else if (percentage > 0) acc.selesaiSebagian += 1;
    else acc.tidakSelesai += 1;
    
    return acc;
  }, { selesai100: 0, selesaiSebagian: 0, tidakSelesai: 0 });

  const pieData = {
    labels: ['Selesai 100%', 'Selesai Sebagian', 'Tidak Selesai'],
    datasets: [
      {
        data: [statusCounts.selesai100, statusCounts.selesaiSebagian, statusCounts.tidakSelesai],
        backgroundColor: ['#10B981', '#F59E0B', '#EF4444'],
        borderColor: '#FFFFFF',
        borderWidth: 2,
      },
    ],
  };

  const reportsPerBidang = bidangList.map(bidang => {
    return filteredReports.filter(report => report.bidang === bidang.id).length;
  });

  const barData = {
    labels: bidangList.map(b => b.name.replace('Pengurus ', '')),
    datasets: [
      {
        label: 'Jumlah Laporan',
        data: reportsPerBidang,
        backgroundColor: '#3B82F6',
        borderRadius: 4,
      },
    ],
  };
  
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        font: {
            size: 16
        }
      },
    },
  };
  

  const exportData = (format) => {
    // Implementation for exporting data to CSV or PDF
    if (format === 'csv') {
      let csv = 'Tanggal,Bidang,Pengurus,Status,Tugas Selesai,Total Tugas,Persentase\n';
      filteredReports.forEach(report => {
        const bidangName = bidangList.find(b => b.id === report.bidang)?.name || report.bidang;
        const completedTasks = report.jobdesk?.filter(Boolean).length || 0;
        const totalTasks = report.jobdesk?.length || 0;
        const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        csv += `"${report.tanggal}","${bidangName}","${report.pengurus}","${report.status}","${completedTasks}","${totalTasks}","${percentage}%"\n`;
      });
      
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `laporan_tugas_harian_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } else if (format === 'pdf') {
      // Create a printable version
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <html>
          <head>
            <title>Laporan Tugas Harian PP Al Imdad Putra</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              h1, p { margin: 0; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 12px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
              @media print {
                .no-print { display: none; }
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Laporan Tugas Harian</h1>
              <p>PP Al Imdad Putra</p>
              <p>Periode: ${filterTanggalMulai || 'Semua'} s/d ${filterTanggalAkhir || 'Semua'}</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Bidang</th>
                  <th>Pengurus</th>
                  <th>Status</th>
                  <th>Persentase Selesai</th>
                </tr>
              </thead>
              <tbody>
                ${filteredReports.map(report => {
                  const bidangName = bidangList.find(b => b.id === report.bidang)?.name || report.bidang;
                  const completedTasks = report.jobdesk?.filter(Boolean).length || 0;
                  const totalTasks = report.jobdesk?.length || 0;
                  const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
                  return `
                    <tr>
                      <td>${report.tanggal}</td>
                      <td>${bidangName}</td>
                      <td>${report.pengurus}</td>
                      <td>${report.status}</td>
                      <td>${percentage}% (${completedTasks}/${totalTasks})</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
  };

  const viewReportDetail = (report) => {
    setSelectedReport(report);
  };

  const closeModal = () => {
    setSelectedReport(null);
  };

  return (
    <div id="adminPanel" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Admin Panel</h2>
          <button onClick={onBack} className="text-gray-600 hover:text-gray-800 flex items-center">
            <i className="fas fa-arrow-left mr-2"></i>Kembali ke Dashboard
          </button>
      </div>

      <div className="mb-6 border-b border-gray-200">
        <div className="flex space-x-4">
          <button 
            className={`px-4 py-2 -mb-px border-b-2 font-medium ${activeTab === 'rekap' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('rekap')}
          >
            Rekap Laporan
          </button>
          {user.role === 'admin_utama' && (
             <button 
             className={`px-4 py-2 -mb-px border-b-2 font-medium ${activeTab === 'master' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
             onClick={() => setActiveTab('master')}
           >
             Master Data
           </button>
          )}
        </div>
      </div>
      
      {activeTab === 'rekap' && (
        <div className="space-y-8">
          {/* Visualisasi Data */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
             <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold mb-4 text-gray-700">Jumlah Laporan per Bidang</h3>
                <Bar options={{...chartOptions, title: {...chartOptions.plugins.title, text: 'Jumlah Laporan per Bidang'}}} data={barData} />
             </div>
             <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold mb-4 text-gray-700">Status Penyelesaian Laporan</h3>
                <Pie options={{...chartOptions, title: {...chartOptions.plugins.title, text: 'Status Penyelesaian'}}} data={pieData} />
             </div>
          </div>

          {/* Filter and Export */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
                <h3 className="text-lg font-semibold text-gray-800">Filter Laporan</h3>
                <div className="flex items-center space-x-2">
                    <button onClick={() => exportData('csv')} className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2">
                        <i className="fas fa-file-csv"></i>
                        <span>Export CSV</span>
                    </button>
                    <button onClick={() => exportData('pdf')} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center space-x-2">
                        <i className="fas fa-file-pdf"></i>
                        <span>Export PDF</span>
                    </button>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label className="text-sm font-medium text-gray-700">Tanggal Mulai</label>
                    <input type="date" value={filterTanggalMulai} onChange={e => setFilterTanggalMulai(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"/>
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-700">Tanggal Akhir</label>
                    <input type="date" value={filterTanggalAkhir} onChange={e => setFilterTanggalAkhir(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"/>
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-700">Bidang</label>
                    <select value={filterBidang} onChange={e => setFilterBidang(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg" disabled={user.role === 'admin_bidang'}>
                        <option value="">Semua Bidang</option>
                        {bidangList.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                </div>
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
             <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bidang</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pengurus</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Penyelesaian</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                       {filteredReports.length > 0 ? filteredReports.map(report => {
                            const bidangInfo = bidangList.find(b => b.id === report.bidang);
                            const completedTasks = report.jobdesk?.filter(Boolean).length || 0;
                            const totalTasks = report.jobdesk?.length || 0;
                            const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
                            return (
                                <tr key={report.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{report.tanggal}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{bidangInfo?.name || report.bidang}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{report.pengurus}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <div className="flex items-center">
                                            <span className="mr-2">{percentage}%</span>
                                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                                                <div className="bg-blue-600 h-2.5 rounded-full" style={{width: `${percentage}%`}}></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <button onClick={() => viewReportDetail(report)} className="text-blue-600 hover:text-blue-800">Detail</button>
                                    </td>
                                </tr>
                            )
                       }) : (
                           <tr>
                               <td colSpan="5" className="text-center py-10 text-gray-500">
                                   Tidak ada data laporan yang sesuai dengan filter.
                               </td>
                           </tr>
                       )}
                    </tbody>
                </table>
             </div>
          </div>
        </div>
      )}
      
      {activeTab === 'master' && (
        <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="mb-4 border-b">
                <div className="flex space-x-4">
                    <button 
                        className={`py-2 px-1 font-medium ${masterTab === 'pengurus' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
                        onClick={() => setMasterTab('pengurus')}>
                        Data Pengurus
                    </button>
                    <button 
                        className={`py-2 px-1 font-medium ${masterTab === 'jobdesk' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
                        onClick={() => setMasterTab('jobdesk')}>
                        Data Jobdesk
                    </button>
                </div>
            </div>

            {masterTab === 'pengurus' && (
                <div>
                    <h3 className="text-lg font-semibold mb-4">Kelola Data Pengurus</h3>
                    <p className="text-gray-600">Fitur ini sedang dalam pengembangan. Di sini Anda akan dapat menambah, mengedit, dan menghapus data pengurus dan akun mereka.</p>
                    {/* Placeholder for pengurus management table and form */}
                </div>
            )}

            {masterTab === 'jobdesk' && (
                <div>
                    <h3 className="text-lg font-semibold mb-4">Kelola Data Jobdesk per Bidang</h3>
                    <p className="text-gray-600">Fitur ini sedang dalam pengembangan. Di sini Anda akan dapat menyesuaikan daftar tugas untuk setiap bidang.</p>
                    {/* Placeholder for jobdesk management interface */}
                </div>
            )}
        </div>
      )}

      {/* Report Detail Modal */}
      {selectedReport && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
              <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                          <h3 className="text-xl font-bold text-gray-800">Detail Laporan</h3>
                          <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">&times;</button>
                      </div>
                      <div className="space-y-4">
                          <p><strong>Tanggal:</strong> {selectedReport.tanggal}</p>
                          <p><strong>Bidang:</strong> {bidangList.find(b => b.id === selectedReport.bidang)?.name || selectedReport.bidang}</p>
                          <p><strong>Pengurus:</strong> {selectedReport.pengurus}</p>
                          <p><strong>Disubmit oleh:</strong> {selectedReport.submittedBy}</p>
                          <hr/>
                          <h4 className="font-semibold">Status Tugas:</h4>
                          <ul className="list-disc pl-5 space-y-2">
                            {/* You need jobdeskData from FormLaporan here, or better, save jobdesk text in the report */}
                            {selectedReport.jobdesk.map((status, index) => (
                                <li key={index} className={status ? 'text-green-600' : 'text-red-600'}>
                                   Tugas {index+1}: {status ? 'Selesai' : 'Tidak Selesai'}
                                </li>
                            ))}
                          </ul>
                          {Object.keys(selectedReport.incomplete).length > 0 && (
                             <div>
                                <h4 className="font-semibold mt-4">Detail Tugas Tidak Selesai:</h4>
                                {Object.entries(selectedReport.incomplete).map(([index, data]) => (
                                    <div key={index} className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                                        <p className="font-medium text-red-800">Tugas #{parseInt(index)+1}</p>
                                        <p><strong>Alasan:</strong> {data.alasan}</p>
                                        <p><strong>Solusi:</strong> {data.solusi}</p>
                                    </div>
                                ))}
                             </div>
                          )}
                      </div>
                  </div>
                  <div className="bg-gray-50 px-6 py-3 text-right">
                      <button onClick={closeModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Tutup</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default AdminPanel;