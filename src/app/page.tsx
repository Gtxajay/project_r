
"use client";

import { useState } from "react";

const subjects = [
  {
    name: "Java",
    category: "Programming",
    semester: "Semester 3",
    description: "Programming concepts, important questions and preparation materials.",
    code: "JAVA",
  },
  {
    name: "DBMS",
    category: "Database",
    semester: "Semester 3",
    description: "Database concepts, SQL, notes and exam preparation.",
    code: "DBMS",
  },
  {
    name: "Mathematics",
    category: "Core Subject",
    semester: "Semester 2",
    description: "Unit-wise explanations, important questions and study notes.",
    code: "MATH",
  },
];

export default function Home() {
  const [search, setSearch] = useState("");

  const filteredSubjects = subjects.filter((subject) =>
    `${subject.name} ${subject.category} ${subject.semester}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen">
      {/* Navigation */}
      <header className="border-b border-border bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
          <a href="#" className="text-2xl font-bold tracking-tight text-primary">
            Project_R<span className="text-blue-500">.</span>
          </a>

          <div className="hidden items-center gap-8 text-sm font-medium text-muted sm:flex">
            <a href="#subjects" className="transition hover:text-primary">
              Subjects
            </a>
            <a href="#about" className="transition hover:text-primary">
              About
            </a>
          </div>

          <a
            href="#subjects"
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-hover"
          >
            Explore Materials
          </a>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-6 pb-20 pt-20 lg:px-8 lg:pb-28 lg:pt-28">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full border border-blue-100 bg-accent px-4 py-2 text-sm font-medium text-primary">
            Your Academic Resource Hub
          </span>

          <h1 className="mt-7 text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Everything you need
            <br />
            to prepare <span className="text-primary">better.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-muted sm:text-lg">
            Find organized study materials, important questions, preparation
            notes and recommended learning resources in one place.
          </p>

          <a
            href="#subjects"
            className="mt-9 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 font-medium text-white transition hover:bg-primary-hover"
          >
            Explore Subjects
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      {/* Subjects Section */}
      <section id="subjects" className="border-t border-border bg-white py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                Browse Resources
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
                Explore Subjects
              </h2>

              <p className="mt-3 text-muted">
                Find study materials organized by subject.
              </p>
            </div>

            <div className="w-full sm:max-w-sm">
              <label
                htmlFor="subject-search"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                Search subjects
              </label>

              <div className="flex items-center gap-3 rounded-lg border border-border bg-background px-4 py-3 transition focus-within:border-primary">
                <span aria-hidden="true" className="text-muted">
                  ⌕
                </span>

                <input
                  id="subject-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search Java, DBMS..."
                  className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
                />
              </div>
            </div>
          </div>

          {/* Subject Cards */}
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSubjects.map((subject) => (
              <article
                key={subject.code}
                className="group rounded-xl border border-border bg-white p-7 transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent text-sm font-bold text-primary">
                    {subject.code.slice(0, 2)}
                  </div>

                  <span className="rounded-full bg-background px-3 py-1 text-xs font-medium text-muted">
                    {subject.semester}
                  </span>
                </div>

                <p className="mt-7 text-xs font-semibold uppercase tracking-wider text-primary">
                  {subject.category}
                </p>

                <h3 className="mt-2 text-xl font-bold text-foreground">
                  {subject.name}
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted">
                  {subject.description}
                </p>
              </article>
            ))}
          </div>

          {filteredSubjects.length === 0 && (
            <p className="mt-10 text-center text-muted">
              No matching subjects found. Try another search.
            </p>
          )}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="rounded-2xl bg-primary px-8 py-12 text-white sm:px-14 sm:py-16">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-200">
              About Project_R
            </p>

            <h2 className="mt-4 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">
              Making academic resources easier to find.
            </h2>

            <p className="mt-5 max-w-2xl leading-8 text-blue-100">
              Project_R brings study materials and useful learning resources
              together in an organized space, helping students spend less time
              searching and more time learning.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-7 text-sm text-muted sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p className="font-semibold text-primary">Project_R.</p>
          <p>Academic resources, organized in one place.</p>
        </div>
      </footer>
    </main>
  );
}
