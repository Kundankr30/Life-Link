import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const Login = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null);
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [existingHospitals, setExistingHospitals] = useState([]);
  
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', password: '',
    disease: '', address: '', bloodGroup: '', sex: '', dob: '', isDonor: false,
    hospitalName: '', hospitalId: '', hospitalLocation: '' // For Admin
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedRole === 'admin') {
      fetch('http://localhost:5000/api/hospitals')
        .then(res => res.json())
        .then(data => setExistingHospitals(data))
        .catch(err => console.error(err));
    }
  }, [selectedRole]);

  const { name, phone, email, password, disease, address, bloodGroup, sex, dob, isDonor, hospitalName, hospitalId, hospitalLocation } = formData;
  const onChange = e => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const resetForm = () => {
    setFormData({
      name: '', phone: '', email: '', password: '',
      disease: '', address: '', bloodGroup: '', sex: '', dob: '', isDonor: false,
      hospitalName: '', hospitalId: '', hospitalLocation: ''
    });
    setError('');
    setShowPassword(false);
  };

  const onRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, role: selectedRole })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || 'Registration failed');
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      if (data.user.role === 'admin') navigate('/admin');
      else navigate('/');
    } catch (err) { 
      setError(err.message); 
    } finally { 
      setLoading(false); 
    }
  };

  const onLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const body = { 
        password, 
        role: selectedRole,
        phone: selectedRole === 'patient' ? phone : undefined,
        hospitalId: selectedRole === 'admin' ? hospitalId : undefined
      };
      
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      if (data.user.role === 'admin') navigate('/admin');
      else navigate('/');
    } catch (err) { 
      setError(err.message); 
    } finally { 
      setLoading(false); 
    }
  };

  if (!selectedRole) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="mb-12 text-center">
          <div className="flex items-center gap-3 justify-center mb-4 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center rotate-3 shadow-lg text-white font-bold">LL</div>
            <span className="text-3xl font-bold tracking-tight text-gray-900">LifeLink</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Welcome to LifeLink</h2>
          <p className="text-gray-600 mt-2">Please select your role to continue</p>
        </div>
        <div className="grid md:grid-cols-2 gap-8 w-full max-w-4xl">
          <div onClick={() => setSelectedRole('patient')} className="bg-white p-10 rounded-[40px] shadow-xl hover:shadow-2xl transition-all cursor-pointer flex flex-col items-center text-center group border-2 border-transparent hover:border-blue-500/20">
            <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
               <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-3 uppercase tracking-tight">Patient</h3>
            <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Find & Book Beds</p>
            <button className="bg-blue-600 text-white font-black py-4 px-10 rounded-full w-full mt-8 uppercase tracking-widest text-xs shadow-lg shadow-blue-100">Continue as Patient</button>
          </div>
          <div onClick={() => setSelectedRole('admin')} className="bg-white p-10 rounded-[40px] shadow-xl hover:shadow-2xl transition-all cursor-pointer flex flex-col items-center text-center group border-2 border-transparent hover:border-primary/20">
            <div className="w-20 h-20 bg-red-50 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
               <svg className="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-3 uppercase tracking-tight">Admin</h3>
            <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Manage Hospital Beds</p>
            <button className="bg-primary text-white font-black py-4 px-10 rounded-full w-full mt-8 uppercase tracking-widest text-xs shadow-lg shadow-red-100">Continue as Admin</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 py-12">
      <div className="w-full max-w-2xl bg-white p-12 rounded-[50px] shadow-2xl border border-gray-100">
        <h2 className="text-4xl font-black text-center mb-2 uppercase tracking-tighter text-gray-900">
           {selectedRole} {isLogin ? 'Login' : 'Sign Up'}
        </h2>
        <p className="text-center text-gray-400 font-bold uppercase tracking-widest text-[10px] mb-10">Access your {selectedRole} terminal</p>

        {error && <div className="mb-8 p-5 bg-red-50 text-red-600 border border-red-100 rounded-[25px] text-sm text-center font-black uppercase tracking-widest">{error}</div>}

        {isLogin ? (
          <form className="space-y-8" onSubmit={onLogin} autoComplete="off">
            <div>
              <label className="block text-[10px] font-black text-gray-400 mb-3 uppercase tracking-[0.3em]">
                {selectedRole === 'admin' ? 'Authorized Hospital ID' : 'Mobile Number'}
              </label>
              <input 
                type="text" 
                name={selectedRole === 'admin' ? 'hospitalId' : 'phone'} 
                value={selectedRole === 'admin' ? hospitalId : phone} 
                onChange={onChange} 
                required 
                placeholder={selectedRole === 'admin' ? "e.g. AIIMS001" : "Enter Phone"}
                className="w-full px-8 py-5 rounded-[24px] bg-gray-50 border-0 focus:ring-2 focus:ring-primary outline-none transition-all font-black text-lg placeholder:text-gray-300" 
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 mb-3 uppercase tracking-[0.3em]">Secure Password</label>
              <div className="relative">
                <input 
                   type={showPassword ? "text" : "password"} 
                   name="password" 
                   value={password} 
                   onChange={onChange} 
                   required 
                   placeholder="••••••••"
                   className="w-full px-8 py-5 rounded-[24px] bg-gray-50 border-0 focus:ring-2 focus:ring-primary outline-none transition-all font-black text-lg placeholder:text-gray-300" 
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-300 hover:text-primary transition-colors">
                  {showPassword ? (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  ) : (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" /></svg>
                  )}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className={`w-full py-6 rounded-[24px] font-black text-white shadow-2xl transition-all uppercase tracking-[0.2em] text-xs mt-4 ${selectedRole === 'admin' ? 'bg-primary hover:bg-red-700 shadow-red-100' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-100'}`}>
              {loading ? 'Verifying Credentials...' : 'Authenticate'}
            </button>
          </form>
        ) : (
          <form onSubmit={onRegister} className="grid gap-8">
            {selectedRole === 'admin' ? (
              <>
                <div className="bg-gray-50 p-8 rounded-[35px] border border-gray-100 mb-2">
                   <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-6">Hospital Selection</p>
                   <select 
                      name="hospitalId" 
                      value={hospitalId} 
                      onChange={(e) => {
                         const selected = existingHospitals.find(h => h.hospitalId === e.target.value);
                         setFormData({
                            ...formData,
                            hospitalId: e.target.value,
                            hospitalName: selected ? selected.name : '',
                            hospitalLocation: selected ? selected.address : ''
                         });
                      }}
                      className="w-full px-6 py-4 rounded-2xl bg-white border-2 border-gray-100 focus:border-primary outline-none transition-all font-bold text-gray-700 mb-4"
                   >
                      <option value="">Select Existing Hospital</option>
                      {existingHospitals.map(h => (
                         <option key={h.hospitalId} value={h.hospitalId}>{h.name} ({h.hospitalId})</option>
                      ))}
                      <option value="NEW">Add New Hospital...</option>
                   </select>

                   {(hospitalId === 'NEW' || !hospitalId) && (
                      <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                         <input type="text" name="hospitalId" value={hospitalId === 'NEW' ? '' : hospitalId} onChange={onChange} placeholder="New Hospital ID (e.g. HOSP01)" className="w-full px-6 py-4 rounded-2xl bg-white border-2 border-gray-100 focus:border-primary outline-none font-bold" />
                         <input type="text" name="hospitalName" value={hospitalName} onChange={onChange} placeholder="Hospital Name" className="w-full px-6 py-4 rounded-2xl bg-white border-2 border-gray-100 focus:border-primary outline-none font-bold" />
                         <input type="text" name="hospitalLocation" value={hospitalLocation} onChange={onChange} placeholder="Hospital Area/Location" className="w-full px-6 py-4 rounded-2xl bg-white border-2 border-gray-100 focus:border-primary outline-none font-bold" />
                      </div>
                   )}
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 mb-3 uppercase tracking-[0.3em]">Admin Name</label>
                    <input type="text" name="name" value={name} onChange={onChange} required placeholder="Your Full Name" className="w-full px-8 py-5 rounded-[24px] bg-gray-50 border-0 focus:ring-2 focus:ring-primary outline-none transition-all font-black text-lg placeholder:text-gray-300" />
                  </div>
                  <div className="p-5 bg-blue-50 border border-blue-100 rounded-[25px]">
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest text-center">
                      Note: Your password will be automatically set to your Hospital ID for initial login.
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                 <div className="md:col-span-2">
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">Full Legal Name</label>
                    <input type="text" name="name" value={name} onChange={onChange} required className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-0 font-bold outline-none focus:ring-2 focus:ring-blue-500" />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">Mobile Number</label>
                    <input type="text" name="phone" value={phone} onChange={onChange} required className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-0 font-bold outline-none focus:ring-2 focus:ring-blue-500" />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">Secure Password</label>
                    <input type="password" name="password" value={password} onChange={onChange} required className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-0 font-bold outline-none focus:ring-2 focus:ring-blue-500" />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">Blood Group</label>
                    <select name="bloodGroup" value={bloodGroup} onChange={onChange} className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-0 font-bold outline-none focus:ring-2 focus:ring-blue-500">
                       <option value="">Select Group</option>
                       {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                    </select>
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">Gender</label>
                    <select name="sex" value={sex} onChange={onChange} className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-0 font-bold outline-none focus:ring-2 focus:ring-blue-500">
                       <option value="">Select</option>
                       <option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
                    </select>
                 </div>
              </div>
            )}
            
            <button type="submit" disabled={loading} className={`w-full py-6 rounded-[24px] font-black text-white shadow-2xl transition-all uppercase tracking-[0.2em] text-xs mt-4 ${selectedRole === 'admin' ? 'bg-primary hover:bg-red-700 shadow-red-100' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-100'}`}>
               {loading ? 'Initializing Profile...' : 'Complete Registration'}
            </button>
          </form>
        )}

        <div className="mt-12 text-center space-y-4 border-t pt-8 border-gray-100">
          <button onClick={() => { setIsLogin(!isLogin); resetForm(); }} className="text-primary font-black uppercase tracking-widest text-[11px] hover:underline transition-all">
            {isLogin ? "Join LifeLink Ecosystem? Register Now" : "Already an authorized member? Sign In"}
          </button>
          <br />
          <button onClick={() => { setSelectedRole(null); resetForm(); }} className="text-gray-300 font-bold text-[10px] uppercase tracking-widest hover:text-gray-900 transition-colors flex items-center gap-2 justify-center mx-auto">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Change Access Role
          </button>
        </div>
      </div>
    </div>
  )
}

export default Login
