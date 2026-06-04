export type Project = {
  title: string;
  src: string;
};

// Project artwork lives in /public/projects. The 3D tube falls back to
// generated cards if any file is missing.
export const projects: Project[] = [
  {
    title: "Solune Rituals",
    src: "/projects/0ecd1abd-6d97-44fc-9fca-7f0d0d9a42a8.png"
  },
  {
    title: "Auric Mobile System",
    src: "/projects/18f66a68-c16f-439d-aaa5-a62a1c741094.png"
  },
  {
    title: "Flowgrid Workspace",
    src: "/projects/4a17a12d-da2a-4e7f-bced-1299904cde1d.png"
  },
  {
    title: "Pulse Wellness",
    src: "/projects/70b2bee5-9e1d-4f84-9006-ebb7fd26add2.png"
  },
  {
    title: "Auric Identity",
    src: "/projects/9bb20298-afb7-4c1a-a0c7-22f8051b3995.png"
  },
  {
    title: "Pulse Plus",
    src: "/projects/c294ab31-b058-40f5-805e-c6687dd4ca08.png"
  }
];
