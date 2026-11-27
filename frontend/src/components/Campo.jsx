// Campo de formulário com rótulo e mensagem de erro.
// Estilo adaptado dos "Inputs" do HyperUI (MIT).
export default function Campo({ label, erro, as = 'input', children, ...props }) {
  const Tag = as;
  const base =
    'mt-1 w-full rounded-md border bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2';
  const cor = erro
    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200';

  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <Tag className={`${base} ${cor}`} aria-invalid={!!erro} {...props}>
        {children}
      </Tag>
      {erro && <span className="mt-1 block text-xs text-red-600">{erro}</span>}
    </label>
  );
}
