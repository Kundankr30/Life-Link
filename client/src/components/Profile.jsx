import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsLoginEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: '', email: '', disease: '', address: '', bloodGroup: '', sex: '', dob: '', isDonor: false
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [navigate]);

  const fetchProfile = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    try {
      const res = await fetch('http://127.0.0.1:5000/api/auth/profile', {
        headers: { 'x-auth-token': token }
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data);
        setEditFormData({
          name: data.name || '',
          email: data.email || '',
          disease: data.disease || '',
          address: data.address || '',
          bloodGroup: data.bloodGroup || '',
          sex: data.sex || '',
          dob: data.dob ? data.dob.split('T')[0] : '',
          isDonor: data.isDonor || false
        });
      } else {
        localStorage.removeItem('token');
        navigate('/login');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setEditFormData({ ...editFormData, [e.target.name]: value });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://127.0.0.1:5000/api/auth/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'x-auth-token': token 
        },
        body: JSON.stringify(editFormData)
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data);
        setIsLoginEditing(false);
        localStorage.setItem('user', JSON.stringify(data));
        alert('Profile updated successfully!');
      } else {
        alert(data.msg || 'Update failed');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Profile Header */}
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-8">
            <div className={`h-32 ${user.role === 'admin' ? 'bg-primary' : 'bg-blue-600'}`}></div>
            <div className="px-8 pb-8">
              <div className="relative flex justify-between items-end -mt-12 mb-6">
                <div className="w-24 h-24 bg-white rounded-2xl shadow-lg flex items-center justify-center text-3xl font-bold border-4 border-white overflow-hidden">
                  <div className={`w-full h-full flex items-center justify-center text-white ${user.role === 'admin' ? 'bg-primary' : 'bg-blue-600'}`}>
                    {(user.name.charAt(0) + (user.name.split(' ').length > 1 ? user.name.split(' ').pop().charAt(0) : '')).toUpperCase()}
                  </div>
                </div>
                <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${user.role === 'admin' ? 'bg-red-100 text-primary' : 'bg-blue-100 text-blue-600'}`}>
                  {user.role}
                </span>
              </div>
              <h1 className="text-3xl font-bold">{user.name}</h1>
              <p className="text-gray-500 flex items-center gap-2 mt-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                {user.phone}
              </p>
            </div>
          </div>

          {isEditing ? (
            /* EDIT MODE */
            <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl shadow-lg p-8 space-y-6">
              <h2 className="text-2xl font-bold mb-6">Edit Profile</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Full Name</label>
                  <input type="text" name="name" value={editFormData.name} onChange={handleEditChange} required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Email</label>
                  <input type="email" name="email" value={editFormData.email} onChange={handleEditChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Blood Group</label>
                  <select name="bloodGroup" value={editFormData.bloodGroup} onChange={handleEditChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary">
                    <option value="">Select</option>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Gender</label>
                  <select name="sex" value={editFormData.sex} onChange={handleEditChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary">
                    <option value="">Select</option>
                    <option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Date of Birth</label>
                  <input type="date" name="dob" value={editFormData.dob} onChange={handleEditChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Diseases</label>
                  <input type="text" name="disease" value={editFormData.disease} onChange={handleEditChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary" placeholder="None" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Address</label>
                  <textarea name="address" value={editFormData.address} onChange={handleEditChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary h-24" />
                </div>
                <div className="flex items-center gap-3 md:col-span-2 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <input
                    type="checkbox"
                    id="isDonor"
                    name="isDonor"
                    checked={editFormData.isDonor}
                    onChange={handleEditChange}
                    className="w-5 h-5 text-primary rounded border-gray-300 focus:ring-primary cursor-pointer"
                  />
                  <div>
                    <label htmlFor="isDonor" className="text-sm font-bold text-gray-700 uppercase tracking-wide cursor-pointer">Available for Blood Donation</label>
                    <p className="text-xs text-gray-500 mt-0.5">Your contact info will be visible to people searching for blood.</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="submit" disabled={saving} className="px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-red-700 transition-all">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" onClick={() => setIsLoginEditing(false)} className="px-8 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-all">
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            /* VIEW MODE */
            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-8">
                <div className="bg-white rounded-3xl shadow-lg p-8">
                  <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    Detailed Information
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Email</p>
                      <p className="font-medium">{user.email || 'Not Provided'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Birthday</p>
                      <p className="font-medium">{user.dob ? new Date(user.dob).toLocaleDateString() : 'Not Provided'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Gender</p>
                      <p className="font-medium">{user.sex || 'Not Provided'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Blood Group</p>
                      <p className="text-primary font-bold text-lg">{user.bloodGroup || 'Not Provided'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Donor Status</p>
                      <p className={`font-bold ${user.isDonor ? 'text-green-600' : 'text-gray-500'}`}>
                        {user.isDonor ? 'Verified Donor' : 'Not Registered'}
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Address</p>
                      <p className="font-medium leading-relaxed">{user.address || 'No address added'}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-3xl shadow-lg p-8">
                  <h2 className="text-xl font-bold mb-6 text-red-600">Medical Conditions</h2>
                  <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
                    <p className="text-red-800 font-medium">
                      {user.disease || 'No reported diseases or chronic conditions.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div className="bg-white rounded-3xl shadow-lg p-8 text-center">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${user.isDonor ? 'bg-green-50 text-green-500' : 'bg-gray-50 text-gray-400'}`}>
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <h3 className="font-bold mb-1">{user.isDonor ? 'Verified Donor' : 'Not a Donor'}</h3>
                  <p className="text-sm text-gray-500 mb-6">Member since {new Date(user.createdAt).getFullYear()}</p>
                  <button 
                    onClick={() => setIsLoginEditing(true)}
                    className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-colors"
                  >
                    Edit Profile
                  </button>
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

export default Profile
