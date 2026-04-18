import React, { useState, useEffect } from 'react'

const LocationSelector = ({ isCompact = false }) => {
  const [location, setLocation] = useState('Bhubaneswar')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isAutoDetected, setIsAutoDetected] = useState(false)

  const fetchLocation = async (latitude, longitude) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
      )
      const data = await response.json()
      const a = data.address;
      if (!a) throw new Error('No address found');

      const city = a.city || a.town || a.village || a.hamlet || a.municipality || a.county;
      const district = a.suburb || a.neighbourhood || a.city_district || a.district || a.residential;
      
      let displayParts = [];
      if (district) displayParts.push(district);
      if (city) displayParts.push(city);
      
      let finalLocation = displayParts.length > 0 ? displayParts.join(', ') : (a.state || 'Bhubaneswar');
      
      setIsAutoDetected(true);
      setLocation(finalLocation);
      localStorage.setItem('userLocation', finalLocation);
      setTimeout(() => setIsAutoDetected(false), 3000);
    } catch (err) {
      setError('Detection failed')
    } finally {
      setLoading(false)
    }
  }

  const handleAutoFetch = (e) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Unsupported')
      setLoading(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchLocation(position.coords.latitude, position.coords.longitude)
      },
      (err) => {
        setError(err.code === 1 ? 'Denied' : 'Failed')
        setLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }

  useEffect(() => {
    // Override whatever was there and force Bhubaneswar on mount
    const forcedDefault = 'Bhubaneswar';
    localStorage.setItem('userLocation', forcedDefault);
    setLocation(forcedDefault);
  }, []);

  if (isCompact) {
    return (
      <div className="flex flex-col relative group/loc">
        <button 
          onClick={handleAutoFetch}
          disabled={loading}
          className={`relative flex items-center rounded-full px-5 py-2.5 border transition-all min-w-[200px] md:min-w-[250px] shadow-sm ${
            isAutoDetected ? 'bg-green-50 border-green-200' : 'bg-gray-100 border-gray-200 hover:bg-white hover:border-primary/30'
          }`}
        >
          <svg className={`w-5 h-5 mr-3 flex-shrink-0 transition-colors ${isAutoDetected ? 'text-green-500' : 'text-primary'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="text-sm font-bold truncate flex-grow text-left text-gray-700">
            {loading ? 'Detecting...' : location}
          </span>
          {loading ? (
            <svg className="animate-spin h-4 w-4 ml-2 text-primary" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg className="w-4 h-4 ml-2 text-gray-400 group-hover/loc:text-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          )}
        </button>
        {error && <span className="text-[10px] text-red-500 absolute -bottom-4 px-3 font-bold bg-white/80 rounded shadow-sm">{error}</span>}
      </div>
    )
  }

  return (
    <div className="w-full max-w-xl mx-auto mb-8">
      <button
        onClick={handleAutoFetch}
        disabled={loading}
        className={`w-full flex items-center justify-between bg-white/10 backdrop-blur-md border py-4 px-6 rounded-2xl transition-all ${
          isAutoDetected ? 'border-green-400/50' : 'border-white/20 hover:bg-white/20'
        }`}
      >
        <div className="flex items-center gap-4 min-w-0">
          <svg className={`w-6 h-6 transition-colors ${isAutoDetected ? 'text-green-400' : 'text-primary'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="text-lg font-semibold truncate text-white">
            {loading ? 'Detecting your location...' : location}
          </span>
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
          {loading ? (
            <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-lg">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span className="text-xs text-white font-bold uppercase tracking-tight">Detect</span>
            </div>
          )}
        </div>
      </button>
      
      {error && <p className="text-red-400 text-sm mt-2 flex items-center gap-2 animate-pulse"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>{error}</p>}
    </div>
  )
}

export default LocationSelector
