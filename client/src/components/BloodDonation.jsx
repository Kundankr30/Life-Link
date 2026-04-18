import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const BloodDonation = () => {
  const navigate = useNavigate();
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showDonateModal, setShowDonateModal] = useState(false);
  const [searchParams, setSearchParams] = useState({ bloodGroup: '', address: '' });
  const [donorResults, setDonorResults] = useState([]);
  const [hospitalResults, setHospitalResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Donation Appointment State
  const [allHospitals, setAllHospitals] = useState([]);
  const [donationData, setDonationData] = useState({
    hospitalId: '',
    bloodGroup: '',
    date: '',
    timeSlot: '',
    name: '',
    phone: ''
  });
  const [donateStep, setDonateStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (showSearchModal) {
      const globalLocation = localStorage.getItem('userLocation') || 'Bhubaneswar';
      setSearchParams(prev => ({ ...prev, address: globalLocation }));
    }
  }, [showSearchModal]);

  useEffect(() => {
    if (showDonateModal) {
      fetch('http://localhost:5000/api/hospitals')
        .then(res => res.json())
        .then(data => setAllHospitals(data))
        .catch(err => console.error(err));
      
      const user = JSON.parse(localStorage.getItem('user'));
      if (user) {
        // ONLY pre-fill if it's a patient. Admins should have empty fields to fill manually.
        setDonationData(prev => ({
          ...prev,
          name: user.role === 'patient' ? user.name : '',
          phone: user.role === 'patient' ? user.phone : '',
          bloodGroup: user.bloodGroup || ''
        }));
      }
    }
  }, [showDonateModal]);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const query = new URLSearchParams(searchParams).toString();
      const res = await fetch(`http://localhost:5000/api/blood/search?${query}`);
      const data = await res.json();
      setDonorResults(data.donors || []);
      setHospitalResults(data.hospitals || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDonateSubmit = async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
       navigate('/login');
       return;
    }
    
    setIsSubmitting(true);
    try {
       const res = await fetch('http://localhost:5000/api/blood/appointment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
             userId: user._id || user.id,
             hospitalId: donationData.hospitalId,
             donorName: donationData.name,
             donorPhone: donationData.phone,
             bloodGroup: donationData.bloodGroup,
             appointmentDate: donationData.date,
             timeSlot: donationData.timeSlot
          })
       });
       if (res.ok) {
          alert('Donation appointment scheduled successfully!');
          setShowDonateModal(false);
          setDonateStep(1);
       } else {
          const err = await res.json();
          alert(err.msg || 'Failed to schedule appointment');
       }
    } catch (err) {
       console.error(err);
       alert('Network error');
    } finally {
       setIsSubmitting(false);
    }
  };

  const timeSlots = [
    "09:00 AM - 10:00 AM",
    "10:00 AM - 11:00 AM",
    "11:00 AM - 12:00 PM",
    "12:00 PM - 01:00 PM",
    "02:00 PM - 03:00 PM",
    "03:00 PM - 04:00 PM",
    "04:00 PM - 05:00 PM"
  ];

  const handleDonateClick = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
    } else {
      setShowDonateModal(true);
    }
  };

  return (
    <section
      id="donate"
      className="relative py-16 bg-cover bg-center bg-no-repeat overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(229, 57, 70, 0.9), rgba(229, 57, 70, 0.95)), url('https://images.unsplash.com/photo-1536856780206-df94add3294d?w=1920&q=80')`
      }}
    >
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left side - Image */}
          <div className="hidden md:block">
            <div className="relative group">
              <div className="absolute -inset-4 bg-white/20 rounded-3xl blur-xl group-hover:bg-white/30 transition-all duration-500"></div>
              <img
                src="https://images.unsplash.com/photo-1615461066841-6116e61058f4?w=800&q=80"
                alt="Blood Donation"
                className="relative rounded-2xl shadow-2xl w-full h-[450px] object-cover transform transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </div>
          </div>

          {/* Right side - Content */}
          <div className="text-white">
            <span className="inline-block px-4 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-widest mb-4">
              Let's Donate
            </span>
            <h2 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
              Your Blood Donation Matters
            </h2>
            <p className="text-lg mb-6 text-red-50 leading-relaxed">
              Every donation can save up to 3 lives. Join our community of heroes who give the gift of life to those in need.
            </p>

            {/* How to Donate Steps */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 mb-8 border border-white/10">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                How to Donate
              </h3>
              <div className="space-y-4">
                {[
                  { step: 1, text: "Register yourself as a donor" },
                  { step: 2, text: "Check your eligibility criteria" },
                  { step: 3, text: "Visit the nearest blood bank" },
                  { step: 4, text: "Complete the donation process" }
                ].map((item) => (
                  <div key={item.step} className="flex items-center gap-4 group">
                    <div className="w-8 h-8 bg-white text-primary rounded-full flex items-center justify-center font-bold text-sm shadow-lg transform transition-transform group-hover:scale-110">
                      {item.step}
                    </div>
                    <p className="text-base font-medium group-hover:translate-x-1 transition-transform">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={handleDonateClick}
                className="bg-white text-primary hover:bg-gray-100 font-bold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105 shadow-xl text-center text-sm"
              >
                Donate Blood
              </button>
              <button 
                onClick={() => setShowSearchModal(true)}
                className="bg-transparent hover:bg-white text-white hover:text-primary font-bold py-3 px-8 rounded-full border-2 border-white transition-all duration-300 transform hover:scale-105 text-center text-sm"
              >
                Search Blood
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search Modal */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-8 border-b flex justify-between items-center bg-primary text-white">
               <div>
                  <h2 className="text-3xl font-black uppercase tracking-tight leading-none">LifeLink Blood Search</h2>
                  <p className="text-red-100 text-xs font-bold uppercase tracking-widest mt-2">Connecting donors and blood banks</p>
               </div>
              <button 
                onClick={() => { setShowSearchModal(false); setSearched(false); setDonorResults([]); setHospitalResults([]); }}
                className="p-3 hover:bg-white/20 rounded-2xl transition-colors shadow-lg"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-8 overflow-y-auto custom-scrollbar">
              <form onSubmit={handleSearch} className="grid md:grid-cols-3 gap-6 mb-10 bg-gray-50 p-6 rounded-[30px] border border-gray-100">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 mb-3 uppercase tracking-[0.2em] ml-2">Blood Group</label>
                  <select 
                    value={searchParams.bloodGroup}
                    onChange={(e) => setSearchParams({ ...searchParams, bloodGroup: e.target.value })}
                    className="w-full px-6 py-4 rounded-2xl bg-white border-2 border-transparent focus:border-primary outline-none font-bold transition-all shadow-sm"
                    required
                  >
                    <option value="">Select Group</option>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 mb-3 uppercase tracking-[0.2em] ml-2">Location / City</label>
                  <input 
                    type="text"
                    value={searchParams.address}
                    onChange={(e) => setSearchParams({ ...searchParams, address: e.target.value })}
                    placeholder="e.g. Bhubaneswar"
                    className="w-full px-6 py-4 rounded-2xl bg-white border-2 border-transparent focus:border-primary outline-none font-bold transition-all shadow-sm"
                  />
                </div>
                <div className="flex items-end">
                  <button 
                    type="submit"
                    disabled={loading}
                    className="w-full bg-primary text-white font-black py-4 px-6 rounded-2xl hover:bg-red-700 transition-all flex items-center justify-center gap-3 shadow-xl shadow-red-100 uppercase tracking-widest text-xs"
                  >
                    {loading ? (
                       <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        Search Database
                      </>
                    )}
                  </button>
                </div>
              </form>

              {searched && (
                <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  {/* Hospital Blood Banks Section */}
                  <div>
                    <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight mb-6 flex items-center gap-3">
                      <div className="w-2 h-6 bg-red-600 rounded-full"></div> Hospital Blood Banks
                      <span className="text-xs font-bold text-gray-400 normal-case tracking-normal">({hospitalResults.length} facilities)</span>
                    </h3>
                    {hospitalResults.length > 0 ? (
                       <div className="grid md:grid-cols-2 gap-4">
                          {hospitalResults.map(h => (
                             <div key={h._id} className="bg-white p-6 rounded-[30px] border border-gray-100 flex items-start gap-5 hover:shadow-xl transition-all group">
                                <div className="w-14 h-14 bg-red-50 text-primary rounded-2xl flex items-center justify-center font-black text-xl shrink-0 group-hover:bg-primary group-hover:text-white transition-all">
                                   {searchParams.bloodGroup || 'H'}
                                </div>
                                <div className="flex-grow">
                                   <h4 className="font-black text-gray-900 uppercase tracking-tight">{h.name}</h4>
                                   <p className="text-xs text-gray-500 font-bold mt-1 line-clamp-1">{h.address}</p>
                                   <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-4">
                                      <div className="flex flex-col">
                                         <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Available Units</span>
                                         <span className="text-xl font-black text-red-600">{h.bloodBank?.[searchParams.bloodGroup] || 0} Units</span>
                                      </div>
                                      <a href={`tel:${h.phone}`} className="p-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-colors">
                                         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                      </a>
                                   </div>
                                </div>
                             </div>
                          ))}
                       </div>
                    ) : (
                       <div className="bg-gray-50 rounded-3xl py-10 text-center border-2 border-dashed border-gray-200">
                          <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">No blood bank inventory matching criteria</p>
                       </div>
                    )}
                  </div>

                  {/* Individual Donors Section */}
                  <div>
                    <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight mb-6 flex items-center gap-3">
                      <div className="w-2 h-6 bg-blue-600 rounded-full"></div> Registered Donors
                      <span className="text-xs font-bold text-gray-400 normal-case tracking-normal">({donorResults.length} heroes found)</span>
                    </h3>
                    {donorResults.length > 0 ? (
                      <div className="grid md:grid-cols-2 gap-4">
                        {donorResults.map((donor) => (
                          <div key={donor.phone} className="bg-white p-6 rounded-[30px] border border-gray-100 flex items-start gap-5 hover:shadow-xl transition-all group">
                            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-black text-xl shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-all">
                              {donor.bloodGroup}
                            </div>
                            <div className="flex-grow">
                              <h4 className="font-black text-gray-900 uppercase tracking-tight">{donor.name}</h4>
                              <p className="text-xs text-gray-500 font-bold flex items-center gap-1 mt-1">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                </svg>
                                {donor.address || 'Location not specified'}
                              </p>
                              <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-4">
                                 <span className="text-[10px] font-black text-green-500 uppercase tracking-widest bg-green-50 px-3 py-1 rounded-full border border-green-100">Verified Donor</span>
                                 <a href={`tel:${donor.phone}`} className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                 </a>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-gray-50 rounded-[40px] border-2 border-dashed border-gray-200">
                        <div className="w-16 h-16 bg-white rounded-2xl shadow-lg flex items-center justify-center mx-auto mb-4 text-gray-200">
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9.172 9.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">No individual donors found in this area</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DONATE MODAL */}
      {showDonateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in duration-300">
             <div className="bg-primary p-10 text-white text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-2 opacity-70">Schedule Donation</p>
                <h2 className="text-3xl font-black uppercase tracking-tight">Become a Hero</h2>
             </div>
             
             <div className="p-10">
                {donateStep === 1 && (
                   <div className="space-y-6">
                      <p className="text-gray-500 font-bold text-center mb-4 uppercase tracking-widest text-xs">Step 1: Donor Information</p>
                      <div className="space-y-4">
                         <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-4">Full Name</label>
                            <input 
                               type="text" 
                               value={donationData.name} 
                               onChange={(e) => setDonationData({...donationData, name: e.target.value})} 
                               className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-primary outline-none font-bold"
                            />
                         </div>
                         <div className="grid grid-cols-2 gap-4">
                            <div>
                               <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-4">Phone</label>
                               <input 
                                  type="text" 
                                  value={donationData.phone} 
                                  onChange={(e) => setDonationData({...donationData, phone: e.target.value})} 
                                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-primary outline-none font-bold"
                               />
                            </div>
                            <div>
                               <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-4">Blood Group</label>
                               <select 
                                  value={donationData.bloodGroup} 
                                  onChange={(e) => setDonationData({...donationData, bloodGroup: e.target.value})} 
                                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-primary outline-none font-bold"
                               >
                                  <option value="">Select</option>
                                  {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                               </select>
                            </div>
                         </div>
                      </div>
                      <button 
                         disabled={!donationData.name || !donationData.phone || !donationData.bloodGroup}
                         onClick={() => setDonateStep(2)}
                         className="w-full py-5 bg-primary text-white rounded-3xl font-black uppercase tracking-widest text-xs shadow-xl shadow-red-100"
                      >
                         Next: Select Hospital
                      </button>
                   </div>
                )}

                {donateStep === 2 && (
                   <div className="space-y-6">
                      <p className="text-gray-500 font-bold text-center mb-4 uppercase tracking-widest text-xs">Step 2: Choose Facility</p>
                      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                         {allHospitals.map(h => (
                            <button 
                               key={h._id}
                               onClick={() => {
                                  setDonationData({...donationData, hospitalId: h._id, hospitalName: h.name});
                                  setDonateStep(3);
                               }}
                               className={`w-full flex items-center justify-between p-5 rounded-[25px] border-2 transition-all ${
                                  donationData.hospitalId === h._id ? 'border-primary bg-red-50' : 'border-gray-50 hover:border-primary/30'
                               }`}
                            >
                               <div className="text-left">
                                  <p className="font-black text-gray-900 uppercase tracking-tight">{h.name}</p>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{h.address}</p>
                               </div>
                               <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                            </button>
                         ))}
                      </div>
                      <button onClick={() => setDonateStep(1)} className="w-full text-xs font-black text-gray-300 uppercase tracking-widest hover:text-primary transition-colors">Back to Donor Info</button>
                   </div>
                )}

                {donateStep === 3 && (
                   <div className="space-y-6">
                      <p className="text-gray-500 font-bold text-center mb-4 uppercase tracking-widest text-xs">Step 3: Pick Time Slot</p>
                      <div className="space-y-4">
                         <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-4">Preferred Date</label>
                            <input 
                               type="date" 
                               value={donationData.date} 
                               onChange={(e) => setDonationData({...donationData, date: e.target.value})} 
                               className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-primary outline-none font-bold"
                               min={new Date().toISOString().split('T')[0]}
                            />
                         </div>
                         <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-4">Available Slots</label>
                            <div className="grid grid-cols-2 gap-3">
                               {timeSlots.map(slot => (
                                  <button 
                                     key={slot}
                                     onClick={() => setDonationData({...donationData, timeSlot: slot})}
                                     className={`py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${
                                        donationData.timeSlot === slot ? 'bg-primary text-white border-primary shadow-lg' : 'bg-white text-gray-400 border-gray-100 hover:border-primary/30'
                                     }`}
                                  >
                                     {slot}
                                  </button>
                               ))}
                            </div>
                         </div>
                      </div>
                      <div className="flex gap-4">
                         <button onClick={() => setDonateStep(2)} className="flex-1 py-4 bg-gray-50 text-gray-400 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-gray-100 transition-all">Back</button>
                         <button 
                            disabled={!donationData.date || !donationData.timeSlot}
                            onClick={() => setDonateStep(4)}
                            className="flex-[2] py-4 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-red-100"
                         >
                            Final Review
                         </button>
                      </div>
                   </div>
                )}

                {donateStep === 4 && (
                   <div className="space-y-8">
                      <div className="bg-gray-50 p-8 rounded-[40px] border border-gray-100 space-y-4">
                         <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] text-center mb-4">Confirm Appointment</p>
                         <div className="grid grid-cols-2 gap-y-6">
                            <div>
                               <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Facility</p>
                               <p className="font-black text-gray-900">{donationData.hospitalName}</p>
                            </div>
                            <div>
                               <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Group</p>
                               <p className="font-black text-red-600 text-xl">{donationData.bloodGroup}</p>
                            </div>
                            <div>
                               <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Date</p>
                               <p className="font-black text-gray-900">{donationData.date}</p>
                            </div>
                            <div>
                               <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Time Slot</p>
                               <p className="font-black text-gray-900">{donationData.timeSlot}</p>
                            </div>
                         </div>
                      </div>
                      <div className="space-y-4">
                         <button 
                            disabled={isSubmitting}
                            onClick={handleDonateSubmit}
                            className="w-full py-6 bg-primary text-white rounded-[30px] font-black uppercase tracking-widest text-xs shadow-2xl shadow-red-100 flex items-center justify-center gap-3"
                         >
                            {isSubmitting ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : 'Confirm Donation Schedule'}
                         </button>
                         <button onClick={() => setDonateStep(3)} className="w-full text-[10px] font-black text-gray-300 uppercase tracking-widest hover:text-primary transition-colors">Change Time or Date</button>
                      </div>
                   </div>
                )}

                <button 
                  onClick={() => { setShowDonateModal(false); setDonateStep(1); }}
                  className="w-full mt-8 py-4 text-gray-400 font-black uppercase tracking-widest text-[10px] hover:text-gray-600 transition-colors"
                >
                  Cancel Scheduling
                </button>
             </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default BloodDonation
