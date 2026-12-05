import Link from "next/link";

export default function Navbar() {
  return (
    <header className="navbar-container">
      <nav className="navbar">
        <Link href="/" className="nav-brand">
          {"Web cua tui"}
        </Link>
        <div className="nav-links">
          <Link href="/" className="nav-link">
            Home
          </Link>
          <Link href="/projects" className="nav-link">
            Projects
          </Link>
          <a
            href="https://github.com/mrbeastreal1212/khang-project-lab"
            className="nav-link"
            aria-label="Khang's Project Lab on GitHub"
          >
            GitHub
          </a>
        </div>
      </nav>
    </header>
  );
}
