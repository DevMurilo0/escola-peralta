import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  ClipboardList,
} from "lucide-react";
import { Link } from "react-router-dom";
import { school } from "@/config/school-config";
import "@/styles/portal-hub.css";

const illustrations = "/images/playful/";
const logo = "/images/brand/escola-peralta-logo-refinada.webp";

export default function PortalHub() {
  return (
    <main id="main" className="peralta-access">
      <header className="peralta-access-bar">
        <Link className="peralta-access-back" to="/">
          <ArrowLeft size={18} aria-hidden="true" />
          Voltar ao site
        </Link>
        <span>{school.city}</span>
      </header>

      <section className="peralta-access-content" aria-labelledby="school-portal-title">
        <div className="peralta-access-intro">
          <div className="peralta-access-brand">
            <img className="peralta-access-rainbow" src={illustrations + "rainbow.svg"} alt="" />
            <div className="peralta-access-logo">
              <img src={logo} width={132} height={132} alt={school.name} fetchPriority="high" />
            </div>
            <img className="peralta-access-kite" src={illustrations + "kite.svg"} alt="" />
          </div>
          <h1 id="school-portal-title">Portal <em>Escolar.</em></h1>
          <p>Bem-vindo! Escolha o portal que deseja acessar.</p>
        </div>

        <section className="peralta-access-options" aria-label="Escolha seu tipo de acesso">
          <Link className="peralta-access-card peralta-access-teacher" to="/portal/login">
            <div className="peralta-access-picture" aria-hidden="true">
              <img className="peralta-access-art-secondary" src={illustrations + "pencil.svg"} alt="" />
              <img className="peralta-access-art-main" src={illustrations + "books.svg"} alt="" />
              <img className="peralta-access-art-star" src={illustrations + "star.svg"} alt="" />
            </div>
            <div className="peralta-access-copy">
              <h2>Portal do Professor</h2>
              <p>Organize suas turmas e acompanhe a aprendizagem.</p>
              <ul>
                <li><ClipboardList size={17} aria-hidden="true" /> Turmas, notas e frequência</li>
                <li><CalendarCheck size={17} aria-hidden="true" /> Calendário e registros</li>
              </ul>
            </div>
            <span className="peralta-access-action">
              Entrar como professor <ArrowRight size={20} aria-hidden="true" />
            </span>
          </Link>

          <Link className="peralta-access-card peralta-access-student" to="/portal/aluno">
            <div className="peralta-access-picture" aria-hidden="true">
              <img className="peralta-access-art-secondary" src={illustrations + "balloon.svg"} alt="" />
              <img className="peralta-access-art-main" src={illustrations + "blocks.svg"} alt="" />
              <img className="peralta-access-art-star" src={illustrations + "star.svg"} alt="" />
            </div>
            <div className="peralta-access-copy">
              <h2>Portal do Aluno</h2>
              <p>Para alunos e famílias acompanharem a rotina escolar.</p>
              <ul>
                <li><BookOpen size={17} aria-hidden="true" /> Notas e frequência</li>
                <li><CalendarCheck size={17} aria-hidden="true" /> Atividades e avisos</li>
              </ul>
            </div>
            <span className="peralta-access-action">
              Entrar como aluno ou responsável <ArrowRight size={20} aria-hidden="true" />
            </span>
          </Link>
        </section>
      </section>
    </main>
  );
}
