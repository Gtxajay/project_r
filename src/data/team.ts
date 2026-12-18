export interface TeamProfile {
  id: string;
  name: string;
  role: string;
  description?: string;
  imageSrc: string;
  imageAlt: string;
}

export const FEATURED_LEAD: TeamProfile = {
  id: "raghul",
  name: "Raghul",
  role: "Knowledge Lead",
  description:
    "Having the notes doesn't mean you know the subject. Reading them doesn't mean you've mastered it. Understanding, practising, and applying what you learn — That's what separates success from failure.",
  imageSrc: "/images/team/raghul1.jpg",
  imageAlt: "Portrait placeholder for Raghul, Knowledge Lead",
};

export const TEAM_MEMBERS: readonly TeamProfile[] = [
  {
    id: "member-2",
    name: "Ajay",
    role: "Backend Developer",
    imageSrc: "/images/team/member-4-placeholder.svg",
    imageAlt: "Portrait placeholder for Ajay, Backend Developer",
  },
  {
    id: "member-3",
    name: "Movin",
    role: "Frontend Developer & Research Contributor",
    imageSrc: "/images/team/movin2.jpg",
    imageAlt:
      "Portrait of Movin, Frontend Developer and Research Contributor",
  },
  {
    id: "member-4",
    name: "Santhosh Kumar",
    role: "DBMS Contributor & UI/UX Designer",
    imageSrc: "/images/team/san3.jpg",
    imageAlt:
      "Portrait of Santhosh Kumar, DBMS Contributor and UI/UX Designer",
  },
  {
    id: "member-5",
    name: "Sridhar",
    role: "Supporter & Frontend Developer",
    imageSrc: "/images/team/member-4-placeholder.svg",
    imageAlt:
      "Portrait of Team Member 5, Supporter and Frontend Developer",
  },
];
