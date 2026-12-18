// Credits for the header video (components/HeroVideo.tsx). The footage
// isn't ours: it's cut from these YouTube videos, credited in the header
// caption and the footer. Only entries with a name are shown.
export const VIDEO_CREDITS = [
  {
    // 4:34–4:50 of this video plays first.
    name: "Rest & Roam",
    title: "Where to Stay in Palawan | Top 10 Resorts 2026",
    url: "https://www.youtube.com/watch?v=5uN7NhUtjGc",
  },
  {
    name: "The World Travel Guy",
    title: "Palawan By Drone – El Nido & Coron, Philippines",
    url: "https://www.youtube.com/watch?v=jEYR-kcPtpM",
  },
].filter((c) => c.name);
