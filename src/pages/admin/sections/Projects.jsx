import { useState } from "react";
import { api, uploadFile } from "../../../services/api.js";
import {
  Checkbox,
  ImageField,
  ItemRow,
  Message,
  TextArea,
  TextField,
  arrayToComma,
  arrayToLines,
  commaToArray,
  errorText,
  linesToArray,
  swapOrder,
  useAdminList,
} from "../AdminUI.jsx";

const EMPTY = {
  slug: "",
  name: "",
  short_description: "",
  full_description: "",
  category: "",
  role: "",
  client_project: false,
  main_image_url: "",
  main_image_alt: "",
  images: [],
  technologies: [],
  live_url: "",
  github_url: "",
  case_study_url: "",
  challenge: "",
  approach: "",
  outcome: "",
  features: [],
  is_featured: false,
  is_published: true,
};

// "My Project 2" -> "my-project-2"
const makeSlug = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function Projects() {
  const { items: projects, error, refresh } = useAdminList("/admin/projects");
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");

  async function run(action) {
    setMessage("");
    try {
      await action();
      refresh();
    } catch (err) {
      setMessage(errorText(err));
    }
  }

  // While the form is open we show only the form, so the page stays simple.
  if (editing) {
    return (
      <>
        <h1>{editing.id ? `Edit project: ${editing.name}` : "New project"}</h1>
        <ProjectForm
          project={editing}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refresh();
          }}
        />
      </>
    );
  }

  return (
    <>
      <h1>Projects</h1>
      <p className="admin-note">
        If at least one project is marked “Featured”, the home page shows only
        the featured projects.
      </p>
      <Message text={error || message} type="error" />
      <button
        type="button"
        className="add-button"
        onClick={() => setEditing(EMPTY)}
      >
        + Add project
      </button>
      {projects && (
        <ul className="item-list admin-card">
          {projects.map((project, index) => (
            <ItemRow
              key={project.id}
              image={project.main_image_url}
              title={project.name}
              subtitle={project.short_description}
              badges={[
                project.is_featured && "Featured",
                !project.is_published && "Hidden",
              ].filter(Boolean)}
              isVisible={project.is_published}
              onUp={
                index > 0
                  ? () =>
                      run(() =>
                        swapOrder(
                          "projects",
                          projects,
                          project,
                          projects[index - 1],
                        ),
                      )
                  : undefined
              }
              onDown={
                index < projects.length - 1
                  ? () =>
                      run(() =>
                        swapOrder(
                          "projects",
                          projects,
                          project,
                          projects[index + 1],
                        ),
                      )
                  : undefined
              }
              onToggleVisible={() =>
                run(() =>
                  api(`/admin/projects/${project.id}`, {
                    method: "PATCH",
                    body: { is_published: !project.is_published },
                  }),
                )
              }
              onEdit={() => setEditing(project)}
              onDelete={() =>
                window.confirm(
                  `Delete “${project.name}” and all of its images? This cannot be undone.`,
                ) &&
                run(() =>
                  api(`/admin/projects/${project.id}`, { method: "DELETE" }),
                )
              }
            />
          ))}
        </ul>
      )}
    </>
  );
}

