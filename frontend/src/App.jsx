import PortailEmployes from "./pages/homepage/PortailEmployes";
import { LanguageProvider } from "./context/LanguageContext";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import SignIn from "./pages/signin/Signin";
import ChangePassword from "./pages/signin/ChangePassword";
import RequireSuperUser from "./components/auth/RequireSuperUser";
import Dashboard from "./pages/dashboards/AdminDashboard";
import DashboardRouter from "./router/DashboardRouter";

function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/portal" element={<PortailEmployes />} />
          <Route path="/connexion" element={<SignIn />} />
          <Route path="/changepassword" element={<ChangePassword/>} />
          <Route path="/admindashboard" element={<RequireSuperUser><Dashboard /></RequireSuperUser>} />
          <Route path="/dashboard" element={<DashboardRouter />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
