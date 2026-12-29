export interface TeamProfile {
  id: string;
  name: string;
  role: string;
  description?: string;
  quoteIsOwnWords?: boolean;
  objectPosition?: string;
  imageSrc: string;
  imageAlt: string;
}

export const FEATURED_LEAD: TeamProfile = {
  id: "raghul",
  name: "Raghul",
  role: "Knowledge Lead",
  description:
    "Having the notes doesn't mean you know the subject. Reading them doesn't mean you've mastered it. Understanding, practising, and applying what you learn — That's what separates success from failure.",
  imageSrc: "/images/team/raghulimage.jpeg",
  imageAlt: "Portrait of Raghul, Knowledge Lead",
};

export const TEAM_MEMBERS: readonly TeamProfile[] = [
  {
    id: "member-2",
    name: "Ajay",
    role: "Backend Developer",
    objectPosition: "50% 20%",
    imageSrc: "/images/team/member-4-placeholder.svg",
    imageAlt: "Portrait of Ajay, Backend Developer",
  },
  {
    id: "member-3",
    name: "Movin",
    role: "Frontend Developer & Research Contributor",
    objectPosition: "50% 20%",
    imageSrc: "/images/team/movin2.jpg",
    imageAlt:
      "Portrait of Movin, Frontend Developer and Research Contributor",
  },
  {
    id: "member-4",
    name: "Santhosh Kumar",
    role: "DBMS Contributor & UI/UX Designer",
    objectPosition: "50% 10%",
    imageSrc: "/images/team/san11.jpg",
    imageAlt:
      "Portrait of Santhosh Kumar, DBMS Contributor and UI/UX Designer",
  },
  {
    id: "member-5",
    name: "Sridhar",
    role: "Supporter & Frontend Developer",
    objectPosition: "50% 20%",
    imageSrc: "/images/team/sridhar11.jpg",
    imageAlt: "Portrait of Sridhar, Supporter and Frontend Developer",
  },
];
