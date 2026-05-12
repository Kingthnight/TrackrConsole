import { z } from "zod";
import {
  PRIORITY_VALUES,
  STATUS_VALUES,
  TEAM_VALUES,
} from "./constants.js";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

const normalizedTagsSchema = z
  .array(z.string().trim().min(1).max(24))
  .max(6)
  .transform((tags) => [...new Set(tags)]);

export const createTaskSchema = z.object({
  title: z.string().trim().min(6).max(120),
  description: z.string().trim().min(20).max(1200),
  status: z.enum(STATUS_VALUES),
  priority: z.enum(PRIORITY_VALUES),
  assignee: z.string().trim().min(2).max(60),
  team: z.enum(TEAM_VALUES),
  storyPoints: z.coerce.number().int().min(1).max(13),
  dueDate: z
    .string()
    .regex(datePattern, "Use YYYY-MM-DD for dueDate.")
    .optional()
    .nullable(),
  repo: z.string().trim().min(2).max(60),
  branch: z.string().trim().min(3).max(80),
  tags: normalizedTagsSchema,
});

export const updateTaskSchema = z
  .object({
    status: z.enum(STATUS_VALUES).optional(),
    priority: z.enum(PRIORITY_VALUES).optional(),
    assignee: z.string().trim().min(2).max(60).optional(),
    storyPoints: z.coerce.number().int().min(1).max(13).optional(),
    dueDate: z
      .string()
      .regex(datePattern, "Use YYYY-MM-DD for dueDate.")
      .nullable()
      .optional(),
  })
  .refine((payload) => Object.keys(payload).length > 0, {
    message: "At least one field is required.",
  });
