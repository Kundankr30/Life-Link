import React from 'react'

const Footer = () => {
  return (
    <footer id="contact" className="bg-gray-950 text-white pt-20 pb-10">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center rotate-3 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </div>
              <span className="text-3xl font-bold tracking-tight">LifeLink</span>
            </div>
            <p className="text-gray-400 leading-relaxed">
              Empowering communities and saving lives through seamless healthcare connections. Your contribution is someone's second chance.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xl font-bold mb-8 relative inline-block">
              Quick Links
              <span className="absolute -bottom-2 left-0 w-8 h-1 bg-primary rounded-full"></span>
            </h4>
            <ul className="space-y-4 text-gray-400">
              <li><a href="#" className="hover:text-primary transition-all duration-300 flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-0.5 bg-primary transition-all"></span>About Us</a></li>
              <li><a href="#" className="hover:text-primary transition-all duration-300 flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-0.5 bg-primary transition-all"></span>Donate Blood</a></li>
              <li><a href="#" className="hover:text-primary transition-all duration-300 flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-0.5 bg-primary transition-all"></span>Find Blood</a></li>
              <li><a href="#" className="hover:text-primary transition-all duration-300 flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-0.5 bg-primary transition-all"></span>Contact</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xl font-bold mb-8 relative inline-block">
              Contact Us
              <span className="absolute -bottom-2 left-0 w-8 h-1 bg-primary rounded-full"></span>
            </h4>
            <ul className="space-y-6 text-gray-400">
              <li className="flex items-start gap-4 group">
                <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center text-primary border border-gray-800 group-hover:bg-primary group-hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-medium">Call Us</p>
                  <p className="text-sm">+1 (234) 567-8900</p>
                </div>
              </li>
              <li className="flex items-start gap-4 group">
                <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center text-primary border border-gray-800 group-hover:bg-primary group-hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-medium">Email Us</p>
                  <p className="text-sm">support@lifelink.com</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="text-xl font-bold mb-8 relative inline-block">
              Follow Us
              <span className="absolute -bottom-2 left-0 w-8 h-1 bg-primary rounded-full"></span>
            </h4>
            <p className="text-gray-400 mb-6">Stay updated with our latest news and events.</p>
            <div className="flex gap-4">
              {[
                { icon: "M24 4.557c-.883.392-1.832.656-2.828.775...", label: "Twitter" },
                { icon: "M12 2.163c3.204 0 3.584.012...", label: "Instagram" },
                { icon: "M19 0h-14c-2.761 0-5 2.239-5 5...", label: "LinkedIn" }
              ].map((social, i) => (
                <a key={i} href="#" className="w-12 h-12 bg-gray-900 border border-gray-800 hover:bg-primary hover:border-primary rounded-xl flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1 shadow-lg group">
                  <svg className="w-6 h-6 text-gray-400 group-hover:text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 3.582 8 8 8s8-3.582 8-8c0-4.423-3.582-8-8-8zm4 11h-3v3h-2v-3H8v-2h3V8h2v3h3v2z"/>
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-900 mt-12 pt-12 text-center">
          <p className="text-gray-500 text-sm">
            &copy; 2026 <span className="text-white font-medium">LifeLink</span>. All rights reserved. 
            <span className="mx-2">|</span> 
            Made by <span className="text-white font-medium">team t4r</span> for <span className="text-primary font-bold">sparkup summit 2026</span>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
