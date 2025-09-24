import * as React from 'react';
import LoginPage from './containers/LoginPage';
import HomePage from './containers/HomePage';
import { Routes, Route } from 'react-router-dom';
import AdminPage from "./containers/AdminPage";
import Dashboard from "./containers/Dashboard";
// import Summary from "./containers/Summary";

function App() {
  return (
      <div >
          <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/admin" element={<AdminPage/>} />
              <Route path="/dashboard" element={<Dashboard/>} />
              {/*<Route path="/laporan" element={<Summary/>} />*/}
          </Routes>
      </div>
  );
}

export default App;
