import React from 'react'
import { useNavigate } from 'react-router-dom'

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section
      className="relative py-32 md:py-48 flex items-center justify-center bg-cover bg-center bg-no-repeat overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.8)), url('https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1920&q=80')`
      }}
    >
      <div className="container mx-auto px-4 flex flex-col items-center text-center text-white relative z-10">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight max-w-4xl">
          Save Time, Save Life
        </h1>
        <p className="text-xl md:text-2xl mb-4 font-light tracking-wide">
          Every Second Matters
        </p>
        
        <div className="w-24 h-1.5 bg-primary mb-8 rounded-full"></div>
        
        <p className="text-lg md:text-xl mb-12 max-w-2xl text-gray-300 leading-relaxed">
          Quick access to hospital beds, emergency services, and life-saving resources when you need them most. Join us in making a difference.
        </p>

        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center w-full sm:w-auto">
          <button 
            onClick={() => navigate('/hospitals')}
            className="bg-primary hover:bg-red-700 text-white font-bold py-4 px-10 rounded-full transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center gap-3 w-full sm:w-auto"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span>Search for Bed</span>
          </button>

          <button className="bg-red-600 hover:bg-red-700 text-white font-semibold py-4 px-10 rounded-full transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center gap-3 animate-pulse w-full sm:w-auto">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>Emergency</span>
          </button>
        </div>
      </div>
    </section>
  )
}

export default Hero
