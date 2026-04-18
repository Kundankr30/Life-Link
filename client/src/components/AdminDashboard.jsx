import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [hospital, setHospital] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [bloodAppointments, setBloodAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUpdatingBlood, setIsUpdatingBlood] = useState(false);
  const [activeTab, setActiveTab] = useState('beds'); // 'beds' or 'blood'
  
  // For initial hospital setup if not linked
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  const fetchHospitalData = useCallback(async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/hospitals/${id}`);
      const data = await res.json();
      setHospital(data);
    } catch (err) { console.error(err); }
  }, []);

  const fetchBookings = useCallback(async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/bookings/hospital/${id}`);
      const data = await res.json();
      setBookings(data);
    } catch (err) { console.error(err); }
  }, []);

  const fetchBloodAppointments = useCallback(async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/blood/appointments/hospital/${id}`);
      const data = await res.json();
      setBloodAppointments(data);
    } catch (err) { console.error(err); }
  }, []);

  const refreshAllData = useCallback(async () => {
    const loggedUser = JSON.parse(localStorage.getItem('user'));
    if (loggedUser?.hospital) {
      await Promise.all([
        fetchHospitalData(loggedUser.hospital),
        fetchBookings(loggedUser.hospital),
        fetchBloodAppointments(loggedUser.hospital)
      ]);
    }
  }, [fetchHospitalData, fetchBookings, fetchBloodAppointments]);

  useEffect(() => {
    const loggedUser = JSON.parse(localStorage.getItem('user'));
    if (!loggedUser || loggedUser.role !== 'admin') {
      navigate('/login');
      return;
    }
    setUser(loggedUser);
    
    const initFetch = async () => {
      if (loggedUser.hospital) {
        await Promise.all([
          fetchHospitalData(loggedUser.hospital),
          fetchBookings(loggedUser.hospital),
          fetchBloodAppointments(loggedUser.hospital)
        ]);
      }
      setLoading(false);
    };
    
    initFetch();
  }, [navigate, fetchHospitalData, fetchBookings, fetchBloodAppointments]);

  const cancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to discharge this patient and release the bed?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/bookings/${id}`, { method: 'DELETE' });
      if (res.ok) {
        alert('Patient discharged and bed released!');
        refreshAllData();
      }
    } catch (err) { console.error(err); }
  };

  const cancelDonation = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this donation appointment?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/blood/appointment/${id}`, { method: 'DELETE' });
      if (res.ok) {
        alert('Donation appointment cancelled');
        refreshAllData();
      }
    } catch (err) { console.error(err); }
  };

  const handleLinkHospital = async (hospId) => {
    try {
      const updatedUser = { ...user, hospital: hospId };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setLoading(true);
      await Promise.all([
        fetchHospitalData(hospId),
        fetchBookings(hospId),
        fetchBloodAppointments(hospId)
      ]);
      setLoading(false);
    } catch (err) { console.error(err); }
  };

  const searchHospitals = async () => {
    const res = await fetch(`http://localhost:5000/api/hospitals?search=${searchQuery}`);
    const data = await res.json();
    setSearchResults(data);
  };

  const updateHospitalDetails = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const res = await fetch(`http://localhost:5000/api/hospitals/${hospital._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hospital)
      });
      if (res.ok) alert('Hospital details synchronized with live database!');
    } catch (err) { console.error(err); }
    finally { setIsUpdating(false); }
  };

  const updateBloodInventory = async (e) => {
    e.preventDefault();
    setIsUpdatingBlood(true);
    try {
      const res = await fetch(`http://localhost:5000/api/hospitals/${hospital._id}/bloodbank`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bloodBank: hospital.bloodBank })
      });
      if (res.ok) alert('Blood inventory updated!');
    } catch (err) { console.error(err); }
    finally { setIsUpdatingBlood(false); }
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="relative">
        <div className="w-20 h-20 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      </div>
      <p className="mt-8 font-black uppercase tracking-[0.4em] text-primary text-xs animate-pulse">Initializing Secure Terminal...</p>
    </div>
  );

  if (!user?.hospital) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto py-20 px-6">
          <div className="bg-white p-12 rounded-[50px] shadow-2xl border border-gray-100 text-center">
            <h2 className="text-4xl font-black text-gray-900 mb-6 uppercase tracking-tight">Link Your Hospital</h2>
            <div className="flex gap-4 mb-10">
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Hospital Name..." 
                className="flex-grow py-5 px-8 rounded-3xl bg-gray-50 border-0 focus:ring-2 focus:ring-primary outline-none transition-all text-lg font-bold"
              />
              <button onClick={searchHospitals} className="bg-primary text-white px-10 rounded-3xl font-black uppercase tracking-widest hover:bg-red-700 transition-all">Search</button>
            </div>
            <div className="grid gap-4">
              {searchResults.map(h => (
                <div key={h._id} className="flex justify-between items-center p-6 bg-gray-50 rounded-3xl hover:bg-white hover:shadow-lg transition-all border border-transparent hover:border-primary/20">
                  <div className="text-left">
                    <p className="font-black text-xl text-gray-900">{h.name}</p>
                    <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">{h.address}</p>
                  </div>
                  <button onClick={() => handleLinkHospital(h._id)} className="bg-gray-900 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest">Select</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-20">
      <Header />
      <main className="container mx-auto px-6 py-12">
        <div className="max-w-7xl mx-auto">
          {/* Dashboard Header */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-6 bg-white p-10 rounded-[45px] shadow-xl border border-gray-100">
            <div className="flex items-center gap-8">
               <div className="w-20 h-20 bg-primary rounded-[28px] flex items-center justify-center text-white shadow-2xl shadow-red-200">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
               </div>
               <div>
                 <p className="text-primary font-black uppercase tracking-[0.3em] text-[10px] mb-2">Management Console</p>
                 <h1 className="text-4xl font-black text-gray-900 tracking-tight uppercase leading-none">{hospital?.name}</h1>
                 <p className="text-gray-400 font-bold mt-2 text-sm">{hospital?.address}</p>
               </div>
            </div>
            <div className="flex gap-4">
               <button 
                  onClick={refreshAllData}
                  className="bg-gray-50 p-5 rounded-3xl text-gray-400 hover:text-primary transition-colors border border-gray-100 group"
                  title="Sync Live Data"
               >
                  <svg className="w-6 h-6 group-hover:rotate-180 transition-transform duration-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h5M20 20v-5h-5M2.03 13A9 9 0 013 4.5M21.97 11a9 9 0 01-9 9m-9-9h16" /></svg>
               </button>
               <div className="bg-green-50 px-8 py-4 rounded-3xl border border-green-100 text-center shadow-inner flex flex-col justify-center">
                  <p className="text-3xl font-black text-green-600 leading-none">{bookings.length + bloodAppointments.length}</p>
                  <p className="text-[10px] font-black text-green-600/60 uppercase tracking-widest mt-2">Active Traffic</p>
               </div>
            </div>
          </div>

          {/* TAB SWITCHER */}
          <div className="flex justify-center mb-12">
             <div className="bg-white p-2 rounded-[30px] shadow-lg border border-gray-100 flex gap-2">
                <button 
                  onClick={() => setActiveTab('beds')}
                  className={`px-10 py-4 rounded-[24px] font-black uppercase tracking-widest text-xs transition-all ${activeTab === 'beds' ? 'bg-primary text-white shadow-xl shadow-red-100' : 'text-gray-400 hover:text-primary hover:bg-gray-50'}`}
                >
                  Bed Management
                </button>
                <button 
                  onClick={() => setActiveTab('blood')}
                  className={`px-10 py-4 rounded-[24px] font-black uppercase tracking-widest text-xs transition-all ${activeTab === 'blood' ? 'bg-primary text-white shadow-xl shadow-red-100' : 'text-gray-400 hover:text-primary hover:bg-gray-50'}`}
                >
                  Blood Services
                </button>
             </div>
          </div>

          {activeTab === 'beds' ? (
            <div className="grid lg:grid-cols-3 gap-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
               {/* Bed Config */}
               <div className="lg:col-span-1">
                  <div className="bg-white p-10 rounded-[45px] shadow-xl border border-gray-100">
                    <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight flex items-center gap-3 mb-8">
                      <div className="w-2 h-8 bg-primary rounded-full"></div> Bed Center
                    </h2>
                    <form onSubmit={updateHospitalDetails} className="space-y-8">
                       <div className="space-y-6">
                         {['general', 'icu', 'ventilator'].map(type => (
                           <div key={type} className="bg-gray-50/50 p-6 rounded-[30px] border border-gray-100">
                              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">{type} Unit</label>
                              <div className="flex items-center gap-4">
                                <div className="flex-grow">
                                  <p className="text-[8px] font-black text-gray-400 uppercase mb-2 ml-1">Available</p>
                                  <input type="number" value={hospital?.beds?.[type]?.available || 0} onChange={(e) => {
                                      const newHosp = {...hospital};
                                      newHosp.beds[type].available = parseInt(e.target.value);
                                      setHospital(newHosp);
                                  }} className="w-full bg-white py-3 px-4 rounded-xl font-black text-xl border-2 border-transparent focus:border-primary outline-none shadow-md" />
                                </div>
                                <div className="flex-grow">
                                  <p className="text-[8px] font-black text-gray-400 uppercase mb-2 ml-1">Total</p>
                                  <input type="number" value={hospital?.beds?.[type]?.total || 0} onChange={(e) => {
                                      const newHosp = {...hospital};
                                      newHosp.beds[type].total = parseInt(e.target.value);
                                      setHospital(newHosp);
                                  }} className="w-full bg-white py-3 px-4 rounded-xl font-black text-xl border-2 border-transparent focus:border-primary outline-none shadow-md" />
                                </div>
                              </div>
                           </div>
                         ))}
                       </div>
                       <button disabled={isUpdating} type="submit" className="w-full py-6 bg-primary text-white rounded-[30px] font-black uppercase tracking-widest text-xs hover:bg-red-700 transition-all shadow-2xl shadow-red-100 disabled:opacity-50 flex items-center justify-center gap-3">
                         {isUpdating ? 'Synchronizing...' : 'Update Bed Counts'}
                       </button>
                    </form>
                  </div>
               </div>

               {/* Admission Logs */}
               <div className="lg:col-span-2">
                  <div className="bg-white p-10 rounded-[45px] shadow-xl border border-gray-100 h-full">
                     <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight flex items-center gap-3 mb-8">
                       <div className="w-2 h-8 bg-green-500 rounded-full"></div> Admission Logs
                     </h2>
                     <div className="space-y-6">
                        {bookings.length > 0 ? bookings.map((b) => (
                           <div key={b._id} className="group flex flex-col md:flex-row md:items-center justify-between p-8 bg-gray-50 rounded-[40px] border border-gray-100 hover:bg-white hover:shadow-2xl hover:scale-[1.01] transition-all duration-500">
                              <div className="flex items-center gap-6">
                                 <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-xl border border-gray-100 group-hover:bg-primary transition-colors duration-500">
                                    <span className="text-3xl font-black text-primary group-hover:text-white transition-colors duration-500">{b.user?.bloodGroup || '?'}</span>
                                 </div>
                                 <div>
                                    <h4 className="text-2xl font-black text-gray-900 uppercase tracking-tight">{b.patientName}</h4>
                                    <div className="flex flex-wrap gap-4 mt-1">
                                       <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[8px] font-black uppercase rounded-full tracking-widest">{b.patientAge} Yrs</span>
                                       <p className="text-gray-400 font-bold text-xs">{b.patientPhone}</p>
                                    </div>
                                 </div>
                              </div>
                              <div className="mt-8 md:mt-0 flex items-center gap-8">
                                 <div className="text-right">
                                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-2">Bed Type</p>
                                    <span className="px-5 py-2 bg-gray-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em]">{b.bedType}</span>
                                 </div>
                                 <button onClick={() => cancelBooking(b._id)} className="p-4 bg-red-50 text-red-600 rounded-2xl hover:bg-red-600 hover:text-white transition-all">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                                 </button>
                              </div>
                           </div>
                        )) : (
                           <div className="py-20 text-center opacity-30 font-black uppercase tracking-widest text-sm">No Active Admissions</div>
                        )}
                     </div>
                  </div>
               </div>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
               {/* Blood Inventory */}
               <div className="lg:col-span-1">
                  <div className="bg-white p-10 rounded-[45px] shadow-xl border border-gray-100">
                     <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight flex items-center gap-3 mb-8">
                        <div className="w-2 h-8 bg-red-600 rounded-full"></div> Blood Bank
                     </h2>
                     <form onSubmit={updateBloodInventory} className="space-y-8">
                        <div className="grid grid-cols-2 gap-4">
                           {Object.keys(hospital?.bloodBank || {}).map(group => (
                              <div key={group} className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                 <p className="font-black text-primary text-xs mb-2 uppercase">{group}</p>
                                 <input type="number" value={hospital.bloodBank[group]} onChange={(e) => {
                                     const newHosp = {...hospital};
                                     newHosp.bloodBank[group] = parseInt(e.target.value);
                                     setHospital(newHosp);
                                 }} className="w-full bg-white py-2 px-3 rounded-xl font-black text-lg border-2 border-transparent focus:border-red-500 outline-none" />
                              </div>
                           ))}
                        </div>
                        <button disabled={isUpdatingBlood} type="submit" className="w-full py-6 bg-red-600 text-white rounded-[30px] font-black uppercase tracking-widest text-xs hover:bg-red-700 shadow-xl shadow-red-100 flex items-center justify-center gap-3">
                           {isUpdatingBlood ? 'Updating...' : 'Sync Blood Bank'}
                        </button>
                     </form>
                  </div>
               </div>

               {/* Donation Schedules */}
               <div className="lg:col-span-2">
                  <div className="bg-white p-10 rounded-[45px] shadow-xl border border-gray-100 h-full">
                     <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight flex items-center gap-3 mb-8">
                        <div className="w-2 h-8 bg-red-600 rounded-full"></div> Donation Schedules
                     </h2>
                     <div className="space-y-6">
                        {bloodAppointments.length > 0 ? bloodAppointments.map((a) => (
                           <div key={a._id} className="group flex flex-col md:flex-row md:items-center justify-between p-8 bg-gray-50 rounded-[40px] border border-gray-100 hover:bg-white hover:shadow-2xl transition-all duration-500">
                              <div className="flex items-center gap-6">
                                 <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-xl border border-gray-100 group-hover:bg-red-600 transition-colors duration-500">
                                    <span className="text-3xl font-black text-red-600 group-hover:text-white transition-colors duration-500">{a.bloodGroup}</span>
                                 </div>
                                 <div>
                                    <h4 className="text-2xl font-black text-gray-900 uppercase tracking-tight">{a.donorName}</h4>
                                    <p className="text-gray-400 font-bold text-xs mt-1">{a.donorPhone}</p>
                                 </div>
                              </div>
                              <div className="mt-8 md:mt-0 flex items-center gap-8">
                                 <div className="text-right">
                                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Schedule</p>
                                    <p className="font-black text-xs uppercase">{a.timeSlot}</p>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase">{new Date(a.appointmentDate).toLocaleDateString()}</p>
                                 </div>
                                 <button onClick={() => cancelDonation(a._id)} className="p-4 bg-gray-100 text-gray-400 rounded-2xl hover:bg-red-600 hover:text-white transition-all shadow-sm">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                                 </button>
                              </div>
                           </div>
                        )) : (
                           <div className="py-20 text-center opacity-30 font-black uppercase tracking-widest text-sm">No Donation Schedules</div>
                        )}
                     </div>
                  </div>
               </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default AdminDashboard
