import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'

const HospitalSearch = () => {
  const navigate = useNavigate();
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Booking Modal State
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  
  // Patient details state
  const [patientInfo, setPatientInfo] = useState({
    name: '',
    age: '',
    phone: '',
    bedType: ''
  });
  const [bookingStep, setBookingStep] = useState(1); // 1: Patient Info, 2: Bed Selection, 3: Confirmation

  useEffect(() => {
    fetchHospitals();
  }, []);

  const fetchHospitals = async (query = '') => {
    setLoading(true);
    try {
      const city = localStorage.getItem('userLocation') || 'Bhubaneswar';
      const url = `http://localhost:5000/api/hospitals?city=${city}&search=${query}`;
      const res = await fetch(url);
      const data = await res.json();
      setHospitals(data);
    } catch (err) {
      console.error('Failed to fetch hospitals');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    fetchHospitals(val);
  };

  const initiateBooking = (hospital) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
      navigate('/login');
      return;
    }
    setSelectedHospital(hospital);
    setPatientInfo({
      name: user.name || '',
      age: '',
      phone: user.phone || '',
      bedType: ''
    });
    setBookingStep(1);
    setShowBookingModal(true);
  };

  const confirmBooking = async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    setIsBooking(true);
    try {
      const res = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user._id || user.id,
          hospitalId: selectedHospital._id,
          bedType: patientInfo.bedType,
          patientName: patientInfo.name,
          patientAge: patientInfo.age,
          patientPhone: patientInfo.phone
        })
      });
      const data = await res.json();
      if (res.ok) {
        alert(`Bed booked successfully at ${selectedHospital.name}!`);
        setShowBookingModal(false);
        fetchHospitals(searchQuery); // Refresh availability
      } else {
        alert(data.msg || 'Booking failed');
      }
    } catch (err) {
      console.error(err);
      alert('Network error');
    } finally {
      setIsBooking(false);
    }
  };

  const BedStat = ({ label, available, total, color }) => (
    <div className="flex-1 min-w-[120px] bg-gray-50 p-4 rounded-[24px] border border-gray-100 shadow-sm text-center">
      <div className="flex justify-between items-center mb-2">
        <span className="text-[9px] font-black text-gray-400 uppercase tracking-[0.15em]">{label}</span>
        <span className={`text-xl font-black ${available > 0 ? 'text-gray-900' : 'text-red-500'}`}>{available}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden shadow-inner">
        <div 
          className={`h-full transition-all duration-1000 ${color} shadow-sm`} 
          style={{ width: `${(available / total) * 100}%` }}
        ></div>
      </div>
      <div className="mt-1.5 flex justify-between items-center text-[8px] font-bold text-gray-400 uppercase tracking-tight">
        <span>{total} Total</span>
        <span className={available > 0 ? 'text-green-600' : 'text-red-600'}>{available > 0 ? 'Available' : 'Full'}</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-sans text-gray-900">
      <Header />
      
      <main className="flex-grow container mx-auto px-4 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="mb-14 text-center">
            <h1 className="text-5xl font-black mb-3 uppercase tracking-tighter text-gray-900">Hospital Bed Availability</h1>
            <p className="text-gray-500 text-lg font-medium">Tracking critical resources in <span className="text-primary font-bold">{localStorage.getItem('userLocation') || 'Bhubaneswar'}</span></p>
          </div>

          <div className="relative max-w-3xl mx-auto mb-20">
            <div className="absolute inset-y-0 left-0 pl-8 flex items-center pointer-events-none">
              <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Search hospital name..."
              className="w-full py-6 pl-20 pr-8 bg-white border-0 rounded-[30px] shadow-2xl focus:ring-2 focus:ring-primary outline-none transition-all text-xl font-medium"
            />
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="relative scale-125">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-8 w-8 bg-primary/10 rounded-full animate-pulse"></div>
                </div>
              </div>
              <p className="mt-12 text-gray-400 font-black uppercase tracking-[0.3em] text-xs">Synchronizing Critical Care Data...</p>
            </div>
          ) : (
            <div className="space-y-12">
              {hospitals.length > 0 ? hospitals.map((hospital) => (
                <div key={hospital._id} className="bg-white rounded-[50px] shadow-xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-500 group">
                  <div className="flex flex-col lg:flex-row items-stretch">
                    <div className={`w-full lg:w-4 h-4 lg:h-auto shrink-0 ${hospital.beds.icu.available > 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    
                    <div className="flex-grow p-10 lg:p-12">
                      <div className="flex flex-col xl:flex-row items-start gap-12">
                        <div className="flex-grow min-w-0 w-full xl:w-1/3">
                          <div className="flex items-center gap-3 mb-5">
                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full border shadow-sm ${hospital.type === 'Government' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-purple-50 text-purple-600 border-purple-100'}`}>
                              {hospital.type}
                            </span>
                            <span className="flex items-center gap-2 text-[10px] font-black text-green-500 uppercase tracking-[0.2em] bg-green-50 px-4 py-1.5 rounded-full border border-green-100">
                              <span className="h-2 w-2 bg-green-500 rounded-full animate-ping"></span> Live Status
                            </span>
                          </div>
                          <h3 className="text-4xl font-black text-gray-900 group-hover:text-primary transition-colors leading-tight mb-4 truncate">{hospital.name}</h3>
                          <div className="flex flex-col gap-3 text-gray-500 font-bold text-sm">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-2xl bg-gray-50 flex items-center justify-center shrink-0 shadow-inner">
                                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                              </div>
                              <span className="truncate text-base">{hospital.address}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-2xl bg-gray-50 flex items-center justify-center shrink-0 shadow-inner">
                                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                              </div>
                              <span className="text-base">{hospital.phone}</span>
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 w-full xl:w-auto flex flex-wrap lg:flex-nowrap items-center gap-5">
                          <BedStat label="General" available={hospital.beds.general.available} total={hospital.beds.general.total} color="bg-blue-500" />
                          <BedStat label="ICU Beds" available={hospital.beds.icu.available} total={hospital.beds.icu.total} color="bg-orange-500" />
                          <BedStat label="Ventilator" available={hospital.beds.ventilator.available} total={hospital.beds.ventilator.total} color="bg-red-500" />
                        </div>

                        <div className="flex flex-row xl:flex-col gap-4 shrink-0 w-full xl:w-52">
                          <button 
                            onClick={() => initiateBooking(hospital)}
                            className="flex-1 px-6 py-5 bg-primary text-white rounded-[24px] font-black text-[11px] uppercase tracking-[0.2em] hover:bg-red-700 hover:scale-[1.03] transition-all shadow-xl shadow-red-200 flex items-center justify-center gap-3"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                            Book Bed
                          </button>
                          <button className="flex-1 px-6 py-5 bg-gray-900 text-white rounded-[24px] font-black text-[11px] uppercase tracking-[0.2em] hover:bg-black hover:scale-[1.03] transition-all shadow-xl shadow-gray-200 flex items-center justify-center gap-3">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                            Route
                          </button>
                        </div>
                      </div>

                      {/* Blood Bank Strip */}
                      {hospital.bloodBank && (
                         <div className="mt-10 pt-10 border-t border-gray-100">
                            <div className="flex items-center gap-3 mb-6">
                               <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
                                  <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" /></svg>
                               </div>
                               <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Blood Bank Inventory (Units)</span>
                            </div>
                            <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
                               {Object.entries(hospital.bloodBank).map(([group, units]) => (
                                  <div key={group} className={`p-3 rounded-2xl border text-center transition-all ${units > 0 ? 'bg-white border-red-100 shadow-sm' : 'bg-gray-50 border-transparent opacity-40'}`}>
                                     <p className="text-xs font-black text-primary mb-1">{group}</p>
                                     <p className="text-lg font-black text-gray-900 leading-none">{units}</p>
                                  </div>
                               ))}
                            </div>
                         </div>
                      )}
                    </div>
                  </div>
                </div>
              )) : (
                <div className="text-center py-24 bg-white rounded-[50px] border-2 border-dashed border-gray-200 max-w-3xl mx-auto shadow-inner">
                  <h3 className="text-3xl font-black text-gray-300 uppercase tracking-widest">No Facilities Found</h3>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setShowBookingModal(false)}></div>
          <div className="relative bg-white w-full max-w-xl rounded-[50px] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
             <div className="bg-primary p-10 text-white text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-2 opacity-70">Confirm Admission</p>
                <h2 className="text-3xl font-black uppercase tracking-tight">{selectedHospital?.name}</h2>
             </div>
             
             <div className="p-10">
                {bookingStep === 1 && (
                   <div className="space-y-6">
                      <p className="text-gray-500 font-bold text-center mb-4 uppercase tracking-widest text-xs">Patient Information</p>
                      <div className="space-y-4">
                         <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-4">Full Name</label>
                            <input 
                               type="text" 
                               value={patientInfo.name} 
                               onChange={(e) => setPatientInfo({...patientInfo, name: e.target.value})} 
                               placeholder="Patient Name" 
                               className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-primary outline-none font-bold"
                            />
                         </div>
                         <div className="grid grid-cols-2 gap-4">
                            <div>
                               <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-4">Age</label>
                               <input 
                                  type="number" 
                                  value={patientInfo.age} 
                                  onChange={(e) => setPatientInfo({...patientInfo, age: e.target.value})} 
                                  placeholder="Age" 
                                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-primary outline-none font-bold"
                               />
                            </div>
                            <div>
                               <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-4">Phone</label>
                               <input 
                                  type="text" 
                                  value={patientInfo.phone} 
                                  onChange={(e) => setPatientInfo({...patientInfo, phone: e.target.value})} 
                                  placeholder="Phone" 
                                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-primary outline-none font-bold"
                               />
                            </div>
                         </div>
                      </div>
                      <button 
                         disabled={!patientInfo.name || !patientInfo.age || !patientInfo.phone}
                         onClick={() => setBookingStep(2)}
                         className="w-full py-5 bg-primary text-white rounded-3xl font-black uppercase tracking-widest text-xs shadow-xl shadow-red-100 disabled:opacity-50"
                      >
                         Next: Select Bed
                      </button>
                   </div>
                )}

                {bookingStep === 2 && (
                   <div className="space-y-6">
                      <p className="text-gray-500 font-bold text-center mb-4 uppercase tracking-widest text-xs">Select Bed Category</p>
                      <div className="grid gap-4">
                         {['general', 'icu', 'ventilator'].map(type => (
                            <button 
                               key={type}
                               disabled={selectedHospital?.beds[type].available <= 0}
                               onClick={() => {
                                  setPatientInfo({...patientInfo, bedType: type});
                                  setBookingStep(3);
                               }}
                               className={`flex items-center justify-between p-6 rounded-[30px] border-2 transition-all group ${
                                  selectedHospital?.beds[type].available > 0 
                                  ? 'border-gray-100 hover:border-primary hover:bg-red-50' 
                                  : 'opacity-50 grayscale cursor-not-allowed border-transparent bg-gray-50'
                               }`}
                            >
                               <div className="text-left">
                                  <p className="font-black text-xl text-gray-900 uppercase tracking-tight">{type}</p>
                                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Available: {selectedHospital?.beds[type].available}</p>
                               </div>
                               <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${selectedHospital?.beds[type].available > 0 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-400'}`}>
                                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                               </div>
                            </button>
                         ))}
                      </div>
                      <button onClick={() => setBookingStep(1)} className="w-full text-xs font-black text-gray-300 uppercase tracking-widest hover:text-primary transition-colors">Back to Patient Info</button>
                   </div>
                )}

                {bookingStep === 3 && (
                   <div className="space-y-8">
                      <div className="bg-gray-50 p-8 rounded-[40px] border border-gray-100 space-y-4">
                         <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] text-center mb-4">Review Details</p>
                         <div className="grid grid-cols-2 gap-y-4">
                            <div>
                               <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Patient</p>
                               <p className="font-black text-gray-900">{patientInfo.name}</p>
                            </div>
                            <div>
                               <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Age</p>
                               <p className="font-black text-gray-900">{patientInfo.age} Yrs</p>
                            </div>
                            <div>
                               <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Phone</p>
                               <p className="font-black text-gray-900">{patientInfo.phone}</p>
                            </div>
                            <div>
                               <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Bed Type</p>
                               <p className="font-black text-primary uppercase">{patientInfo.bedType}</p>
                            </div>
                         </div>
                      </div>
                      <div className="space-y-4">
                         <button 
                            disabled={isBooking}
                            onClick={confirmBooking}
                            className="w-full py-5 bg-primary text-white rounded-3xl font-black uppercase tracking-widest text-xs shadow-xl shadow-red-100 disabled:opacity-50 flex items-center justify-center gap-3"
                         >
                            {isBooking ? (
                               <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                            ) : null}
                            Confirm & Book Bed
                         </button>
                         <button onClick={() => setBookingStep(2)} className="w-full text-xs font-black text-gray-300 uppercase tracking-widest hover:text-primary transition-colors">Change Bed Category</button>
                      </div>
                   </div>
                )}

                <button 
                  onClick={() => setShowBookingModal(false)}
                  className="w-full mt-8 py-4 text-gray-400 font-black uppercase tracking-widest text-[10px] hover:text-gray-600 transition-colors"
                >
                  Cancel Admission
                </button>
             </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}

export default HospitalSearch
