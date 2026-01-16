import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiMail, HiLockClosed, HiUser, HiEye, HiEyeOff } from 'react-icons/hi';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    hunterName: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const { register, isLoading, error } = useAuthStore();
  const navigate = useNavigate();
  
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const result = await register({
      ...formData,
      hunterName: formData.hunterName || formData.username,
    });
    
    if (result.success) {
      toast.success('Welcome, Player! Your journey begins.');
      navigate('/dashboard');
    } else {
      toast.error(result.error || 'Registration failed');
    }
  };
  
  return (
    <div>
      <h2 className="text-2xl font-display font-bold text-white text-center mb-6">
        Become a Player
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Username */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Username</label>
          <div className="relative">
            <HiUser className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Choose a username"
              className="w-full pl-10 pr-4 py-3 bg-hunter-border border border-hunter-border rounded-lg text-white placeholder-gray-500 focus:border-neon-blue focus:outline-none transition-colors"
              minLength={3}
              maxLength={20}
              required
            />
          </div>
        </div>
        
        {/* Hunter Name */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">
            Player Name <span className="text-gray-600">(optional)</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">⚔️</span>
            <input
              type="text"
              name="hunterName"
              value={formData.hunterName}
              onChange={handleChange}
              placeholder="Your display name"
              className="w-full pl-10 pr-4 py-3 bg-hunter-border border border-hunter-border rounded-lg text-white placeholder-gray-500 focus:border-neon-blue focus:outline-none transition-colors"
              maxLength={20}
            />
          </div>
        </div>
        
        {/* Email */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Email</label>
          <div className="relative">
            <HiMail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="player@cullinggame.com"
              className="w-full pl-10 pr-4 py-3 bg-hunter-border border border-hunter-border rounded-lg text-white placeholder-gray-500 focus:border-neon-blue focus:outline-none transition-colors"
              required
            />
          </div>
        </div>
        
        {/* Password */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Password</label>
          <div className="relative">
            <HiLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="At least 6 characters"
              className="w-full pl-10 pr-12 py-3 bg-hunter-border border border-hunter-border rounded-lg text-white placeholder-gray-500 focus:border-neon-blue focus:outline-none transition-colors"
              minLength={6}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
            >
              {showPassword ? <HiEyeOff className="w-5 h-5" /> : <HiEye className="w-5 h-5" />}
            </button>
          </div>
        </div>
        
        {/* Error message */}
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-500 text-sm text-center"
          >
            {error}
          </motion.p>
        )}
        
        {/* Submit */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={isLoading}
          className="w-full btn-primary py-3 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            'Begin Your Journey'
          )}
        </motion.button>
      </form>
      
      {/* Login link */}
      <p className="mt-6 text-center text-gray-400">
        Already a Hunter?{' '}
        <Link to="/login" className="text-neon-blue hover:underline">
          Sign In
        </Link>
      </p>
    </div>
  );
};

export default Register;
