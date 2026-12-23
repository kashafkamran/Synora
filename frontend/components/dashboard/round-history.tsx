export function ResultsFooter() {
  return (
    <footer className="mt-12 text-center">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent mb-8" />
      <p className="text-sm text-slate-500 mb-3">Synora · Federated AI Training In Your Browser</p>
      <div className="flex items-center justify-center gap-1 text-sm">
        <a href="https://github.com/Saba-Aftab-Ahmad/SYNORA" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors">
          GitHub
        </a>
      </div>
    </footer>
  );
}