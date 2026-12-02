// import { z } from 'zod';

// // Empty strings become null; `undefined` stays undefined so PATCH requests never overwrite untouched fields.
// const clean = (v) => (v === undefined ? undefined : v === null || v === '' ? null : v);
// const text = (max = 500) => z.string().trim().max(max).nullish().transform(clean);
// const required = (max = 200) => z.string().trim().min(1, 'This field is required.').max(max);

// // Only http(s) links or site-relative paths. Blocks javascript:, data: and protocol-relative URLs.
// const isLink = (v) => /^https?:\/\/[^\s]+$/i.test(v) || /^\/(?!\/)[^\s]*$/.test(v);
// const LINK_MESSAGE = 'Enter a valid link starting with http:// or https://';
// const link = z.string().trim().max(2000).refine((v) => v === '' || isLink(v), LINK_MESSAGE).nullish().transform(clean);
// const linkRequired = z.string().trim().min(1, 'This field is required.').max(2000).refine(isLink, LINK_MESSAGE);

// const list = (max = 30, item = 200) =>
//   z
//     .array(z.string().trim().min(1).max(item))
//     .max(max)
//     .transform((a) => [...new Set(a)]);
// const bool = z.boolean().optional();
// const order = z.number().int().min(0).max(100000).optional();

// const pair = (shape) => ({ create: z.object(shape), update: z.object(shape).partial() });

// export const skills = pair({
//   name: required(80),
//   category: required(60),
//   icon: text(60),
//   description: text(200),
//   level: text(40),
//   display_order: order,
//   is_published: bool,
// });

// export const experiences = pair({
//   position: required(120),
//   company: required(120),
//   start_date: text(40),
//   end_date: text(40),
//   is_current: bool,
//   description: text(600),
//   highlights: list(12, 300).optional(),
//   technologies: list(30, 60).optional(),
//   display_order: order,
//   is_published: bool,
// });

// export const education = pair({
//   institution: required(200),
//   degree: text(120),
//   field: text(120),
//   start_date: text(40),
//   end_date: text(40),
//   grade: text(120),
//   description: text(800),
//   display_order: order,
//   is_published: bool,
// });

// export const certifications = pair({
//   title: required(200),
//   organization: text(200),
//   issued_date: text(60),
//   image_url: link,
//   image_alt: text(200),
//   certificate_url: link,
//   display_order: order,
//   is_published: bool,
// });

// export const socialLinks = pair({
//   label: required(60),
//   url: linkRequired,
//   icon: text(40),
//   display_order: order,
//   is_published: bool,
// });

// const projectShape = {
//   slug: z
//     .string()
//     .trim()
//     .min(1, 'This field is required.')
//     .max(80)
//     .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens only.'),
//   name: required(120),
//   short_description: text(300),
//   full_description: text(6000),
//   category: text(100),
//   role: text(100),
//   client_project: bool,
//   main_image_url: link,
//   main_image_alt: text(200),
//   live_url: link,
//   github_url: link,
//   challenge: text(2000),
//   approach: text(2000),
//   outcome: text(2000),
//   features: list(20, 300).optional(),
//   is_featured: bool,
//   is_published: bool,
//   display_order: order,
//   technologies: list(30, 60).optional(),
//   images: z
//     .array(z.object({ url: linkRequired, alt: text(200), caption: text(300) }))
//     .max(20)
//     .optional(),
// };
// export const projects = pair(projectShape);

// const profileShape = {
//   full_name: required(120),
//   job_title: required(160),
//   hero_text: text(300),
//   bio: text(1500),
//   location: text(120),
//   email: z.string().trim().email().max(200).or(z.literal('')).nullish().transform(clean),
//   phone: text(40),
//   whatsapp: text(40),
//   linkedin_url: link,
//   github_url: link,
//   photo_url: link,
//   photo_alt: text(200),
// };
// export const profile = pair(profileShape);

// export const settings = z
//   .object({
//     site_title: text(120),
//     site_description: text(300),
//     site_url: link,
//     og_image_url: link,
//     contact_cta: text(120),
//     default_theme: z.enum(['system', 'light', 'dark']),
//     show_contact_form: z.boolean(),
//   })
//   .partial()
//   .strict();

