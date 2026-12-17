import type {
  DerivedExamUnit,
  ExamCoverage,
  ExamType,
  Subject,
} from "@/types/subject";

export const EXAM_COVERAGE: Readonly<Record<ExamType, ExamCoverage>> = {
  cat1: {
    exam: "cat1",
    label: "CAT 1",
    summary: "Units 1, 2, and first half of Unit 3",
    units: [
      { unitNumber: 1, portion: "full" },
      { unitNumber: 2, portion: "full" },
      { unitNumber: 3, portion: "first-half" },
    ],
  },
  cat2: {
    exam: "cat2",
    label: "CAT 2",
    summary: "Second half of Unit 3, Units 4, and 5",
    units: [
      { unitNumber: 3, portion: "second-half" },
      { unitNumber: 4, portion: "full" },
      { unitNumber: 5, portion: "full" },
    ],
  },
  semester: {
    exam: "semester",
    label: "Semester Exam",
    summary: "Units 1–5",
    units: [
      { unitNumber: 1, portion: "full" },
      { unitNumber: 2, portion: "full" },
      { unitNumber: 3, portion: "full" },
      { unitNumber: 4, portion: "full" },
      { unitNumber: 5, portion: "full" },
    ],
  },
};

export function getExamCoverage(exam: ExamType): ExamCoverage {
  return EXAM_COVERAGE[exam];
}

export function getExamUnits(
  subject: Subject,
  exam: ExamType,
): DerivedExamUnit[] {
  const coverage = EXAM_COVERAGE[exam];
  const unitsByNumber = new Map(
    subject.units.map((unit) => [unit.number, unit] as const),
  );

  return coverage.units.flatMap(({ unitNumber, portion }) => {
    const unit = unitsByNumber.get(unitNumber);
    return unit ? [{ unit, portion }] : [];
  });
}

