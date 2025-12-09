import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Navbar from './Navbar';
import Servers from './Servers';
import Server from './Server';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

function App() {
  return (
    <Router>
      <div className="bg-light d-flex flex-column min-vh-100">
        <header className="py-3">
          <Navbar/>
        </header>
        <main className="flex-grow-1 container mt-4">
          <Routes>
            <Route path="/servers" element={<Servers />} />
            <Route path="/servers/:serverIP" element={<Server />} />
          </Routes>
        </main>
        <footer className="text-center py-3 text-black mt-auto">
          <div className="d-flex justify-content-center align-items-center gap-3">
            <p className="mb-0">&copy; 2025 Wireguard UI. All rights reserved.</p>
            <a href="https://github.com/geekceo/wireguard-ui" target="_blank" rel="noopener noreferrer">
              <img 
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRZfLuviePOqQJ1yuhvxr80AsqV91Btr2rqZw&s" 
                alt="GitHub" 
                width="30" 
                height="30"
                className="rounded"
                style={{ cursor: 'pointer' }}
              />
            </a>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
