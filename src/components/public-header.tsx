import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, School, Lightbulb, BookOpen, Pencil, Blocks, Sparkles, MapPin } from "lucide-react";

const menuIcons = [School, Lightbulb, BookOpen, Pencil, Blocks, Sparkles, MapPin];
const links = [
  ["escola", "A Escola"],
  ["proposta", "Proposta"],
  ["caderno", "Caderno Vivo"],
  ["ensino", "Ensino"],
  ["estrutura", "Estrutura"],
  ["projetos", "Projetos"],
  ["contato", "Contato"],
];
export function PublicHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 28);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!nav.current?.contains(target) && !toggle.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onOutside);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
      if (e.key === "Tab") {
        const items = [
          toggle.current,
          ...Array.from(
            nav.current?.querySelectorAll<HTMLElement>("a, button") || [],
          ),
        ].filter(Boolean) as HTMLElement[];
        const first = items[0],
          last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const desktop = matchMedia("(min-width: 1051px)");
    const onResize = () => {
      if (desktop.matches) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);
  return (
    <header
      className={`site-nav ${scrolled ? "is-scrolled" : ""} ${open ? "menu-is-open" : ""}`}
    >
      <Link
        className="brand-signature"
        to="/"
        aria-label="Escola Peralta — início"
      >
        <img
          decoding="async"
          src="/images/brand/escola-peralta-logo-refinada.webp"
          width={100}
          height={100}
          alt="Logo da Escola Peralta"
          aria-hidden="true"
        />
        <span className="brand-name">
          <small>ESCOLA</small> Peralta
        </span>
      </Link>
      <button
        ref={toggle}
        className="site-menu-toggle"
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        aria-expanded={open}
        aria-controls="institutional-navigation"
        type="button"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="menu-pencil-icon" aria-hidden="true"><i /><i /></span>
        <span aria-hidden="true">{open ? "Fechar" : "Menu"}</span>
      </button>
      <div className="menu-shade" aria-hidden="true" onClick={() => setOpen(false)} />
      <nav
        id="institutional-navigation"
        ref={nav}
        className={open ? "is-open" : ""}
        aria-label="Navegação principal"
      >
        <div className="menu-welcome">
          <div><small>Escola Peralta</small><strong>Vamos descobrir?</strong></div>
          <button type="button" aria-label="Fechar navegação" onClick={() => { setOpen(false); toggle.current?.focus(); }}>×</button>
        </div>
        {links.map(([id, label], i) => {
          const Icon = menuIcons[i];
          return (
          <a
            href={`#${id}`}
            key={id}
            onClick={() => {
              setOpen(false);
              if (open)
                requestAnimationFrame(() => {
                  const section = document.getElementById(id);
                  section?.focus({ preventScroll: true });
                });
            }}
          >
            <span className="mobile-nav-number" aria-hidden="true">
              <Icon size={17} strokeWidth={2} />
            </span>
            {label}
          </a>
        ); })}
        <Link
          className="site-button nav-portal"
          to="/portal/login"
          onClick={() => setOpen(false)}
        >
          Portal do Professor <ArrowUpRight size={16} />
        </Link>
        <span className="mobile-nav-location">
          Gravatá · Pernambuco
          <br />
          Um lugar para aprender e conviver.
        </span>
      </nav>
    </header>
  );
}
