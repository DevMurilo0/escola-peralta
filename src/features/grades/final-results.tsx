import { useState } from "react";
import type { Enrollment, Grade } from "@/shared/academic/types";
import { gradeSubjects } from "@/shared/academic/subjects";
import { alphabetical, callNumber, termNames } from "@/shared/academic/utils";
const FINAL_PASSING_GRADE = 6;
const formatAverage = (value: number) => value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 });
export default function FinalResults({ enrollments, grades }: { enrollments: Enrollment[]; grades: Grade[] }) {
  const [subject, setSubject] = useState<string>("Língua Portuguesa");
  const relevant = grades.filter(g => (g.subject ?? "Geral") === subject);
  const byStudent = new Map<string, Map<number, number | null>>();
  for (const grade of relevant) {
    if (!byStudent.has(grade.student_id)) byStudent.set(grade.student_id, new Map());
    byStudent.get(grade.student_id)!.set(grade.term, grade.average);
  }
  return <section className="panel"><h2>Resultado final por disciplina</h2>
    <p className="muted">Selecione uma disciplina para consultar as médias dos quatro bimestres. Média anual = (I + II + III + IV) ÷ 4.</p>
    <label className="grade-subject-picker">Disciplina<select value={subject} onChange={e => setSubject(e.target.value)}>
      {gradeSubjects.map(item => <option key={item} value={item}>{item}</option>)}
      {grades.some(grade => (grade.subject ?? "Geral") === "Geral") && <option value="Geral">Notas anteriores</option>}
    </select></label>
    {!enrollments.length ? <p className="empty">Nenhum aluno cadastrado.</p> : <div className="table-scroll"><table className="final-results">
      <thead><tr><th>Nº</th><th>Aluno</th>{termNames.map(name => <th key={name}>{name}</th>)}<th>Média anual</th><th>Situação</th></tr></thead>
      <tbody>{alphabetical(enrollments).map((e, index) => {
        const values = [1, 2, 3, 4].map(term => byStudent.get(e.student_id)?.get(term) ?? null);
        const complete = values.every((value): value is number => value !== null);
        const annualAverage = complete ? values.reduce((sum, value) => sum + value, 0) / 4 : null;
        return <tr key={e.id}><td className="call-number">{callNumber(index)}</td><th scope="row">{e.students.full_name}</th>
          {values.map((value, i) => <td key={i}>{value === null ? "—" : formatAverage(Number(value))}</td>)}
          <td>{annualAverage === null ? "—" : formatAverage(annualAverage)}</td>
          <td>{annualAverage === null ? "Em andamento" : annualAverage >= FINAL_PASSING_GRADE ? "Aprovado" : "Abaixo da média"}</td></tr>;
      })}</tbody>
    </table></div>}
    <small className="muted">A situação final exibida se refere apenas à disciplina selecionada. A escola deve confirmar os critérios de aprovação.</small>
  </section>;
}
