const items = [
  { id: "hero", label: "Home" },
  { id: "about", label: "About" },
  { id: "stack", label: "Stack" },
  { id: "projects", label: "Work" },
  { id: "path", label: "Path" },
  { id: "contact", label: "Contact" },
];

export function Nav({ activeIndex }: { activeIndex: number }) {
  return (
    <nav className="site-nav" aria-label="Sections">
      {items.map((item, index) => (
        <a
          href={`#${item.id}`}
          key={item.id}
          aria-current={index === activeIndex ? "location" : undefined}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
