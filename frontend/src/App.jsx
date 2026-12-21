import PortailEmployes from "./components/homepage/PortailEmployes";
import { LanguageProvider } from "./context/LanguageContext";
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  return (
   
    <LanguageProvider>
      <BrowserRouter>
      <Routes>
       <Route path="/portal" element={<PortailEmployes />} />
      </Routes>
      </BrowserRouter>
    </LanguageProvider>
   
  );
}

export default App;
