import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { Projects } from "../components/Projects";
import { ProjectArt } from "../components/ProjectArt";
import { projects } from "../data/projects";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  window.history.replaceState({}, "", "/");
});

describe("portfolio project data and UI", () => {
  it("renders a project card for every entry in projects.ts", () => {
    render(<Projects />);

    expect(screen.getAllByRole("article")).toHaveLength(projects.length);
    projects.forEach((project) => {
      expect(screen.getByRole("heading", { name: project.title })).toBeInTheDocument();
    });
  });

  it("renders a valid repository link for every project card", () => {
    render(<Projects />);

    projects.forEach((project) => {
      const card = screen.getByRole("heading", { name: project.title }).closest("article");
      const link = card?.querySelector<HTMLAnchorElement>('a[href^="https://github.com/"]');
      expect(link?.href).toBe(project.githubUrl);
      expect(link?.rel).toContain("noopener");
    });
  });

  it("keeps image previews dismissible with Escape", async () => {
    render(<Projects />);
    fireEvent.click(screen.getByRole("button", { name: `Open ${projects[0].title} image` }));

    expect(screen.getByRole("dialog", { name: `${projects[0].title} image preview` })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("shows animated category artwork when a project has no image", () => {
    const projectWithoutImage = { ...projects[0], image: "" };
    render(<ProjectArt project={projectWithoutImage} />);

    expect(screen.getByRole("img", { name: `Full Stack project artwork for ${projectWithoutImage.title}` })).toBeInTheDocument();
  });

  it("falls back without WebGL while keeping the main content usable", async () => {
    render(<App />);

    await waitFor(() => expect(document.body).toHaveClass("nogl"));
    expect(screen.getByRole("navigation", { name: "Sections" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Christo Varghese" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send message" })).toBeInTheDocument();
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

  describe("contact form", () => {
    it("shows a manual-copy fallback when clipboard access is unavailable", async () => {
      const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: vi.fn().mockRejectedValue(new Error("Clipboard unavailable")) },
      });

      try {
        render(<App />);
        fireEvent.click(screen.getByRole("button", { name: "Copy" }));

        expect(await screen.findByRole("button", { name: "Select & copy" })).toBeInTheDocument();
      } finally {
        if (originalClipboard) Object.defineProperty(navigator, "clipboard", originalClipboard);
        else Reflect.deleteProperty(navigator, "clipboard");
      }
    });

    it("shows a not-configured error and skips fetch when the access key is missing", () => {
      vi.stubEnv("VITE_WEB3FORMS_KEY", "");
      const fetchMock = vi.fn();
      vi.stubGlobal("fetch", fetchMock);

      render(<App />);
      fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ada" } });
      fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
      fireEvent.change(screen.getByLabelText("Message"), { target: { value: "I would like to discuss a project." } });
      fireEvent.click(screen.getByRole("button", { name: "Send message" }));

      expect(screen.getByText("Contact form is not configured yet. Please email me directly.")).toBeInTheDocument();
      expect(screen.queryByText("Thanks! Your message was sent. I’ll reply soon.")).not.toBeInTheDocument();
      expect(fetchMock).not.toHaveBeenCalled();
    });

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
      const request = fetchMock.mock.calls[0];
      const body = JSON.parse(String(request[1]?.body));
      expect(body.subject).toBe("Portfolio message from Ada");
      expect(body.access_key).toBe("test-key");
      expect(body.subject).not.toContain("[AUTOMATED TEST]");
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

    it("uses the automated subject only for the automated test name", async () => {
      window.history.replaceState({}, "", "/?run_real_email=1");
      vi.stubEnv("VITE_WEB3FORMS_KEY", "test-key");
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      });
      vi.stubGlobal("fetch", fetchMock);

      render(<App />);
      fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Automated Test" } });
      fireEvent.change(screen.getByLabelText("Email"), { target: { value: "automated-test@example.com" } });
      fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Automated portfolio form verification." } });
      fireEvent.click(screen.getByRole("button", { name: "Send message" }));

      await screen.findByText("Thanks! Your message was sent. I’ll reply soon.");
      const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
      expect(body.subject).toBe("[AUTOMATED TEST] Portfolio form check");
    });
  });
});
