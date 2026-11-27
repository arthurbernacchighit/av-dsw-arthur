export default function Spinner({ texto = 'Carregando...' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-slate-500" role="status">
      <span className="size-6 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
      <span className="text-sm">{texto}</span>
    </div>
  );
}
