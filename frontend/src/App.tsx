import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PostItem from './pages/PostItem';
import ItemDetails from './pages/ItemDetails';
import Browse from './pages/Browse';
import Messages from './pages/Messages';
import Settings from './pages/Settings';
import EditItem from './pages/EditItem';
import Communication from './pages/Communication';
import About from './pages/About';
import Admin from './pages/Admin';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col pt-16">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/post" element={<PostItem />} />
              <Route path="/items" element={<Browse />} />
              <Route path="/item/:id" element={<ItemDetails />} />
              <Route path="/edit-item/:id" element={<EditItem />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/communication" element={<Communication />} />
            </Routes>

          </main>
          <footer className="bg-gray-900 border-t border-gray-800 text-gray-400 p-8 text-center mt-16">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center">
              <p className="font-bold text-white text-xl flex items-center mb-4 md:mb-0">
                <span className="bg-gradient-to-r from-blue-500 to-green-400 bg-clip-text text-transparent">Campus Exchange</span>
              </p>
              <div className="flex space-x-6">
                <Link to="/about" className="hover:text-white transition">About</Link>
                <a href="#" className="hover:text-white transition">Privacy Policy</a>
                <a href="#" className="hover:text-white transition">Terms of Service</a>
              </div>
            </div>
            <p className="mt-8 text-sm opacity-70">&copy; 2026 Campus Exchange. Strictly for verified college students.</p>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
