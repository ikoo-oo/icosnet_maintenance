import PortailEmployes from "./components/homepage/PortailEmployes";
import { LanguageProvider } from "./context/LanguageContext";

function App() {
  return (
   
    <LanguageProvider>
      <PortailEmployes />
    </LanguageProvider>
   
  );
}

export default App;
