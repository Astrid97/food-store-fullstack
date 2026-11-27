export const Footer = () => {
  return (
    <footer className="bg-stone-900 dark:bg-stone-950 text-stone-400 border-t border-stone-800 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
        <p className="font-semibold text-stone-300">
          Food Store — Catálogo Gastronómico · UTN Programación IV
        </p>
        <p>React + TypeScript + FastAPI + SQLModel</p>
      </div>
    </footer>
  );
};

export default Footer;
