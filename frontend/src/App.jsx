import PortailEmployes from "./components/homepage/PortailEmployes";
import { LanguageProvider } from "./context/LanguageContext";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import SignIn from "./components/signin/Signin";

function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/portal" element={<PortailEmployes />} />
          <Route path="/connexion" element={<SignIn />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