function ProjectForm({ project, onCancel, onSaved }) {
  const isNew = !project.id;
  const [form, setForm] = useState({
    slug: project.slug,
    name: project.name,
    short_description: project.short_description ?? "",
    full_description: project.full_description ?? "",
    category: project.category ?? "",
    role: project.role ?? "",
    client_project: project.client_project,
    main_image_url: project.main_image_url ?? "",
    main_image_alt: project.main_image_alt ?? "",
    images: project.images,
    technologiesText: arrayToComma(project.technologies),
    live_url: project.live_url ?? "",
    github_url: project.github_url ?? "",
    case_study_url: project.case_study_url ?? "",
    challenge: project.challenge ?? "",
    approach: project.approach ?? "",
    outcome: project.outcome ?? "",
    featuresText: arrayToLines(project.features),
    is_featured: project.is_featured,
    is_published: project.is_published,
  });
  const [slugTouched, setSlugTouched] = useState(!isNew); // a new project's slug follows its name until you edit the slug yourself
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (key) => (value) => setForm({ ...form, [key]: value });

  function changeName(name) {
    setForm({ ...form, name, slug: slugTouched ? form.slug : makeSlug(name) });
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const { technologiesText, featuresText, id, ...rest } = form;
    void id;
    const body = {
      ...rest,
      technologies: commaToArray(technologiesText),
      features: linesToArray(featuresText),
      images: form.images.map((image) => ({
        url: image.url,
        alt: image.alt ?? "",
        caption: image.caption ?? "",
      })),
    };
    try {
      if (isNew) await api("/admin/projects", { method: "POST", body });
      else
        await api(`/admin/projects/${project.id}`, { method: "PATCH", body });
      onSaved();
    } catch (err) {
      setError(errorText(err));
      setSaving(false);
    }
  }

  return (
    <form className="admin-card" onSubmit={save}>
      <h2>Basic information</h2>
      <TextField
        label="Project name"
        value={form.name}
        onChange={changeName}
        required
      />
      <TextField
        label="Slug"
        value={form.slug}
        onChange={(value) => {
          setSlugTouched(true);
          set("slug")(value);
        }}
        required
        hint={`Used in the project page link: /projects/${form.slug || "..."}. Lowercase letters, numbers and hyphens only.`}
      />
      <TextArea
        label="Short description"
        value={form.short_description}
        onChange={set("short_description")}
        rows={3}
        hint="Shown on the home page card."
      />
      <div className="two-cols">
        <TextField
          label="Category"
          value={form.category}
          onChange={set("category")}
          placeholder="E-commerce website"
        />
        <TextField
          label="My role"
          value={form.role}
          onChange={set("role")}
          placeholder="Front-End Developer"
        />
      </div>
      <TextField
        label="Technologies"
        value={form.technologiesText}
        onChange={set("technologiesText")}
        hint="Separate with commas: React, Vite, CSS"
      />

      <h2>Images</h2>
      <ImageField
        label="Main image"
        value={form.main_image_url}
        onChange={set("main_image_url")}
        hint="JPG, PNG or WebP, up to 4 MB. Wide screenshots (16:10) look best."
      />
      <TextField
        label="Main image description (for accessibility)"
        value={form.main_image_alt}
        onChange={set("main_image_alt")}
      />
      <AdditionalImages images={form.images} onChange={set("images")} />

      <h2>Links</h2>
      <TextField
        label="Live demo link"
        value={form.live_url}
        onChange={set("live_url")}
        placeholder="https://..."
      />
      <TextField
        label="GitHub link"
        value={form.github_url}
        onChange={set("github_url")}
        placeholder="https://github.com/..."
      />
      <TextField
        label="Case study link (optional)"
        value={form.case_study_url}
        onChange={set("case_study_url")}
        placeholder="https://..."
        hint="If empty, the website uses its own project page when the details below are filled in."
      />

      <h2>Project page details (optional)</h2>
      <TextArea
        label="Full description"
        value={form.full_description}
        onChange={set("full_description")}
        rows={6}
      />
      <TextArea
        label="The challenge"
        value={form.challenge}
        onChange={set("challenge")}
        rows={3}
      />
      <TextArea
        label="My approach"
        value={form.approach}
        onChange={set("approach")}
        rows={3}
      />
      <TextArea
        label="Outcome"
        value={form.outcome}
        onChange={set("outcome")}
        rows={3}
      />
      <TextArea
        label="Key features"
        value={form.featuresText}
        onChange={set("featuresText")}
        rows={4}
        hint="One per line."
      />

      <h2>Display</h2>
      <Checkbox
        label="Real client project"
        checked={form.client_project}
        onChange={set("client_project")}
      />
      <Checkbox
        label="Featured"
        checked={form.is_featured}
        onChange={set("is_featured")}
        hint="If any project is featured, the home page shows only featured projects."
      />
      <Checkbox
        label="Show on the website"
        checked={form.is_published}
        onChange={set("is_published")}
      />

      <Message text={error} type="error" />
      <div className="row">
        <button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save project"}
        </button>
        <button type="button" className="secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

// Extra screenshots shown on the project page. Nothing is saved until you press “Save project”.
function AdditionalImages({ images, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function addImage(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 4_000_000) {
      setError("This image is larger than 4 MB. Please choose a smaller one.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const media = await uploadFile(file, "image");
      onChange([...images, { url: media.url, alt: "", caption: "" }]);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setUploading(false);
    }
  }

  function changeImage(index, key, value) {
    onChange(
      images.map((image, i) =>
        i === index ? { ...image, [key]: value } : image,
      ),
    );
  }

  function moveImage(index, direction) {
    const copy = [...images];
    [copy[index], copy[index + direction]] = [
      copy[index + direction],
      copy[index],
    ];
    onChange(copy);
  }

  return (
    <div className="field">
      <span>Additional images</span>
      <ul className="extra-images">
        {images.map((image, index) => (
          <li key={image.url}>
            <img src={image.url} alt="" />
            <div className="extra-fields">
              <TextField
                label="Description (for accessibility)"
                value={image.alt}
                onChange={(value) => changeImage(index, "alt", value)}
              />
              <TextField
                label="Caption (optional)"
                value={image.caption}
                onChange={(value) => changeImage(index, "caption", value)}
              />
              <div className="row">
                <button
                  type="button"
                  className="secondary"
                  disabled={index === 0}
                  onClick={() => moveImage(index, -1)}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="secondary"
                  disabled={index === images.length - 1}
                  onClick={() => moveImage(index, 1)}
                >
                  →
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={() => onChange(images.filter((_, i) => i !== index))}
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="row">
        <label className="button-like">
          {uploading ? "Uploading…" : "+ Add image"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={addImage}
            disabled={uploading || images.length >= 20}
            hidden
          />
        </label>
      </div>
      <small>Up to 20 images, 4 MB each.</small>
      {error && <p className="admin-error">{error}</p>}
    </div>
  );
}