const SUBJECTS: Subject[] = [
  {
    slug: "java",
    name: "Java",
    category: "Programming",
    semester: 3,
    academicYear: "2026–27",
    description:
      "Object-oriented programming fundamentals, exception handling, collections, and semester exam preparation.",
    units: [
      {
        number: 1,
        title: "Java Fundamentals & OOP Basics",
        summary: "Sample unit outline covering core syntax and object basics.",
        importantTopics: [
          "JVM, JRE, and JDK overview",
          "Data types, operators, and control flow",
          "Classes, objects, and constructors",
          "Method overloading and static members",
        ],
        diagramNotes: [],
        isSample: true,
      },
      {
        number: 2,
        title: "Inheritance, Interfaces & Packages",
        summary:
          "Sample unit outline covering code reuse and abstraction mechanisms.",
        importantTopics: [
          "Single, multilevel, and hierarchical inheritance",
          "Method overriding and dynamic dispatch",
          "Abstract classes vs interfaces",
          "Packages and access modifiers",
        ],
        diagramNotes: [],
        isSample: true,
      },
      {
        number: 3,
        title: "Exception Handling & Multithreading",
        summary:
          "Sample unit outline covering runtime error handling and concurrent execution.",
        importantTopics: [
          "Checked vs unchecked exceptions",
          "try-catch-finally, throw, and throws",
          "Thread lifecycle and Runnable interface",
          "Synchronization basics",
        ],
        diagramNotes: [],
        isSample: true,
      },
      {
        number: 4,
        title: "I/O Streams, Generics & Collections",
        summary:
          "Sample unit outline covering file handling and standard data structures.",
        importantTopics: [
          "Byte and character streams",
          "Generic classes and methods",
          "List, Set, and Map interfaces",
          "Iterators and Comparators",
        ],
        diagramNotes: [],
        isSample: true,
      },
      {
        number: 5,
        title: "Lambda Expressions, Streams & JDBC Basics",
        summary:
          "Sample unit outline covering modern Java utilities and database connectivity.",
        importantTopics: [
          "Functional interfaces and lambda syntax",
          "Stream API basics",
          "JDBC architecture and steps",
          "PreparedStatement overview",
        ],
        diagramNotes: [],
        isSample: true,
      },
    ],
    materials: [
      {
        id: "java-cat1-notes",
        title: "CAT 1 Unit Notes (Pending)",
        type: "notes",
        description:
          "Placeholder slot for verified CAT 1 study notes. No file linked yet.",
        examCategory: "cat1",
        reviewStatus: "unreviewed",
        href: undefined,
      },
      {
        id: "java-cat2-questions",
        title: "CAT 2 Topic Question Bank (Pending)",
        type: "questions",
        description:
          "Placeholder slot for faculty-reviewed CAT 2 practice topics. No file linked yet.",
        examCategory: "cat2",
        reviewStatus: "unreviewed",
        href: undefined,
      },
      {
        id: "java-semester-pdf",
        title: "Semester Preparation Pack (Pending)",
        type: "pdf",
        description:
          "Placeholder slot for consolidated semester reference material. No file linked yet.",
        examCategory: "semester",
        reviewStatus: "unreviewed",
        href: undefined,
      },
    ],
    youtubeResources: [],
  },
  {
    slug: "dbms",
    name: "DBMS",
    category: "Database",
    semester: 3,
    academicYear: "2026–27",
    description:
      "Relational modeling, SQL queries, normalization, transactions, and exam preparation.",
    units: [
      {
        number: 1,
        title: "Database Architecture & ER Modeling",
        summary:
          "Sample unit outline covering database concepts and entity-relationship design.",
        importantTopics: [
          "Database system architecture and data independence",
          "Data models and schemas",
          "ER diagrams, entities, attributes, and cardinality",
          "Extended ER features and ER-to-relational mapping",
        ],
        diagramNotes: [],
        isSample: true,
      },
      {
        number: 2,
        title: "Relational Model & SQL",
        summary:
          "Sample unit outline covering relational algebra and structured queries.",
        importantTopics: [
          "Relational model constraints and keys",
          "Relational algebra operations",
          "SQL DDL, DML, and aggregate queries",
          "Joins, nested queries, and views",
        ],
        diagramNotes: [],
        isSample: true,
      },
      {
        number: 3,
        title: "Functional Dependencies & Normalization",
        summary:
          "Sample unit outline covering schema refinement and decomposition.",
        importantTopics: [
          "Functional dependencies and closure",
          "1NF, 2NF, 3NF, and BCNF",
          "Lossless-join and dependency preservation",
          "Multivalued dependencies and 4NF",
        ],
        diagramNotes: [],
        isSample: true,
      },
      {
        number: 4,
        title: "Transaction Management & Concurrency Control",
        summary:
          "Sample unit outline covering ACID properties and concurrent schedules.",
        importantTopics: [
          "Transaction states and ACID properties",
          "Serializability and precedence graphs",
          "Two-phase locking (2PL) protocols",
          "Deadlock handling and timestamp ordering",
        ],
        diagramNotes: [],
        isSample: true,
      },
      {
        number: 5,
        title: "Recovery Systems & Indexing",
        summary:
          "Sample unit outline covering crash recovery and storage indexing.",
        importantTopics: [
          "Log-based recovery and checkpoints",
          "B-Tree and B+ Tree indexing",
          "Static and dynamic hashing",
          "Query processing overview",
        ],
        diagramNotes: [],
        isSample: true,
      },
    ],
    materials: [
      {
        id: "dbms-cat1-notes",
        title: "CAT 1 Unit Notes (Pending)",
        type: "notes",
        description:
          "Placeholder slot for verified CAT 1 study notes. No file linked yet.",
        examCategory: "cat1",
        reviewStatus: "unreviewed",
        href: undefined,
      },
      {
        id: "dbms-cat2-questions",
        title: "CAT 2 Topic Question Bank (Pending)",
        type: "questions",
        description:
          "Placeholder slot for faculty-reviewed CAT 2 practice topics. No file linked yet.",
        examCategory: "cat2",
        reviewStatus: "unreviewed",
        href: undefined,
      },
      {
        id: "dbms-semester-pdf",
        title: "Semester Preparation Pack (Pending)",
        type: "pdf",
        description:
          "Placeholder slot for consolidated semester reference material. No file linked yet.",
        examCategory: "semester",
        reviewStatus: "unreviewed",
        href: undefined,
      },
    ],
    youtubeResources: [],
  },
  {
    slug: "mathematics",
    name: "Mathematics",
    category: "Core Subject",
    semester: 2,
    academicYear: "2026–27",
    description:
      "Unit-wise syllabus topics, core theorems, problem-solving focus areas, and study notes.",
    units: [
      {
        number: 1,
        title: "Matrices & Linear Algebra",
        summary:
          "Sample unit outline covering eigenvalues, eigenvectors, and canonical forms.",
        importantTopics: [
          "Eigenvalues and eigenvectors",
          "Cayley-Hamilton theorem",
          "Diagonalization of matrices",
          "Quadratic forms and canonical reduction",
        ],
        diagramNotes: [],
        isSample: true,
      },
      {
        number: 2,
        title: "Differential Equations",
        summary:
          "Sample unit outline covering higher-order linear differential equations.",
        importantTopics: [
          "Higher-order linear ODEs with constant coefficients",
          "Method of variation of parameters",
          "Cauchy-Euler equations",
          "Simultaneous linear differential equations",
        ],
        diagramNotes: [],
        isSample: true,
      },
      {
        number: 3,
        title: "Multivariable Calculus & Vector Calculus",
        summary:
          "Sample unit outline covering partial derivatives and vector theorems.",
        importantTopics: [
          "Partial derivatives, Jacobians, and extrema",
          "Gradient, divergence, and curl",
          "Line and surface integrals",
          "Green's, Gauss', and Stokes' theorems",
        ],
        diagramNotes: [],
        isSample: true,
      },
      {
        number: 4,
        title: "Analytic Functions & Complex Integration",
        summary:
          "Sample unit outline covering complex differentiation and contour integrals.",
        importantTopics: [
          "Cauchy-Riemann equations and harmonic functions",
          "Conformal mapping basics",
          "Cauchy's integral theorem and formula",
          "Taylor and Laurent series, residues",
        ],
        diagramNotes: [],
        isSample: true,
      },
      {
        number: 5,
        title: "Laplace Transforms",
        summary:
          "Sample unit outline covering transforms and their application to ODEs.",
        importantTopics: [
          "Laplace transforms of standard functions",
          "Shifting theorems and transforms of derivatives",
          "Inverse Laplace transforms and convolution",
          "Solving ODEs using Laplace transforms",
        ],
        diagramNotes: [],
        isSample: true,
      },
    ],
    materials: [
      {
        id: "math-cat1-notes",
        title: "CAT 1 Unit Notes (Pending)",
        type: "notes",
        description:
          "Placeholder slot for verified CAT 1 study notes. No file linked yet.",
        examCategory: "cat1",
        reviewStatus: "unreviewed",
        href: undefined,
      },
      {
        id: "math-cat2-questions",
        title: "CAT 2 Topic Question Bank (Pending)",
        type: "questions",
        description:
          "Placeholder slot for faculty-reviewed CAT 2 practice topics. No file linked yet.",
        examCategory: "cat2",
        reviewStatus: "unreviewed",
        href: undefined,
      },
      {
        id: "math-semester-pdf",
        title: "Semester Preparation Pack (Pending)",
        type: "pdf",
        description:
          "Placeholder slot for consolidated semester reference material. No file linked yet.",
        examCategory: "semester",
        reviewStatus: "unreviewed",
        href: undefined,
      },
    ],
    youtubeResources: [],
  },
];

export function getAllSubjects(): Subject[] {
  return SUBJECTS;
}

export function getSubjectBySlug(slug: string): Subject | undefined {
  return SUBJECTS.find((subject) => subject.slug === slug);
}
