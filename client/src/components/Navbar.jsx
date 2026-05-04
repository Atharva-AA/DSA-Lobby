import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Code2, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-slate-800 border-b border-slate-700 px-6 py-3 flex items-center justify-between sticky top-0 z-50">
      <Link to={user ? '/dashboard' : '/login'} className="flex items-center gap-2 group">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center group-hover:bg-indigo-500 transition-colors">
          <Code2 size={18} className="text-white" />
        </div>
        <span className="text-white font-bold text-xl tracking-tight">
          Code<span className="text-indigo-400">Arena</span>
        </span>
      </Link>

      {user && (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-slate-300">
            <div className="w-7 h-7 bg-slate-600 rounded-full flex items-center justify-center">
              <User size={14} className="text-slate-300" />
            </div>
            <span className="text-sm font-medium">{user.username}</span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-slate-400 hover:text-red-400 text-sm transition-colors px-3 py-1.5 rounded-md hover:bg-slate-700"
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
