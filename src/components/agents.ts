/** The six agents, in sculpture-module order (index = module index). */
export const AGENT_MODULES = [
  { key: "brand", label: "Brand", job: "Logo and palette" },
  { key: "design", label: "Design", job: "Website preview" },
  { key: "build", label: "Build", job: "Working utility" },
  { key: "launch", label: "Launch", job: "Token deployment preparation" },
  { key: "content", label: "Content", job: "Promotional assets" },
  { key: "validation", label: "Validation", job: "Verification checks" },
] as const;
