import { Bell, Search, Calendar, ChevronDown, BookOpen } from "lucide-react";

interface TopBarProps {
  query: string;
  onQuery: (q: string) => void;
  onCommand?: () => void;
  onNavigate?: (key: string) => void;
  /** Identidad del docente autenticado (nunca valores por defecto). */
  nombre: string;
  detalle: string;
  iniciales: string;
}

export function TopBar({ query, onQuery, onCommand, onNavigate, nombre, detalle, iniciales }: TopBarProps) {

  return (
    <header className="sticky top-0 z-30 glass border-b border-border">
      <div className="flex items-center gap-4 h-[84px] px-5 lg:px-8">
        <div className="lg:hidden flex items-center gap-2">
          <div
            className="h-9 w-9 rounded-xl grid place-items-center ring-1 ring-border"
            style={{ background: "var(--gradient-neon)" }}
          >
            <BookOpen className="h-4 w-4 text-white" aria-hidden="true" />
          </div>
        </div>

        {/* Search pill */}
        <div className="flex-1 max-w-xl relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            aria-label="Buscar en SIED MX"
            placeholder="¿Qué necesitas hoy?"
            className="w-full h-12 pl-12 pr-20 rounded-full bg-primary/5 border border-border focus:border-[var(--neon-coral)]/40 focus:bg-primary/10 focus:outline-none focus:ring-4 focus:ring-[var(--neon-coral)]/15 transition text-sm placeholder:text-ink-soft/70 text-ink"
          />
          <button
            type="button"
            onClick={onCommand}
            aria-label="Abrir paleta de comandos (Ctrl o Cmd + K)"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-ink-soft border border-border rounded-md px-1.5 py-1 bg-primary/8 hover:bg-primary/8 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--neon-coral)]/60 transition"
          >
            ⌘ K
          </button>
        </div>

        <div className="flex-1" />

        {/* Right icons */}
        <div className="flex items-center gap-1.5">
          <IconBtn
            icon={Bell}
            label="Abrir Centro de Notificaciones"
            onClick={() => onNavigate?.("notificaciones")}
          />
          <IconBtn
            icon={Calendar}
            label="Abrir Agenda escolar"
            onClick={() => onNavigate?.("agenda")}
          />

          {/* User pill */}
          <button
            onClick={() => onNavigate?.("config")}
            aria-label="Abrir Configuración de la cuenta"
            className="ml-2 flex items-center gap-2.5 h-12 pl-1.5 pr-3 rounded-full glass-strong hover:border-border focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--neon-coral)]/60 transition"
          >
            <div
              className="h-9 w-9 rounded-full grid place-items-center text-white font-semibold text-xs ring-1 ring-border"
              style={{ background: "linear-gradient(135deg, var(--neon-violet), var(--neon-pink))" }}
            >
              {iniciales}
            </div>
            <div className="hidden md:block text-left leading-tight">
              <div className="text-[13px] font-medium text-ink">{nombre}</div>
              <div className="text-[10px] text-ink-soft">{detalle}</div>
            </div>
            <ChevronDown className="hidden md:block h-3.5 w-3.5 text-ink-soft" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}

function IconBtn({
  icon: Icon, badge, label, onClick, disabled,
}: {
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="relative h-11 w-11 rounded-full grid place-items-center glass hover:border-border focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--neon-coral)]/60 transition disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <Icon className="h-[18px] w-[18px] text-ink-soft" aria-hidden="true" />
      {badge != null && (
        <span
          className="absolute top-1.5 right-1.5 h-4 min-w-4 px-1 rounded-full grid place-items-center text-[9px] font-semibold text-white"
          style={{ background: "var(--neon-violet)", boxShadow: "0 0 8px var(--neon-violet)" }}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

