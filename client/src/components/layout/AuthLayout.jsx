import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-hunter-dark flex items-center justify-center relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-purple/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-blue/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>
      
      {/* Grid overlay */}
      <div 
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `linear-gradient(rgba(0,212,255,0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(0,212,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
        }}
      />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.h1 
            className="text-4xl font-display font-bold gradient-text mb-2"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            THE CULLING GAME
          </motion.h1>
          <p className="text-gray-500 text-sm tracking-wider">
            RISE TO NATIONAL LEVEL
          </p>
        </div>
        
        {/* Auth card */}
        <div className="hunter-card p-8">
          <Outlet />
        </div>
        
        {/* Footer */}
        <p className="text-center text-gray-600 text-xs mt-8">
          Inspired by Solo Leveling × Duolingo
        </p>
      </motion.div>
    </div>
  );
};

export default AuthLayout;
