import React, { useState, useEffect } from 'react';

const FormLaporan = ({ bidang, user, onBack, onSuccess }) => {
  const [pengurus, setPengurus] = useState('');
  const [currentTab, setCurrentTab] = useState('malam');
  const [jobdeskStatus, setJobdeskStatus] = useState([]);
  const [incompleteTasks, setIncompleteTasks] = useState({});
  const [buktiFile, setBuktiFile] = useState(null);

  // Sample data
  const bidangList = [
    { id: 'bapakamar', name: 'Pengurus Bapak Kamar', icon: 'fas fa-bed', color: 'bg-blue-500' },
    // ... other bidang
  ];

  const pengurusData = {
    'bapakamar': [
      { nama: 'Arif Hermawan', kelas: '7' },
      { nama: 'Gading Wandira Putra Khoiri', kelas: '7' },
      // ... other pengurus
    ],
    // ... other bidang
  };

  const jobdeskData = {
    'bapakamar_malam': [
      'Mengkondisikan santri piket kamar dan sekitarnya bakda jamaah Asar',
      'Mengkondisikan semua santri mandi dan makan sore pukul 17 sampai Magrib',
      // ... other jobdesk
    ],
    'bapakamar_subuh': [
      'Membangunkan santri untuk jamaah Subuh sebelum Subuh',
      'Menata bantal selimut dan memastikan kamar bersih setelah Subuh',
      // ... other jobdesk
    ],
    // ... other bidang
  };

  const bidangName = bidangList.find(b => b.id === bidang)?.name || bidang;

  useEffect(() => {
    // Set today's date
    const today = new Date().toISOString().split('T')[0];
    // You can store this in state if needed
    
    // Load draft if exists
    loadDraft();
  }, [bidang, currentTab]);

  const loadDraft = () => {
    // Implementation for loading draft from localStorage
    const draftKey = `${bidang}_${user.username}_${new Date().toISOString().split('T')[0]}`;
    const drafts = JSON.parse(localStorage.getItem('drafts') || '{}');
    const draft = drafts[draftKey];
    
    if (draft) {
      setPengurus(draft.pengurus || '');
      setJobdeskStatus(draft.jobdesk || []);
      setIncompleteTasks(draft.incomplete || {});
      setCurrentTab(draft.tab || 'malam');
    } else {
      setPengurus('');
      setJobdeskStatus(Array(jobdeskData[`${bidang}_${currentTab}`]?.length || 0).fill(true));
      setIncompleteTasks({});
    }
  };

  const handleJobdeskChange = (index, checked) => {
    const newStatus = [...jobdeskStatus];
    newStatus[index] = checked;
    setJobdeskStatus(newStatus);
    
    if (!checked) {
      // Show reason and solution fields for incomplete task
      setIncompleteTasks(prev => ({
        ...prev,
        [index]: { alasan: '', solusi: '' }
      }));
    } else {
      // Remove incomplete task details if marked as complete
      setIncompleteTasks(prev => {
        const newIncomplete = { ...prev };
        delete newIncomplete[index];
        return newIncomplete;
      });
    }
  };

  const handleIncompleteChange = (index, field, value) => {
    setIncompleteTasks(prev => ({
      ...prev,
      [index]: {
        ...prev[index],
        [field]: value
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate incomplete tasks
    const incompleteEntries = Object.entries(incompleteTasks);
    for (const [index, task] of incompleteEntries) {
      if (!task.alasan || !task.solusi) {
        alert('Harap lengkapi alasan dan solusi untuk tugas yang tidak selesai!');
        return;
      }
    }
    
    // Prepare report data
    const reportData = {
      id: Date.now().toString(),
      bidang,
      tab: currentTab,
      pengurus,
      tanggal: new Date().toISOString().split('T')[0],
      jobdesk: jobdeskStatus,
      incomplete: incompleteTasks,
      bukti: buktiFile ? buktiFile.name : null,
      status: 'submitted',
      submittedBy: user.name,
      timestamp: new Date().toISOString()
    };
    
    // Save to localStorage (simulate backend)
    const reports = JSON.parse(localStorage.getItem('reports') || '[]');
    reports.push(reportData);
    localStorage.setItem('reports', JSON.stringify(reports));
    
    // Remove draft
    const draftKey = `${bidang}_${user.username}_${new Date().toISOString().split('T')[0]}`;
    const drafts = JSON.parse(localStorage.getItem('drafts') || '{}');
    delete drafts[draftKey];
    localStorage.setItem('drafts', JSON.stringify(drafts));
    
    onSuccess('Laporan berhasil disubmit!');
    onBack();
  };

  const saveDraft = () => {
    const draftData = {
      bidang,
      tab: currentTab,
      pengurus,
      tanggal: new Date().toISOString().split('T')[0],
      jobdesk: jobdeskStatus,
      incomplete: incompleteTasks,
      timestamp: new Date().toISOString()
    };
    
    const draftKey = `${bidang}_${user.username}_${draftData.tanggal}`;
    const drafts = JSON.parse(localStorage.getItem('drafts') || '{}');
    drafts[draftKey] = draftData;
    localStorage.setItem('drafts', JSON.stringify(drafts));
    
    onSuccess('Draft berhasil disimpan!');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const maxSize = 5 * 1024 * 1024; // 5MB
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
      
      if (file.size > maxSize) {
        alert('Ukuran file terlalu besar! Maksimal 5MB.');
        e.target.value = '';
        return;
      }
      
      if (!allowedTypes.includes(file.type)) {
        alert('Format file tidak didukung! Gunakan JPG, PNG, atau PDF.');
        e.target.value = '';
        return;
      }
      
      setBuktiFile(file);
    }
  };

  const currentJobdesks = jobdeskData[`${bidang}_${currentTab}`] || jobdeskData[bidang] || [];

  return (
    <div id="formPage" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Laporan {bidangName}</h2>
          <button onClick={onBack} className="text-gray-500 hover:text-gray-700">
            <i className="fas fa-arrow-left mr-2"></i>Kembali
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nama Pengurus</label>
              <select 
                value={pengurus}
                onChange={(e) => setPengurus(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Pilih Pengurus</option>
                {pengurusData[bidang]?.map((p, idx) => (
                  <option key={idx} value={bidang === 'bapakamar' ? p.nama : p}>
                    {bidang === 'bapakamar' ? `${p.nama} (Kelas ${p.kelas})` : p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal</label>
              <input 
                type="date" 
                value={new Date().toISOString().split('T')[0]}
                readOnly
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50"
              />
            </div>
          </div>
          
          {/* Khusus Bapak Kamar */}
          {bidang === 'bapakamar' && (
            <div className="border-b border-gray-200 mb-6">
              <nav className="flex space-x-8">
                <button 
                  type="button"
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${currentTab === 'malam' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500'}`}
                  onClick={() => setCurrentTab('malam')}
                >
                  Laporan Malam
                </button>
                <button 
                  type="button"
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${currentTab === 'subuh' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500'}`}
                  onClick={() => setCurrentTab('subuh')}
                >
                  Laporan Subuh
                </button>
              </nav>
            </div>
          )}
          
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Daftar Tugas</h3>
            <div className="space-y-4">
              {currentJobdesks.map((jobdesk, index) => (
                <div key={index} className="flex items-start space-x-3 p-4 border border-gray-200 rounded-lg">
                  <input 
                    type="checkbox" 
                    checked={jobdeskStatus[index] || false}
                    onChange={(e) => handleJobdeskChange(index, e.target.checked)}
                    className="jobdesk-checkbox mt-1" 
                  />
                  <label className="flex-1 text-sm text-gray-700">{jobdesk}</label>
                </div>
              ))}
            </div>
          </div>
          
          {Object.keys(incompleteTasks).length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Tugas Tidak Selesai</h3>
              <div className="space-y-4">
                {Object.entries(incompleteTasks).map(([index, task]) => (
                  <div key={index} className="p-4 border border-red-200 rounded-lg bg-red-50 fade-in">
                    <h4 className="font-medium text-red-800 mb-2">{currentJobdesks[index]}</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-red-700 mb-1">
                          Alasan tidak selesai: <span className="text-red-500">*</span>
                        </label>
                        <textarea 
                          value={task.alasan}
                          onChange={(e) => handleIncompleteChange(index, 'alasan', e.target.value)}
                          required
                          rows="2"
                          className="w-full px-3 py-2 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 transition-colors"
                          placeholder="Jelaskan alasan mengapa tugas tidak dapat diselesaikan..."
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-red-700 mb-1">
                          Solusi yang akan dilakukan: <span className="text-red-500">*</span>
                        </label>
                        <textarea 
                          value={task.solusi}
                          onChange={(e) => handleIncompleteChange(index, 'solusi', e.target.value)}
                          required
                          rows="2"
                          className="w-full px-3 py-2 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 transition-colors"
                          placeholder="Jelaskan solusi atau tindakan yang akan dilakukan..."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Upload Bukti (Opsional)</label>
            <input 
              type="file" 
              onChange={handleFileChange}
              accept="image/*,.pdf"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-500 mt-1">Maksimal 5MB, format: JPG, PNG, PDF</p>
          </div>
          
          <div className="flex justify-end space-x-4">
            <button 
              type="button"
              onClick={saveDraft}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Simpan Draft
            </button>
            <button 
              type="submit"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Submit Laporan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormLaporan;