import { z } from "zod";

export const contactFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { message: "Please tell us your name (at least 2 characters)" })
    .max(100, { message: "Name must be under 100 characters" }),
  email: z
    .string()
    .trim()
    .email({ message: "Please enter a valid email address so we can reply" }),
  companyName: z
    .string()
    .trim()
    .max(100, { message: "Company name must be under 100 characters" })
    .optional(),
  service: z
    .string()
    .min(1, { message: "Please let us know what kind of help you're looking for" }),
  budget: z.string().optional(),
  message: z
    .string()
    .trim()
    .min(20, { message: "Please tell us a little more about your project (at least 20 characters)" })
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
  classification: "Live Product" | "Internal R&D" | "Showcase Platform";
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
