import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'

const PatientDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [bloodAppointments, setBloodAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('beds'); // 'beds' or 'blood'

  const fetchData = useCallback(async (userId) => {
    try {
      const [bedsRes, bloodRes] = await Promise.all([
        fetch(`http://localhost:5000/api/bookings/user/${userId}`),
        fetch(`http://localhost:5000/api/blood/appointments/user/${userId}`)
      ]);
      const bedsData = await bedsRes.json();
      const bloodData = await bloodRes.json();
      setBookings(bedsData);
      setBloodAppointments(bloodData);
    } catch (err) {
      console.error('Failed to fetch patient data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const loggedUser = JSON.parse(localStorage.getItem('user'));
    if (!loggedUser || loggedUser.role !== 'patient') {
      navigate('/login');
      return;
    }
    setUser(loggedUser);
    fetchData(loggedUser._id || loggedUser.id);
  }, [navigate, fetchData]);

  const cancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this bed booking?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/bookings/${id}`, { method: 'DELETE' });
      if (res.ok) {
        alert('Booking cancelled successfully');
        fetchData(user._id || user.id);
      }
    } catch (err) { console.error(err); }
  };

  const cancelDonation = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this donation appointment?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/blood/appointment/${id}`, { method: 'DELETE' });
      if (res.ok) {
        alert('Appointment cancelled successfully');
        fetchData(user._id || user.id);
      }
    } catch (err) { console.error(err); }
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
      <p className="mt-4 font-black uppercase tracking-widest text-blue-600 text-xs">Loading Your Records...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-20">
      <Header />
      
      <main className="container mx-auto px-6 py-12">
        <div className="max-w-5xl mx-auto">
          
          {/* Header Stats */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6 bg-white p-10 rounded-[45px] shadow-xl border border-gray-100">
            <div className="flex items-center gap-8">
               <div className="w-20 h-20 bg-blue-600 rounded-[28px] flex items-center justify-center text-white shadow-2xl shadow-blue-100">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
               </div>
               <div>
                 <p className="text-blue-600 font-black uppercase tracking-[0.3em] text-[10px] mb-2">Patient Dashboard</p>
                 <h1 className="text-4xl font-black text-gray-900 tracking-tight uppercase leading-none">{user?.name}</h1>
                 <p className="text-gray-400 font-bold mt-2 text-sm">Managing your health records</p>
               </div>
            </div>
            <div className="flex gap-4 text-center">
               <div className="bg-blue-50 px-8 py-4 rounded-3xl border border-blue-100 shadow-inner flex flex-col justify-center">
                  <p className="text-3xl font-black text-blue-600 leading-none">{bookings.length}</p>
                  <p className="text-[10px] font-black text-blue-600/60 uppercase tracking-widest mt-2">Bed Bookings</p>
               </div>
               <div className="bg-red-50 px-8 py-4 rounded-3xl border border-red-100 shadow-inner flex flex-col justify-center">
                  <p className="text-3xl font-black text-red-600 leading-none">{bloodAppointments.length}</p>
                  <p className="text-[10px] font-black text-red-600/60 uppercase tracking-widest mt-2">Donations</p>
               </div>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="flex justify-center mb-10">
             <div className="bg-white p-2 rounded-[30px] shadow-lg border border-gray-100 flex gap-2">
                <button 
                  onClick={() => setActiveTab('beds')}
                  className={`px-10 py-4 rounded-[24px] font-black uppercase tracking-widest text-xs transition-all ${activeTab === 'beds' ? 'bg-blue-600 text-white shadow-xl shadow-blue-100' : 'text-gray-400 hover:text-blue-600 hover:bg-gray-50'}`}
                >
                  My Bed Bookings
                </button>
                <button 
                  onClick={() => setActiveTab('blood')}
                  className={`px-10 py-4 rounded-[24px] font-black uppercase tracking-widest text-xs transition-all ${activeTab === 'blood' ? 'bg-red-600 text-white shadow-xl shadow-red-100' : 'text-gray-400 hover:text-red-600 hover:bg-gray-50'}`}
                >
                  Donation Appointments
                </button>
             </div>
          </div>

          {/* CONTENT SECTION */}
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             {activeTab === 'beds' ? (
                <div className="grid gap-6">
                   {bookings.length > 0 ? bookings.map(b => (
                      <div key={b._id} className="bg-white p-8 rounded-[40px] shadow-xl border border-gray-100 flex flex-col md:flex-row justify-between items-center group hover:scale-[1.01] transition-all">
                         <div className="flex items-center gap-8">
                            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                               <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                            </div>
                            <div>
                               <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">{b.bedType} Bed Admission</p>
                               <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">{b.hospital?.name}</h3>
                               <p className="text-sm text-gray-400 font-bold">{b.hospital?.address}</p>
                            </div>
                         </div>
                         <div className="mt-8 md:mt-0 flex items-center gap-8">
                            <div className="text-right">
                               <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Status</p>
                               <span className="px-4 py-1.5 bg-green-50 text-green-600 rounded-full font-black text-[10px] uppercase tracking-widest border border-green-100">{b.status}</span>
                            </div>
                            <div className="w-px h-12 bg-gray-100"></div>
                            <button 
                              onClick={() => cancelBooking(b._id)}
                              className="px-6 py-3 bg-red-50 text-red-600 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all shadow-sm"
                            >
                               Cancel Booking
                            </button>
                         </div>
                      </div>
                   )) : (
                      <div className="bg-white rounded-[45px] p-20 text-center border-2 border-dashed border-gray-200">
                         <p className="text-gray-400 font-black uppercase tracking-widest">No active bed bookings found</p>
                         <button onClick={() => navigate('/hospitals')} className="mt-6 text-blue-600 font-bold hover:underline text-sm">Find a Hospital Now</button>
                      </div>
                   )}
                </div>
             ) : (
                <div className="grid gap-6">
                   {bloodAppointments.length > 0 ? bloodAppointments.map(a => (
                      <div key={a._id} className="bg-white p-8 rounded-[40px] shadow-xl border border-gray-100 flex flex-col md:flex-row justify-between items-center group hover:scale-[1.01] transition-all">
                         <div className="flex items-center gap-8">
                            <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 font-black text-xl">
                               {a.bloodGroup}
                            </div>
                            <div>
                               <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">Donation Schedule</p>
                               <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">{a.hospital?.name}</h3>
                               <p className="text-sm text-gray-400 font-bold">{new Date(a.appointmentDate).toLocaleDateString()} at {a.timeSlot}</p>
                            </div>
                         </div>
                         <div className="mt-8 md:mt-0 flex items-center gap-8">
                            <div className="text-right">
                               <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Status</p>
                               <span className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full font-black text-[10px] uppercase tracking-widest border border-blue-100">Scheduled</span>
                            </div>
                            <div className="w-px h-12 bg-gray-100"></div>
                            <button 
                              onClick={() => cancelDonation(a._id)}
                              className="px-6 py-3 bg-red-50 text-red-600 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all shadow-sm"
                            >
                               Cancel Appointment
                            </button>
                         </div>
                      </div>
                   )) : (
                      <div className="bg-white rounded-[45px] p-20 text-center border-2 border-dashed border-gray-200">
                         <p className="text-gray-400 font-black uppercase tracking-widest">No donation appointments scheduled</p>
                         <button onClick={() => navigate('#donate')} className="mt-6 text-red-600 font-bold hover:underline text-sm">Become a Hero Today</button>
                      </div>
                   )}
                </div>
             )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default PatientDashboard
