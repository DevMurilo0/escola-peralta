import { ArrowLeft, Bell, CalendarCheck, ChartNoAxesColumnIncreasing, GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  { icon: ChartNoAxesColumnIncreasing, title: "Notas", text: "Resultados e evolução da aprendizagem." },
  { icon: CalendarCheck, title: "Frequência", text: "Acompanhamento da presença nas aulas." },
  { icon: Bell, title: "Comunicados", text: "Informações importantes da escola e da turma." },
];

export default function StudentPortal() {
  return (
    <main id="main" className="student-portal-page">
      <Link className="school-portal-back" to="/portal-escola">
        <ArrowLeft size={17} aria-hidden="true" />
        Voltar à escolha de portais
      </Link>

      <section className="student-portal-card">
        <span className="student-portal-icon"><GraduationCap size={30} /></span>
        <span className="school-portal-kicker">PORTAL DO ALUNO</span>
        <h1>Um espaço para acompanhar cada conquista.</h1>
        <p className="student-portal-intro">
          Estamos preparando uma área clara e segura para alunos e famílias acompanharem a vida escolar.
        </p>

        <div className="student-portal-features">
          {features.map(({ icon: Icon, title, text }) => (
            <article key={title}>
              <Icon size={20} aria-hidden="true" />
              <div><h2>{title}</h2><p>{text}</p></div>
            </article>
          ))}
        </div>

        <p className="student-portal-status" role="status">
          O acesso será liberado quando a estrutura de contas e dados dos alunos estiver pronta.
        </p>
        <Link className="button secondary" to="/portal-escola">
          Voltar ao Portal da Escola
        </Link>
      </section>
    </main>
  );
}
