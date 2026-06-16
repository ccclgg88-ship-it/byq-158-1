import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import PetHall from './pages/PetHall.jsx';
import MyPets from './pages/MyPets.jsx';
import PetDetail from './pages/PetDetail.jsx';
import InteractionCenter from './pages/InteractionCenter.jsx';
import Statistics from './pages/Statistics.jsx';

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, []);

  const handleAuthChange = (loggedIn) => {
    setIsLoggedIn(loggedIn);
  };

  return (
    <div className="app">
      {isLoggedIn && <Navbar onLogout={() => handleAuthChange(false)} />}
      <div className={isLoggedIn ? 'main-content with-navbar' : 'main-content'}>
        <Routes>
          <Route path="/login" element={<Login onLogin={() => handleAuthChange(true)} />} />
          <Route path="/register" element={<Register onRegister={() => handleAuthChange(true)} />} />
          <Route path="/" element={
            <PrivateRoute>
              <PetHall />
            </PrivateRoute>
          } />
          <Route path="/hall" element={
            <PrivateRoute>
              <PetHall />
            </PrivateRoute>
          } />
          <Route path="/my-pets" element={
            <PrivateRoute>
              <MyPets />
            </PrivateRoute>
          } />
          <Route path="/my-pets/:id" element={
            <PrivateRoute>
              <PetDetail />
            </PrivateRoute>
          } />
          <Route path="/interactions" element={
            <PrivateRoute>
              <InteractionCenter />
            </PrivateRoute>
          } />
          <Route path="/stats" element={
            <PrivateRoute>
              <Statistics />
            </PrivateRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
