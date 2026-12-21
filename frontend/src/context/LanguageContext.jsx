import { createContext, useContext, useState, useEffect, useMemo } from "react";
import { translations } from "../translations";

// Création du contexte
const LanguageContext = createContext(null);

// Hook personnalisé pour utiliser le contexte facilement
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage doit être utilisé à l'intérieur d'un LanguageProvider");
  }
  return context;
}

export function LanguageProvider({ children }) {
  // Lecture de la langue sauvegardée, sinon "fr" par défaut
  const [lang, setLang] = useState(() => {
    return localStorage.getItem("icosnet-lang") || "fr";
  });

  const t = translations[lang] || translations.fr;
  const isRtl = lang === "ar";

  // Applique la direction RTL/LTR et la langue au <html>
  useEffect(() => {
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang, isRtl]);

  // Sauvegarde dans localStorage à chaque changement
  useEffect(() => {
    localStorage.setItem("icosnet-lang", lang);
  }, [lang]);

  // Valeur partagée (mémoïsée pour éviter des re-renders inutiles)
  const value = useMemo(
    () => ({
      lang,
      setLang,
      t,
      isRtl,
    }),
    [lang, t, isRtl]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}