export interface Step {
  number: string;
  title: string;
  description: string;
}

export interface ValueItem {
  title: string;
  description: string;
}

export interface NavLink {
  label: string;
  /** Route to open, e.g. "/" or "/plats". */
  path: string;
  /** Optional section id on that page, e.g. "specialites" for /#specialites. */
  fragment?: string;
}
