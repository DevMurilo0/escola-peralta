import { ArrowLeft, ArrowRight, BookOpen, GraduationCap, School } from "lucide-react";
import { Link } from "react-router-dom";
import { school } from "@/config/school-config";

const logo = "/images/brand/escola-peralta-logo-refinada.webp";

export default function PortalHub() {
  return (
    <main id="main" className="school-portal-page">
      <Link className="school-portal-back" to="/">
        <ArrowLeft size={17} aria-hidden="true" />
        Voltar ao site da escola
      </Link>

      <section className="school-portal-content" aria-labelledby="school-portal-title">
        <Link className="school-portal-brand" to="/" aria-label="Escola Peralta — início">
          <img src={logo} width={104} height={104} alt="" />
          <span>{school.name}</span>
        </Link>

        <div className="school-portal-heading">
          <span className="school-portal-kicker"><School size={17} /> PORTAL DA ESCOLA</span>
          <h1 id="school-portal-title">Que bom ter você por aqui.</h1>
          <p>Escolha o espaço que combina com o seu acesso.</p>
        </div>

        <div className="school-portal-options">
          <article className="school-portal-card school-portal-teacher">
            <span className="school-portal-card-icon"><BookOpen size={25} /></span>
            <span className="school-portal-card-label">PARA A EQUIPE ESCOLAR</span>
            <h2>Portal do Professor</h2>
            <p>Turmas, chamadas, calendário e registros pedagógicos reunidos em um só lugar.</p>
            <Link className="button" to="/portal/login">
              Acessar como professor <ArrowRight size={17} />
            </Link>
          </article>

          <article className="school-portal-card school-portal-student">
            <span className="school-portal-card-icon"><GraduationCap size={26} /></span>
            <span className="school-portal-card-label">PARA ALUNOS E FAMÍLIAS</span>
            <h2>Portal do Aluno</h2>
            <p>Um espaço simples para acompanhar notas, frequência e comunicados da escola.</p>
            <Link className="button secondary" to="/portal/aluno">
              Conhecer o portal do aluno <ArrowRight size={17} />
            </Link>
            <span className="school-portal-coming">Acesso em preparação</span>
          </article>
        </div>

        <p className="school-portal-footnote">
          {school.city} · Um espaço de cuidado, aprendizagem e parceria.
        </p>
      </section>
    </main>
  );
}
