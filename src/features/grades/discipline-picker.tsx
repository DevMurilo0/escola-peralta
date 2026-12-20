import {
  Archive,
  ArrowRight,
  BookOpen,
  Calculator,
  Dumbbell,
  FlaskConical,
  Globe,
  Landmark,
  Palette,
} from "lucide-react";
import "@/styles/discipline-picker.css";

const disciplines = [
  { name: "Língua Portuguesa", icon: BookOpen, tone: "lilac" },
  { name: "Matemática", icon: Calculator, tone: "sage" },
  { name: "Ciências", icon: FlaskConical, tone: "peach" },
  { name: "História", icon: Landmark, tone: "sun" },
  { name: "Geografia", icon: Globe, tone: "lilac" },
  { name: "Arte", icon: Palette, tone: "sage" },
  { name: "Educação Física", icon: Dumbbell, tone: "peach" },
] as const;

export function DisciplinePicker({
  termLabel,
  onSelect,
  showLegacy = false,
  description = "Abra o componente curricular para consultar ou lançar notas.",
}: {
  termLabel: string;
  onSelect: (subject: string) => void;
  showLegacy?: boolean;
  description?: string;
}) {
  const items = [
    ...disciplines,
    ...(showLegacy
      ? [{ name: "Notas anteriores", subject: "Geral", icon: Archive, tone: "sun" }]
      : []),
  ];

  return (
    <section className="discipline-picker" aria-labelledby="discipline-picker-title">
      <header className="discipline-picker-heading">
        <span className="eyebrow">{termLabel.toUpperCase()}</span>
        <h1 id="discipline-picker-title">Escolha uma disciplina</h1>
        <p className="muted">{description}</p>
      </header>
      <div className="discipline-picker-grid">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              className="discipline-card"
              type="button"
              key={item.name}
              onClick={() => onSelect("subject" in item ? item.subject : item.name)}
              aria-label={"subject" in item ? item.name : item.name}
            >
              <span className={`discipline-card-icon discipline-card-${item.tone}`}>
                <Icon size={25} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <ArrowRight className="discipline-card-arrow" size={19} aria-hidden="true" />
              <strong>{item.name}</strong>
              {"subject" in item && <small>Sem disciplina vinculada</small>}
            </button>
          );
        })}
      </div>
      <p className="discipline-picker-footnote">
        Cada disciplina mantém suas notas e médias separadas.
      </p>
    </section>
  );
}
