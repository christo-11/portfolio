import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { DetailPanel } from "../components/DetailPanel";
import { ProjectVisual } from "../components/ProjectVisual";
import { projects } from "../data/projects";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("portfolio project data and UI", () => {
  it("filters projects by category", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("tab", { name: "RAG" }));
    expect(screen.getByText("DocuMind-AI")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "View Nexus-CRM details" })).not.toBeInTheDocument();
  });

  it("updates the detail panel when a project changes", async () => {
    const { rerender } = render(<DetailPanel project={projects[0]} onSelectIndex={() => {}} />);
    expect(screen.getAllByRole("heading", { name: "Nexus-CRM" }).length).toBeGreaterThan(0);
    rerender(<DetailPanel project={projects[1]} onSelectIndex={() => {}} />);
    expect(await screen.findByRole("heading", { name: "DocuMind-AI" })).toBeInTheDocument();
  });

  it("uses a valid GitHub URL for every project", () => {
    projects.forEach((project) => {
      expect(project.githubUrl).toMatch(/^https:\/\/github\.com\/christo-11\/.+/);
      expect(project.githubUrl).not.toContain("<REPO_NAME>");
    });
  });

  it("every project has an image path and alt text", () => {
    projects.forEach((project) => {
      expect(project.image).toMatch(/^\/projects\/.+\.(webp|jpg|jpeg)$/);
      expect(project.imageAlt.trim().length).toBeGreaterThan(10);
    });
  });

  it("shows the generated visual fallback when an image errors", () => {
    render(<ProjectVisual project={projects[0]} />);
    const image = screen.getByRole("img", { name: projects[0].imageAlt });
    fireEvent.error(image);
    expect(screen.getByRole("img", { name: "Full-stack browser and database architecture" })).toBeInTheDocument();
  });

  describe("contact form", () => {
    it("shows validation errors on empty submit", () => {
      render(<App />);
      fireEvent.click(screen.getByRole("button", { name: "Send message" }));

      expect(screen.getByText("Please enter your name.")).toBeInTheDocument();
      expect(screen.getByText("Please enter your email.")).toBeInTheDocument();
      expect(screen.getByText("Please enter a message.")).toBeInTheDocument();
    });

    it("shows success only after a mocked success:true response", async () => {
      vi.stubEnv("VITE_WEB3FORMS_KEY", "test-key");
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      });
      vi.stubGlobal("fetch", fetchMock);

      render(<App />);
      fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ada" } });
      fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
      fireEvent.change(screen.getByLabelText("Message"), { target: { value: "I would like to discuss a project." } });
      fireEvent.click(screen.getByRole("button", { name: "Send message" }));

      expect(await screen.findByText("Thanks! Your message was sent. I’ll reply soon.")).toBeInTheDocument();
      expect(fetchMock).toHaveBeenCalledOnce();
    });

    it("shows the error message when the mocked response has success:false", async () => {
      vi.stubEnv("VITE_WEB3FORMS_KEY", "test-key");
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: false }),
      }));

      render(<App />);
      fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ada" } });
      fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
      fireEvent.change(screen.getByLabelText("Message"), { target: { value: "I would like to discuss a project." } });
      fireEvent.click(screen.getByRole("button", { name: "Send message" }));

      expect(await screen.findByText("Message could not be sent. Please try again or email me directly.")).toBeInTheDocument();
    });
  });
});
