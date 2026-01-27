export interface User {
  id: string;
  name: string;
  email: string;
  college: string;
  domain: string;
  skillLevel: "beginner" | "intermediate" | "advanced";
  internshipId: string;
  currentWeek: number;
  startDate: string;
  endDate: string;
  finalScore: number | null;
  certificateId: string | null;
}

export const currentUser: User = {
  id: "user-001",
  name: "Alex Johnson",
  email: "alex.johnson@example.com",
  college: "Tech University",
  domain: "Frontend Development",
  skillLevel: "intermediate",
  internshipId: "intern-001",
  currentWeek: 3,
  startDate: "2026-01-01",
  endDate: "2026-02-28",
  finalScore: null,
  certificateId: null,
};

export const internship = {
  id: "intern-001",
  name: "Frontend Development Internship",
  description: "Master modern frontend technologies through hands-on projects",
  duration: "8 weeks",
  totalWeeks: 8,
};
