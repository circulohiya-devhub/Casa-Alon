// A bank of mist over the join between the header and the wave section, so
// there's no straight line where one ends and the other begins. It sits on
// top of both: solid cream where the header's own mist ends, billowing down
// over the top of the wave section with a soft, uneven lower edge. It scrolls
// with the page, so once the wave section holds in place the mist drifts up
// and away, revealing the water. Its cloud layers drift slowly sideways
// ("mist-drift" in globals.css, only with motion allowed).
export default function MistSeam() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative z-20 h-0">
      {/* The clouds are drawn wider than the screen so they can drift; this
          box trims them to the screen width so the page can't scroll sideways. */}
      <div className="absolute inset-x-0 -top-3 h-[32vh] min-h-[220px] overflow-hidden">
      <svg
        viewBox="0 0 1440 400"
        preserveAspectRatio="none"
        className="absolute -left-[5%] top-0 h-full w-[110%]"
      >
        <defs>
          <filter id="mist-seam-blur" x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
        </defs>
        <g fill="#faf6ee" filter="url(#mist-seam-blur)">
          {/* Solid over the join itself */}
          <rect x="-200" y="-100" width="1840" height="215" />
          {/* Dense billows just below it */}
          <g className="mist-seam-a" opacity="0.95">
            <ellipse cx="60" cy="130" rx="210" ry="62" />
            <ellipse cx="380" cy="150" rx="240" ry="70" />
            <ellipse cx="700" cy="120" rx="200" ry="55" />
            <ellipse cx="990" cy="155" rx="260" ry="72" />
            <ellipse cx="1330" cy="128" rx="230" ry="60" />
            <ellipse cx="1600" cy="145" rx="200" ry="60" />
          </g>
          {/* Softer, lower puffs, so the lower edge is uneven */}
          <g className="mist-seam-b" opacity="0.6">
            <ellipse cx="180" cy="215" rx="170" ry="52" />
            <ellipse cx="560" cy="235" rx="150" ry="46" />
            <ellipse cx="860" cy="205" rx="190" ry="50" />
            <ellipse cx="1180" cy="240" rx="160" ry="48" />
            <ellipse cx="1450" cy="210" rx="170" ry="50" />
          </g>
          {/* Thin wisps trailing furthest down */}
          <g className="mist-seam-c" opacity="0.32">
            <ellipse cx="320" cy="300" rx="140" ry="34" />
            <ellipse cx="760" cy="290" rx="120" ry="30" />
            <ellipse cx="1080" cy="315" rx="150" ry="36" />
          </g>
        </g>
      </svg>
      </div>
    </div>
  );
}
