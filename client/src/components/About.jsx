import React from 'react'
import Header from './Header'
import Footer from './Footer'

const About = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow">
        <section className="bg-primary text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl font-bold mb-6">About LifeLink</h1>
            <p className="text-xl max-w-2xl mx-auto">
              Connecting lives through blood donation and healthcare services. 
              We are dedicated to making life-saving resources accessible to everyone.
            </p>
          </div>
        </section>

        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-800 mb-6">Our Mission</h2>
                <p className="text-gray-600 mb-4 text-lg">
                  At LifeLink, our mission is to build a robust and efficient network of blood donors and healthcare providers. 
                  We believe that no life should be at risk due to a lack of access to blood or medical expertise.
                </p>
                <p className="text-gray-600 text-lg">
                  Through technology and community engagement, we simplify the process of finding blood donors and booking 
                  appointments with qualified doctors, ensuring help is always just a few clicks away.
                </p>
              </div>
              <div className="bg-white p-8 rounded-2xl shadow-xl">
                <div className="grid grid-cols-2 gap-6 text-center">
                  <div className="p-4 bg-red-50 rounded-lg">
                    <div className="text-4xl font-bold text-primary mb-2">10k+</div>
                    <div className="text-gray-600">Blood Donors</div>
                  </div>
                  <div className="p-4 bg-red-50 rounded-lg">
                    <div className="text-4xl font-bold text-primary mb-2">500+</div>
                    <div className="text-gray-600">Qualified Doctors</div>
                  </div>
                  <div className="p-4 bg-red-50 rounded-lg">
                    <div className="text-4xl font-bold text-primary mb-2">24/7</div>
                    <div className="text-gray-600">Support</div>
                  </div>
                  <div className="p-4 bg-red-50 rounded-lg">
                    <div className="text-4xl font-bold text-primary mb-2">100%</div>
                    <div className="text-gray-600">Free Service</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default About
