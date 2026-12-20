import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  GraduationCap,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { school } from "@/config/school-config";

const logo = "/images/brand/escola-peralta-logo-refinada.webp";

export default function PortalHub() {
  return (
    <main id="main" className="school-portal-page">
      <header className="school-portal-topbar">
        <Link className="school-portal-back" to="/">
          <ArrowLeft size={17} aria-hidden="true" />
          Voltar ao site
        </Link>
        <span>GRAVATÁ · PERNAMBUCO</span>
      </header>

      <section className="school-portal-content" aria-labelledby="school-portal-title">
        <div className="school-access-intro">
          <img className="school-access-rainbow" src="/images/playful/rainbow.svg" alt="" width={116} height={116} />
          <img className="school-access-kite" src="/images/playful/kite.svg" alt="" width={116} height={116} />
          <div className="school-access-medallion">
            <img src={logo} width={132} height={132} alt={school.name} />
          </div>
          <span className="school-portal-kicker">UM ESPAÇO PARA CADA CAMINHO</span>
          <h1 id="school-portal-title">Portal <em>Escolar.</em></h1>
          <p>Bem-vindo! Escolha o portal que deseja acessar.</p>
        </div>

        <section className="school-portal-options" aria-label="Escolha seu tipo de acesso">
          <Link className="school-portal-card school-portal-teacher" to="/portal/login">
            <div className="school-portal-card-top">
              <span className="school-portal-card-icon"><GraduationCap size={32} aria-hidden="true" /></span>
              <span className="school-portal-card-orb" aria-hidden="true"><BookOpen size={56} /></span>
            </div>
            <span className="school-portal-card-label">PARA QUEM ENSINA</span>
            <h2>Portal do Professor</h2>
            <p>Organize suas turmas e acompanhe a aprendizagem dos alunos.</p>
            <ul>
              <li><ClipboardList size={17} aria-hidden="true" /> Turmas, notas e frequência</li>
              <li><CalendarCheck size={17} aria-hidden="true" /> Calendário e registros</li>
            </ul>
            <span className="school-portal-card-action">Entrar como professor <ArrowRight size={19} /></span>
          </Link>

          <Link className="school-portal-card school-portal-student" to="/portal/aluno">
            <div className="school-portal-card-top">
              <span className="school-portal-card-icon"><Users size={31} aria-hidden="true" /></span>
              <span className="school-portal-card-orb" aria-hidden="true"><CalendarCheck size={54} /></span>
            </div>
            <span className="school-portal-card-label">PARA ALUNOS E FAMÍLIAS</span>
            <h2>Portal do Aluno</h2>
            <p>Um jeito simples de acompanhar a rotina escolar e cada nova conquista.</p>
            <ul>
              <li><BookOpen size={17} aria-hidden="true" /> Notas e frequência</li>
              <li><CalendarCheck size={17} aria-hidden="true" /> Atividades e avisos da escola</li>
            </ul>
            <span className="school-portal-card-action">Entrar como aluno ou responsável <ArrowRight size={19} /></span>
          </Link>
        </section>

        <div className="school-access-ribbon" aria-label="Nossa escola em cada etapa"><span><img src="/images/playful/star.svg" alt="" /> Aprender</span><span><img src="/images/playful/books.svg" alt="" /> Acompanhar</span><span><img src="/images/playful/balloon.svg" alt="" /> Crescer juntos</span></div>
        <p className="school-portal-footnote">{school.name} · Aprender, crescer e caminhar juntos.</p>
      </section>
    </main>
  );
}