// export const reorder = z.object({ ids: z.array(z.number().int().positive()).min(1).max(500) });
// export const resumeCreate = z.object({ media_id: z.number().int().positive() });






import { z } from 'zod';

// Empty strings become null; `undefined` stays undefined so PATCH requests never overwrite untouched fields.
const clean = (v) => (v === undefined ? undefined : v === null || v === '' ? null : v);
const text = (max = 500) => z.string().trim().max(max).nullish().transform(clean);
const required = (max = 200) => z.string().trim().min(1, 'This field is required.').max(max);

// Only http(s) links or site-relative paths. Blocks javascript:, data: and protocol-relative URLs.
const isLink = (v) => /^https?:\/\/[^\s]+$/i.test(v) || /^\/(?!\/)[^\s]*$/.test(v);
const LINK_MESSAGE = 'Enter a valid link starting with http:// or https://';
const link = z.string().trim().max(2000).refine((v) => v === '' || isLink(v), LINK_MESSAGE).nullish().transform(clean);
const linkRequired = z.string().trim().min(1, 'This field is required.').max(2000).refine(isLink, LINK_MESSAGE);

const list = (max = 30, item = 200) =>
  z
    .array(z.string().trim().min(1).max(item))
    .max(max)
    .transform((a) => [...new Set(a)]);
const bool = z.boolean().optional();
const order = z.number().int().min(0).max(100000).optional();

const pair = (shape) => ({ create: z.object(shape), update: z.object(shape).partial() });

export const skills = pair({
  name: required(80),
  category: required(60),
  icon: text(60),
  description: text(200),
  level: text(40),
  display_order: order,
  is_published: bool,
});

export const experiences = pair({
  position: required(120),
  company: required(120),
  start_date: text(40),
  end_date: text(40),
  is_current: bool,
  description: text(600),
  highlights: list(12, 300).optional(),
  technologies: list(30, 60).optional(),
  display_order: order,
  is_published: bool,
});

export const education = pair({
  institution: required(200),
  degree: text(120),
  field: text(120),
  start_date: text(40),
  end_date: text(40),
  grade: text(120),
  description: text(800),
  display_order: order,
  is_published: bool,
});

export const certifications = pair({
  title: required(200),
  organization: text(200),
  issued_date: text(60),
  image_url: link,
  image_alt: text(200),
  certificate_url: link,
  display_order: order,
  is_published: bool,
});

export const socialLinks = pair({
  label: required(60),
  url: linkRequired,
  icon: text(40),
  display_order: order,
  is_published: bool,
});

const projectShape = {
  slug: z
    .string()
    .trim()
    .min(1, 'This field is required.')
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens only.'),
  name: required(120),
  short_description: text(300),
  full_description: text(6000),
  category: text(100),
  role: text(100),
  client_project: bool,
  main_image_url: link,
  main_image_alt: text(200),
  live_url: link,
  github_url: link,
  case_study_url: link,
  challenge: text(2000),
  approach: text(2000),
  outcome: text(2000),
  features: list(20, 300).optional(),
  is_featured: bool,
  is_published: bool,
  display_order: order,
  technologies: list(30, 60).optional(),
  images: z
    .array(z.object({ url: linkRequired, alt: text(200), caption: text(300) }))
    .max(20)
    .optional(),
};
export const projects = pair(projectShape);

const profileShape = {
  full_name: required(120),
  job_title: required(160),
  hero_text: text(300),
  bio: text(1500),
  about_highlights: list(6, 120).optional(),
  location: text(120),
  email: z.string().trim().email().max(200).or(z.literal('')).nullish().transform(clean),
  phone: text(40),
  whatsapp: text(40),
  linkedin_url: link,
  github_url: link,
  photo_url: link,
  photo_alt: text(200),
};
export const profile = pair(profileShape);

export const settings = z
  .object({
    site_title: text(120),
    site_description: text(300),
    site_url: link,
    og_image_url: link,
    contact_cta: text(120),
    default_theme: z.enum(['system', 'light', 'dark']),
    show_contact_form: z.boolean(),
  })
  .partial()
  .strict();

export const reorder = z.object({ ids: z.array(z.number().int().positive()).min(1).max(500) });
export const resumeCreate = z.object({ media_id: z.number().int().positive() });
