import { z } from "zod";
import { ICON_NAMES } from "./icons";

const phoneRegex = /^[+()\d\s.-]{7,25}$/;

/** Shared by the client form and the API route. */
export const appointmentSchema = z.object({
  service: z.string().trim().min(1, "Please select a service.").max(80).regex(/^[a-z0-9-]+$/, "Please select a service."),
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(80, "Please keep your name under 80 characters.")
    .regex(/^[^\r\n<>]+$/, "Please remove special characters from your name."),
  email: z.string().trim().max(160).email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid phone number.")
    .refine((v) => v.replace(/\D/g, "").length >= 10, "Please enter a valid phone number."),
  details: z.string().trim().max(1500, "Please keep details under 1,500 characters.").optional().or(z.literal("")),
  company: z.string().max(500).optional(), // honeypot (checked before validation)
});
export type AppointmentInput = z.infer<typeof appointmentSchema>;

const imageField = z
  .string()
  .max(500)
  .refine((v) => v === "" || /^\/api\/uploads\/(pages|gallery|products|misc)\/[a-z0-9-]+\.(jpg|png|webp|gif)$/.test(v) || /^\/images\/site\/[a-z0-9-]+\.(webp|jpg|png)$/.test(v) || /^https:\/\/images\.unsplash\.com\//.test(v), "Invalid image.");

export const serviceSchema = z.object({
  title: z.string().trim().min(2, "Title is required.").max(90),
  slug: z
    .string()
    .trim()
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and dashes.")
    .optional()
    .or(z.literal("")),
  division: z.enum(["document-concierge", "residential-services"]),
  description: z.string().trim().min(10, "Add a short description.").max(400),
  image: imageField,
  icon: z.enum(ICON_NAMES as [string, ...string[]]),
  isActive: z.boolean(),
});
export type ServiceInput = z.infer<typeof serviceSchema>;

export const testimonialSchema = z.object({
  customerName: z.string().trim().min(2, "Name is required.").max(80),
  content: z.string().trim().min(10, "Add the review text.").max(900),
  serviceCategory: z.string().trim().max(90),
  image: imageField,
  isPublished: z.boolean(),
});
export type TestimonialInput = z.infer<typeof testimonialSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(160),
  password: z.string().min(1).max(200),
});
