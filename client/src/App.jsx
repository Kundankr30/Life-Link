import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Header from './components/Header'
import Hero from './components/Hero'
import BloodDonation from './components/BloodDonation'
import DoctorAppointment from './components/DoctorAppointment'
import Footer from './components/Footer'
import Login from './components/Login'
import About from './components/About'
import Profile from './components/Profile'
import HospitalSearch from './components/HospitalSearch'
import AdminDashboard from './components/AdminDashboard'
import PatientDashboard from './components/PatientDashboard'

const Home = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  
  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div className="App">
      <Header />
      <Hero />
      <BloodDonation />
      <DoctorAppointment />
      <Footer />
    </div>
  )
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/about" element={<About />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/hospitals" element={<HospitalSearch />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/dashboard" element={<PatientDashboard />} />
      </Routes>
    </Router>
  )
}

export default App
