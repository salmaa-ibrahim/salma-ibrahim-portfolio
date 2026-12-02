import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useScrollSpy } from "../hooks/useReveal.js";
import { useTheme } from "../hooks/useTheme.js";
import Icon from "./Icon.jsx";

const LINKS = [
  ["home", "Home"],
  ["about", "About"],
  ["skills", "Skills"],
  ["experience", "Experience"],
  ["education", "Education"],
  ["projects", "Projects"],
  ["contact", "Contact"],
];
const IDS = LINKS.map(([id]) => id);

// "Salma Ibrahim" -> "SI"
const initialsOf = (name) =>
  (name || "")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export default function Navbar({ resume, profile }) {
  const [open, setOpen] = useState(false);
  const { resolved, cycle } = useTheme();
  const { pathname } = useLocation();
  const active = useScrollSpy(pathname === "/" ? IDS : []);
  const dark = resolved === "dark";

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    return () => document.body.classList.remove("menu-open");
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="nav">
      <div className="nav-in">
        {/* <Link
          to="/"
          className="brand"
          onClick={close}
          aria-label={`${profile?.full_name || "Salma Ibrahim"}, home`}
        >
          {initialsOf(profile?.full_name) || "Salma Ibrahim"}
        </Link> */}
        <Link
          to="/"
          className="brand"
          onClick={close}
          aria-label={`${profile?.full_name || "Salma Ibrahim"}, home`}
        >
          Salma Ibrahim
        </Link>

        <nav
          id="menu"
          className={open ? "open" : ""}
          aria-label="Main navigation"
        >
          {LINKS.map(([id, label], i) => (
            <Link
              key={id}
              to={id === "home" ? "/" : `/#${id}`}
              aria-current={active === id ? "true" : undefined}
              onClick={close}
              style={{ "--i": i }}
            >
              {label}
            </Link>
          ))}
          {resume && (
            <a
              className="btn small nav-cv"
              href="/api/resume/download"
              download
              onClick={close}
              style={{ "--i": LINKS.length }}
            >
              Download CV
            </a>
          )}
        </nav>
        <Link
          to="/admin/login"
          className="admin-link"
          aria-label="Admin login"
          title="Admin login"
          onClick={close}
        >
          <Icon name="lock" size={16} />
        </Link>
        <button
          className={`switch${dark ? " dark" : ""}`}
          role="switch"
          aria-checked={dark}
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          onClick={cycle}
        >
          <span className="knob" aria-hidden="true" />
          <Icon name="sun" size={16} />
          <Icon name="moon" size={16} />
        </button>
        <button
          className="burger"
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>
      <div
        className={`scrim${open ? " open" : ""}`}
        onClick={close}
        aria-hidden="true"
      />
    </header>
  );
}
