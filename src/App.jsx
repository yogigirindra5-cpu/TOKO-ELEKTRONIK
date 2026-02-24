import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Test from "./pages/Test";
import SimpleDashboard from "./pages/SimpleDashboard";
import MinimalDashboard from "./pages/MinimalDashboard";
import WorkingDashboard from "./pages/WorkingDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/working" element={<WorkingDashboard />} />
        <Route path="/test" element={<Test />} />
        <Route path="/simple" element={<SimpleDashboard />} />
        <Route path="/minimal" element={<MinimalDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
