import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Map from "./pages/Map";
import CreateReport from "./pages/CreateReport";
import MyReports from "./pages/MyReports";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import Users from "./pages/Users";


import Notifications from "./pages/Notifications";

import ReportDetails from "./pages/ReportDetails";

function App() {
  return (
    <BrowserRouter>
     
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/map" element={<Map />} />
        <Route path="/reports/new" element={<CreateReport />} />
        <Route path="/my-reports" element={<MyReports />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/reports/:id" element={<ReportDetails />} />
        <Route path="/create-report" element={<CreateReport />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/admin/categories" element={<Admin />} />
        <Route path="/admin/users" element={<Users />} />
        
        

      </Routes>
    </BrowserRouter>
  );
}

export default App;