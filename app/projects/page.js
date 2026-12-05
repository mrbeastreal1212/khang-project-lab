"use client";

import { useState } from "react";
import ProjectCard from "@/components/ProjectCard";
import { projects } from "@/data/projects";

const categories = ["All", ...new Set(projects.map((project) => project.category))];

export default function ProjectsPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query,setQuery] = useState("");
  const normalize = value => value.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replaceAll("đ","d");

  const term=normalize(query.trim());
  const filteredProjects = projects.filter(project =>
    (selectedCategory === "All" || project.category === selectedCategory) &&
    normalize([project.title,project.description,project.slug,...project.technologies].join(" ")).includes(term));

  return (
    <div className="projects-section">
      <h1 className="page-title">Projects</h1>
      <label className="directory-search">Tìm bài thực hành · Search projects
        <input type="search" maxLength={120} placeholder="Anime, táo, camera…" value={query} onChange={e=>setQuery(e.target.value)}/>
      </label>

      {/* Category Filter Buttons */}
      <div className="filter-buttons">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={selectedCategory === category}
            className={`filter-btn ${selectedCategory === category ? "active" : ""}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Filtered Projects Grid or Empty State */}
      {filteredProjects.length === 0 ? (
        <p className="no-projects">No projects found.</p>
      ) : (
        <div className="projects-grid">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              title={project.title}
              category={project.category}
              description={project.description}
              technologies={project.technologies}
              slug={project.slug}
            />
          ))}
        </div>
      )}
    </div>
  );
}
