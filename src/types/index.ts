import { z } from "zod";

export const contactFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { message: "Name must be at least 2 characters" })
    .max(100, { message: "Name must be under 100 characters" }),
  email: z
    .string()
    .trim()
    .email({ message: "Please enter a valid email address" }),
  companyName: z
    .string()
    .trim()
    .max(100, { message: "Company name must be under 100 characters" })
    .optional(),
  service: z
    .string()
    .min(1, { message: "Please select a service" }),
  budget: z.string().optional(),
  message: z
    .string()
    .trim()
    .min(20, { message: "Please provide at least 20 characters describing your project" })
    .max(2000, { message: "Message cannot exceed 2000 characters" }),
  // Honeypot field for anti-spam
  websiteUrl: z.string().max(0, { message: "Spam detected" }).optional(),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;

export interface ServiceItem {
  id: string;
  title: string;
  badge: string;
  description: string;
  capabilities: string[];
  icon: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  classification: "Client Production" | "Internal R&D" | "Showcase Platform";
  description: string;
  highlights: string[];
  technologies: string[];
  demoUrl?: string;
  githubUrl?: string;
  imageAlt: string;
}

export interface ProcessStage {
  step: string;
  title: string;
  timeline: string;
  description: string;
  deliverables: string[];
}
