/**
 * LoginArt — decorative dashed routes with moving dots behind the login
 * panel (hidden from screen readers).
 */
export default function LoginArt() {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 400 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <path
        id="route1"
        d="M-20 180 C 80 120, 220 220, 420 140"
        fill="none"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="1.2"
        strokeDasharray="5 9"
      >
        <animate attributeName="stroke-dashoffset" from="0" to="-56" dur="6s" repeatCount="indefinite" />
      </path>
      <path
        id="route2"
        d="M-20 480 C 120 400, 260 560, 420 440"
        fill="none"
        stroke="rgba(255,255,255,0.42)"
        strokeWidth="1"
        strokeDasharray="5 9"
      >
        <animate attributeName="stroke-dashoffset" from="0" to="-56" dur="8s" repeatCount="indefinite" />
      </path>
      <path
        id="route3"
        d="M-20 680 C 100 620, 240 720, 420 640"
        fill="none"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="1.2"
        strokeDasharray="5 9"
      >
        <animate attributeName="stroke-dashoffset" from="0" to="-56" dur="10s" repeatCount="indefinite" />
      </path>

      <g fill="rgba(255,255,255,0.85)">
        <path d="M0 -5 L10 0 L0 5 L2 0 Z">
          <animateMotion dur="14s" repeatCount="indefinite" rotate="auto">
            <mpath href="#route1" />
          </animateMotion>
        </path>
      </g>
      <g fill="rgba(255,255,255,0.75)">
        <path d="M0 -5 L10 0 L0 5 L2 0 Z">
          <animateMotion dur="18s" repeatCount="indefinite" rotate="auto">
            <mpath href="#route2" />
          </animateMotion>
        </path>
      </g>
      <g fill="rgba(255,255,255,0.65)">
        <path d="M0 -5 L10 0 L0 5 L2 0 Z">
          <animateMotion dur="22s" repeatCount="indefinite" rotate="auto">
            <mpath href="#route3" />
          </animateMotion>
        </path>
      </g>

      <g fill="rgba(255,255,255,0.85)">
        <circle cx="90" cy="155" r="3" />
        <circle cx="310" cy="165" r="3" />
        <circle cx="150" cy="445" r="3" />
        <circle cx="330" cy="470" r="3" />
        <circle cx="110" cy="655" r="3" />
      </g>
      <g fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2">
        <circle cx="90" cy="155" r="6">
          <animate attributeName="r" values="6;12;6" dur="3s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.5;0;0.5" dur="3s" repeatCount="indefinite" />
        </circle>
        <circle cx="330" cy="470" r="6">
          <animate attributeName="r" values="6;12;6" dur="4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.5;0;0.5" dur="4s" repeatCount="indefinite" />
        </circle>
        <circle cx="110" cy="655" r="6">
          <animate attributeName="r" values="6;12;6" dur="3.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.5;0;0.5" dur="3.5s" repeatCount="indefinite" />
        </circle>
      </g>
    </svg>
  )
}
