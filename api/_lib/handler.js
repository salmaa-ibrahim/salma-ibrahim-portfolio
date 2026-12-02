// Single Vercel Function that serves the whole API (keeps us far below the Hobby plan's 12-function limit).
// Public routes expose published content only. Everything under /api/admin requires a valid admin session.
import { ZodError } from "zod";
import { HttpError, idParam, readJson, redirect, send } from "./http.js";
import { login, logout, requireAdmin } from "./auth.js";
import {
  RESOURCES,
  createItem,
  deleteItem,
  getRow,
  listRows,
  reorderRows,
  updateItem,
} from "./crud.js";
import {
  createProject,
  deleteProject,
  getProjectById,
  getProjectBySlug,
  listProjects,
  updateProject,
} from "./projects.js";
import {
  activateResume,
  deleteMedia,
  deleteResume,
  getActiveResume,
  getPortfolio,
  getProfile,
  getSettings,
  getStats,
  listMedia,
  listResumes,
  saveProfile,
  saveSettings,
} from "./content.js";
import { handleUpload } from "./files.js";
import { reorder } from "./schemas.js";

const PUBLIC_CACHE = {
  "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
};
const NO_STORE = { "Cache-Control": "no-store" };

const PUBLIC_LISTS = {
  skills: "skills",
  experiences: "experiences",
  education: "education",
  certifications: "certifications",
  "social-links": "social_links",
};

async function publicRoutes(res, segs) {
  const [a, b] = segs;
  const ok = (body) => send(res, 200, body, PUBLIC_CACHE);

  if (a === "health") return send(res, 200, { ok: true }, NO_STORE);
  if (a === "portfolio" && !b) return ok(await getPortfolio());
  if (a === "profile" && !b) return ok(await getProfile());
  if (a === "settings" && !b) return ok(await getSettings());
  if (PUBLIC_LISTS[a] && !b)
    return ok(await listRows(PUBLIC_LISTS[a], { publishedOnly: true }));
  if (a === "projects" && !b)
    return ok(await listProjects({ publishedOnly: true }));
  if (a === "projects" && b) {
    const project = await getProjectBySlug(b);
    if (!project) throw new HttpError(404, "Project not found.");
    return ok(project);
  }
  if (a === "resume" && !b) return ok(await getActiveResume());
  if (a === "resume" && b === "download") {
    const resume = await getActiveResume();
    if (!resume) throw new HttpError(404, "No CV has been uploaded yet.");
    return redirect(res, resume.file_url); // always points at the newest CV
  }
  throw new HttpError(404, "Not found.");
}

async function adminRoutes(req, res, segs, searchParams) {
  const [, b, c] = segs;
  const method = req.method;
  const out = (status, body) => send(res, status, body, NO_STORE);

  if (b === "stats" && method === "GET") return out(200, await getStats());

  if (b === "profile") {
    if (method === "GET") return out(200, await getProfile());
    if (method === "PUT")
      return out(200, await saveProfile(await readJson(req)));
  }
  if (b === "settings") {
    if (method === "GET") return out(200, await getSettings());
    if (method === "PUT")
      return out(200, await saveSettings(await readJson(req)));
  }
  if (b === "resume") {
    if (method === "GET" && !c) return out(200, await listResumes());
    if (method === "POST" && !c)
      return out(201, await activateResume(await readJson(req)));
    if (method === "DELETE" && c) {
      await deleteResume(idParam(c));
      return out(200, { ok: true });
    }
  }
  if (b === "media") {
    if (method === "GET" && !c) return out(200, await listMedia());
    if (method === "DELETE" && c) {
      await deleteMedia(idParam(c));
      return out(200, { ok: true });
    }
  }
  if (b === "upload" && method === "POST")
    return handleUpload(req, res, searchParams);

  const cfg = RESOURCES[b];
  if (!cfg) throw new HttpError(404, "Not found.");
  const isProjects = b === "projects";

  if (!c) {
    if (method === "GET")
      return out(
        200,
        isProjects
          ? await listProjects({ publishedOnly: false })
          : await listRows(cfg.table),
      );
    if (method === "POST") {
      const body = await readJson(req);
      return out(
        201,
        isProjects ? await createProject(body) : await createItem(cfg, body),
      );
    }
  } else if (c === "reorder" && method === "POST") {
    const { ids } = reorder.parse(await readJson(req));
    await reorderRows(cfg.table, ids);
    return out(200, { ok: true });
  } else {
    const id = idParam(c);
    if (method === "GET") {
      const row = isProjects
        ? await getProjectById(id)
        : await getRow(cfg.table, id);
      if (!row) throw new HttpError(404, "Not found.");
      return out(200, row);
    }
    if (method === "PATCH") {
      const body = await readJson(req);
      return out(
        200,
        isProjects
          ? await updateProject(id, body)
          : await updateItem(cfg, id, body),
      );
    }
    if (method === "DELETE") {
      if (isProjects) await deleteProject(id);
      else await deleteItem(cfg, id);
      return out(200, { ok: true });
    }
  }
  throw new HttpError(405, "Method not allowed.");
}

function handleError(res, err) {
  if (err instanceof ZodError) {
    const fields = {};
    for (const issue of err.issues)
      fields[issue.path.join(".") || "_"] ??= issue.message;
    return send(
      res,
      400,
      { error: "Please check the highlighted fields.", fields },
      NO_STORE,
    );
  }
  if (err instanceof HttpError)
    return send(
      res,
      err.status,
      { error: err.message, fields: err.fields },
      NO_STORE,
    );
  if (err instanceof URIError)
    return send(res, 400, { error: "Bad request." }, NO_STORE);
  if (err?.code === "23505")
    return send(
      res,
      409,
      {
        error:
          "An item with this value already exists (for example, the slug).",
      },
      NO_STORE,
    );
  if (err?.code === "23503")
    return send(
      res,
      409,
      { error: "This item is referenced by other data." },
      NO_STORE,
    );
  console.error(err);
  return send(
    res,
    500,
    { error: "Something went wrong on the server." },
    NO_STORE,
  );
}

export default async function handler(req, res) {
  try {
    const url = new URL(req.url, 'http://localhost');
const searchParams = url.searchParams;

const forwardedRoute = searchParams.get('__route');
const routePath = forwardedRoute !== null
  ? forwardedRoute
  : url.pathname.replace(/^\/api\/?/, '');

searchParams.delete('__route');

const segs = routePath
  .split('/')
  .filter(Boolean)
  .map((segment) =>
    forwardedRoute === null ? decodeURIComponent(segment) : segment
  );
    const method = req.method;
    const isRead = method === "GET" || method === "HEAD";

    // CSRF defence in depth (on top of SameSite=Lax cookies): browsers cannot add this header cross-site without CORS.
    if (!isRead && req.headers["x-requested-with"] !== "portfolio")
      throw new HttpError(403, "Forbidden.");

    if (segs[0] === "auth") {
      if (segs[1] === "login" && method === "POST")
        return await login(req, res);
      if (segs[1] === "logout" && method === "POST") return logout(res);
      if (segs[1] === "me" && isRead)
        return send(res, 200, { user: await requireAdmin(req) }, NO_STORE);
      throw new HttpError(404, "Not found.");
    }

    if (segs[0] === "admin") {
      await requireAdmin(req); // authorization is enforced here, on the server, for every admin request
      return await adminRoutes(req, res, segs, searchParams);
    }

    if (!isRead) throw new HttpError(405, "Method not allowed.");
    return await publicRoutes(res, segs);
  } catch (err) {
    return handleError(res, err);
  }
}
