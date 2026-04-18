import React from 'react'

const DoctorAppointment = () => {
  return (
    <section id="doctors" className="py-24 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-primary font-bold uppercase tracking-widest text-sm bg-primary/10 px-4 py-1.5 rounded-full">
            Get Medical Help
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-6 mb-6">
            Consult Our Expert Doctors
          </h2>
          <div className="w-20 h-1.5 bg-primary mx-auto mb-6 rounded-full"></div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Book appointments with experienced healthcare professionals for personalized care and treatment. Your health is our top priority.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left side - Doctor Image */}
          <div className="relative group">
            <div className="absolute -inset-4 bg-primary/5 rounded-3xl blur-2xl transition-all duration-500 group-hover:bg-primary/10"></div>
            <img
              src="https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=800&q=80"
              alt="Professional Doctor"
              className="relative rounded-2xl shadow-2xl w-full h-[550px] object-cover"
            />
            <div className="absolute -bottom-8 -right-8 bg-white p-8 rounded-2xl shadow-2xl transform transition-transform group-hover:translate-y-[-8px]">
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <p className="text-4xl font-bold text-primary">500+</p>
                  <p className="text-gray-500 font-medium">Expert Doctors</p>
                </div>
                <div className="w-px h-12 bg-gray-200"></div>
                <div className="text-center">
                  <p className="text-4xl font-bold text-secondary">24/7</p>
                  <p className="text-gray-500 font-medium">Available</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right side - Appointment Options */}
          <div className="flex flex-col gap-8">
            <div className="bg-white p-10 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 border border-gray-100 group">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 transform transition-transform group-hover:rotate-12">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Book Offline Appointment</h3>
              <p className="text-gray-600 mb-8 leading-relaxed">
                Schedule a visit to our healthcare center and meet our specialists in person for comprehensive examination and treatment.
              </p>
              <button className="btn-primary w-full sm:w-auto">
                Book Appointment
              </button>
            </div>

            <div className="bg-white p-10 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 border border-gray-100 group">
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mb-6 transform transition-transform group-hover:rotate-12">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Consult Online</h3>
              <p className="text-gray-600 mb-8 leading-relaxed">
                Get instant medical advice through video consultation from the comfort of your home. Quick, convenient, and safe.
              </p>
              <button className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-10 rounded-full transition-all duration-300 transform hover:scale-105 shadow-xl w-full sm:w-auto text-center">
                Consult Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default DoctorAppointment
