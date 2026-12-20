import { todayRecife } from "@/shared/academic/utils";

const today = todayRecife();
const schoolYear = Number(today.slice(0, 4));

export const classAId = "20000000-0000-4000-8000-000000000001";
export const classBId = "20000000-0000-4000-8000-000000000002";

export const fixtureEnrollmentsA = [
  {
    id: "30000000-0000-4000-8000-000000000001",
    student_id: "10000000-0000-4000-8000-000000000001",
    status: "active",
    students: {
      id: "10000000-0000-4000-8000-000000000001",
      full_name: "Alice Exemplo",
      birth_date: today,
      active: true,
    },
  },
  {
    id: "30000000-0000-4000-8000-000000000002",
    student_id: "10000000-0000-4000-8000-000000000002",
    status: "active",
    students: {
      id: "10000000-0000-4000-8000-000000000002",
      full_name: "Bruno Exemplo",
      birth_date: "2018-05-18",
      active: true,
    },
  },
  {
    id: "30000000-0000-4000-8000-000000000003",
    student_id: "10000000-0000-4000-8000-000000000003",
    status: "active",
    students: {
      id: "10000000-0000-4000-8000-000000000003",
      full_name: "Clara Exemplo",
      birth_date: "2018-09-22",
      active: true,
    },
  },
];

export const fixtureEnrollmentsB = [
  {
    id: "30000000-0000-4000-8000-000000000004",
    student_id: "10000000-0000-4000-8000-000000000004",
    status: "active",
    students: {
      id: "10000000-0000-4000-8000-000000000004",
      full_name: "Diego Exemplo",
      birth_date: "2017-03-02",
      active: true,
    },
  },
  {
    id: "30000000-0000-4000-8000-000000000005",
    student_id: "10000000-0000-4000-8000-000000000005",
    status: "active",
    students: {
      id: "10000000-0000-4000-8000-000000000005",
      full_name: "Elena Exemplo",
      birth_date: "2017-07-11",
      active: true,
    },
  },
];

export const fixtureClasses = [
  {
    id: classAId,
    name: "3º Ano A",
    grade_level: "3º Ano",
    shift: "Manhã",
    school_year: schoolYear,
    active: true,
    enrollments: fixtureEnrollmentsA,
    teacher_classes: [],
  },
  {
    id: classBId,
    name: "5º Ano B",
    grade_level: "5º Ano",
    shift: "Tarde",
    school_year: schoolYear,
    active: true,
    enrollments: fixtureEnrollmentsB,
    teacher_classes: [],
  },
];

export const fixtureSessions = [
  {
    id: "40000000-0000-4000-8000-000000000001",
    class_id: classAId,
    date: today,
    term: 1,
    updated_at: today,
    attendance_records: [
      {
        student_id: fixtureEnrollmentsA[0].student_id,
        status: "present" as const,
      },
      {
        student_id: fixtureEnrollmentsA[1].student_id,
        status: "absent" as const,
      },
    ],
  },
];

export const fixtureDirectory = fixtureClasses.flatMap((schoolClass) =>
  schoolClass.enrollments.map((enrollment) => ({
    id: enrollment.id,
    student_id: enrollment.student_id,
    status: enrollment.status,
    school_year: schoolClass.school_year,
    students: enrollment.students,
    classes: {
      id: schoolClass.id,
      name: schoolClass.name,
      grade_level: schoolClass.grade_level,
      active: schoolClass.active,
    },
  })),
);
