
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Visitor from "./pages/Visitor";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Page visiteur affichée au lancement */}
        <Route path="/" element={<Navigate to="/visitor" replace />} />

        <Route path="/visitor" element={<Visitor />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/home" element={<Home mode="citizen" />} />

        {/* Redirection par défaut vers la page visiteur */}
        <Route path="*" element={<Navigate to="/visitor" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
