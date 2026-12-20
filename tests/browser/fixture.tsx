import { BrowserRouter, Route, Routes, useLocation, useParams } from "react-router-dom";
import { createRoot } from "react-dom/client";
import { PortalShell } from "@/components/portal-shell";
import { ClassWorkspace } from "@/features/classes/class-workspace";
import Dashboard from "@/pages/Dashboard";
import ClassesList from "@/pages/ClassesList";
import Calendar from "@/pages/Calendar";
import StudentsDirectory from "@/pages/StudentsDirectory";
import PortalHub from "@/pages/PortalHub";
import StudentPortal from "@/pages/StudentPortal";
import { fixtureClasses, fixtureSessions } from "./fixture-data";

function ClassFixture() {
  const { id } = useParams();
  const schoolClass =
    fixtureClasses.find((item) => item.id === id) ?? fixtureClasses[0];
  const enrollments = schoolClass.enrollments;
  const sessions = fixtureSessions.filter(
    (session) => session.class_id === schoolClass.id,
  );

  return (
    <ClassWorkspace
      schoolClass={schoolClass}
      enrollments={enrollments}
      grades={[]}
      sessions={sessions}
      minimum={6}
      teachers="Ana Oliveira (Teste)"
      canManage
    />
  );
}

function Destination({ title }: { title: string }) {
  return (
    <section className="panel">
      <h1>{title}</h1>
    </section>
  );
}

function FixtureRoutes() {
  const { pathname } = useLocation();
  if (pathname === "/portal-escola" || (pathname === "/portal/aluno" || pathname.startsWith("/portal/aluno/"))) {
    return (
      <Routes>
        <Route path="/portal-escola" element={<PortalHub />} />
        <Route path="/portal/aluno/*" element={<StudentPortal />} />
        <Route path="*" element={<Destination title="Página não encontrada" />} />
      </Routes>
    );
  }
  return (
    <PortalShell name="Ana Oliveira (Teste)" admin>
      <Routes>
        <Route path="/" element={<ClassFixture />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/portal" element={<Dashboard />} />
        <Route path="/portal/turmas" element={<ClassesList />} />
        <Route path="/portal/turmas/:id" element={<ClassFixture />} />
        <Route path="/portal/alunos" element={<StudentsDirectory />} />
        <Route path="/portal/calendario" element={<Calendar />} />
        <Route path="/portal/perfil" element={<Destination title="Perfil" />} />
        <Route path="/portal/admin" element={<Destination title="Administração" />} />
        <Route path="/portal/login" element={<Destination title="Acesso ao portal" />} />
        <Route path="*" element={<Destination title="Página não encontrada" />} />
      </Routes>
    </PortalShell>
  );
}

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <FixtureRoutes />
  </BrowserRouter>,
);
