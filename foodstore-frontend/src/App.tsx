import { useEffect } from "react";
import { useAuthStore } from "@/features/auth";
import { AppRouter } from "@/routes/AppRouter";
import { Toast } from "@/shared/components/Toast";
import { useThemeStore } from "@/store/themeStore";

function App() {
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const darkMode = useThemeStore((state) => state.darkMode);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return (
    <>
      <AppRouter />
      <Toast />
    </>
  );
}

export default App;
