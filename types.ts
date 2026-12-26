export interface FormSubmissionRecord {
  id: string;
  date: string;
  name: string;
  email: string;
  choice: string;
  message: string;
  aiSummary: string;
  storageTarget?: "google-sheets" | "local-fallback";
}

export const EVENT_CHOICES = [
  "Annual Science & Tech Fair",
  "Inter-House Coding Hackathon",
  "Spring Robotics Showcase",
  "School Cultural & Debate Night",
  "Eco Campus Volunteer Day",
] as const;
