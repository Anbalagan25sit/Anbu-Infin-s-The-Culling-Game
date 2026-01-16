import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiCamera, HiX, HiCheck } from 'react-icons/hi';
import useAuthStore from '../../store/authStore';

const ProfileAvatarUpload = ({ size = 'md' }) => {
  const { user, updateUserStats } = useAuthStore();
  const [isHovered, setIsHovered] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [currentAvatar, setCurrentAvatar] = useState(null);
  const fileInputRef = useRef(null);

  // Load avatar from localStorage or user state on mount
  useEffect(() => {
    const storedAvatar = localStorage.getItem(`avatar_${user?._id}`);
    setCurrentAvatar(user?.avatarUrl || storedAvatar || null);
  }, [user?._id, user?.avatarUrl]);

  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
    xl: 'w-32 h-32',
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('Image must be less than 5MB');
        return;
      }
      
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
        setShowModal(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    try {
      // Convert file to base64
      const base64Image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(selectedFile);
      });
      
      // Save to localStorage
      localStorage.setItem(`avatar_${user._id}`, base64Image);
      
      // Update local state immediately
      setCurrentAvatar(base64Image);
      
      // Update user state
      updateUserStats({ ...user, avatarUrl: base64Image });
      
      // Close modal and reset
      setShowModal(false);
      setPreviewUrl(null);
      setSelectedFile(null);
    } catch (error) {
      console.error('Failed to upload avatar:', error);
      alert('Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancel = () => {
    setShowModal(false);
    setPreviewUrl(null);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <>
      <motion.div
        className={`${sizeClasses[size]} relative rounded-full cursor-pointer overflow-hidden`}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        onClick={() => fileInputRef.current?.click()}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <div className="w-full h-full bg-gradient-to-br from-red-900 to-black flex items-center justify-center overflow-hidden">
          {currentAvatar ? (
            <img src={currentAvatar} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <img src="/app-icon.png" alt="Default Avatar" className="w-full h-full object-cover" />
          )}
        </div>

        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center"
            >
              <HiCamera className="w-6 h-6 text-white mb-1" />
              <span className="text-[10px] text-white font-medium">UPLOAD</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute inset-0 rounded-full shadow-[0_0_15px_rgba(220,38,38,0.5)] pointer-events-none" />
      </motion.div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-sm"
            onClick={handleCancel}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-hunter-card border border-red-900/50 rounded-2xl p-6 max-w-md w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center mb-6">
                <h3 className="text-xl font-display font-bold text-white">Update Profile Picture</h3>
                <p className="text-sm text-gray-500 mt-1">Preview your new avatar</p>
              </div>

              <div className="flex justify-center mb-6">
                <div className="relative">
                  <motion.div
                    animate={{ 
                      boxShadow: [
                        '0 0 20px rgba(220, 38, 38, 0.3)',
                        '0 0 40px rgba(220, 38, 38, 0.6)',
                        '0 0 20px rgba(220, 38, 38, 0.3)',
                      ]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-40 h-40 rounded-full overflow-hidden border-2 border-red-500/50"
                  >
                    {previewUrl && (
                      <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    )}
                  </motion.div>
                  
                  <div className="absolute -top-2 -left-2 w-6 h-6 border-l-2 border-t-2 border-red-500/50" />
                  <div className="absolute -top-2 -right-2 w-6 h-6 border-r-2 border-t-2 border-red-500/50" />
                  <div className="absolute -bottom-2 -left-2 w-6 h-6 border-l-2 border-b-2 border-red-500/50" />
                  <div className="absolute -bottom-2 -right-2 w-6 h-6 border-r-2 border-b-2 border-red-500/50" />
                </div>
              </div>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCancel}
                  className="flex-1 py-3 px-4 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-lg font-medium text-gray-300 flex items-center justify-center gap-2 transition-colors"
                >
                  <HiX className="w-5 h-5" />
                  Cancel
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.02, boxShadow: '0 0 20px rgba(220, 38, 38, 0.5)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="flex-1 py-3 px-4 bg-red-600 hover:bg-red-500 border border-red-500 rounded-lg font-medium text-white flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  {isUploading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <HiCheck className="w-5 h-5" />
                  )}
                  {isUploading ? 'Uploading...' : 'Confirm'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ProfileAvatarUpload;
