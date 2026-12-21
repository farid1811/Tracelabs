import { z } from "zod";

export const contactFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { message: "Please enter your name (at least 2 characters)." })
    .max(100, { message: "Name must be under 100 characters." }),
  email: z
    .string()
    .trim()
    .email({ message: "Please enter a valid business or personal email address." }),
  companyName: z
    .string()
    .trim()
    .max(100, { message: "Company or organization name must be under 100 characters." })
    .optional(),
  service: z
    .string()
    .min(1, { message: "Please select a service or area of interest." }),
  budget: z.string().optional(),
  timeline: z.string().optional(),
  message: z
    .string()
    .trim()
    .min(20, { message: "Please describe your challenge or requirements (at least 20 characters)." })
    .max(2500, { message: "Project description cannot exceed 2500 characters." }),
  // Anti-spam honeypot field
  websiteUrl: z.string().max(0, { message: "Spam detected" }).optional(),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;

export interface BusinessProblem {
  number: string;
  title: string;
  description: string;
  impact: string;
  icon: "Layers" | "Database" | "Workflow";
}

export interface ServiceCategory {
  id: string;
  /** URL halaman detail: /services/[slug] */
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  shortDescription: string;
  overview: string;
  businessBenefit: string;
  services: string[];
  problemsAddressed: string[];
  deliverables: string[];
  useCases: {
    title: string;
    scenario: string;
  }[];
  icon: "Code2" | "BarChart3" | "Bot" | "Workflow" | "Compass" | "Boxes";
}

export interface SolutionDomain {
  id: string;
  number: string;
  title: string;
  businessNeed: string;
  summary: string;
  involvedCapabilities: string[];
  architectureSteps: {
    step: string;
    capability: string;
    detail: string;
  }[];
  illustrativeUseCase: {
    label: string;
    problem: string;
    approach: string[];
    outcome: string;
  };
  icon: "Building2" | "LineChart" | "Repeat" | "Sparkles" | "Network" | "Rocket";
}

export interface ProcessStage {
  step: string;
  title: string;
  description: string;
  focus: string[];
}

export interface DifferentiatorItem {
  number: string;
  title: string;
  description: string;
}
