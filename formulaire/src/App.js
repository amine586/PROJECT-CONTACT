import 'bootstrap/dist/css/bootstrap.min.css';
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import ContactForm from './contactform';
import MessagesList from './MessagesList';
import ngbsLogo from './ngbs.jpeg';
 

function App() {
  return (
    <Router>
      <div className="app-container">
        <nav className="nav-bar">
          <div className="nav-content">
            <img src={ngbsLogo} alt="NGBS Logo" className="nav-logo" /> 
            <ul className="nav-links">
              <li><Link to="/">Contact</Link></li>
              <li><Link to="/messages">Messages</Link></li>
            </ul>
          </div>
        </nav>
        <div className="content-container">
          <Routes>
            <Route path="/" element={<ContactForm />} />
            <Route path="/messages" element={<MessagesList />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
