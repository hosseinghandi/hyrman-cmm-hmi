function RobotIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-8 w-8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      <path d="M5 19h4l2-6 3 2 5-7" />
      <path d="M8 19H4" />
      <path d="M7 7l3-2 3 3-3 3-3-2z" />
      <circle cx="18" cy="7" r="2" />
      <circle cx="6" cy="18" r="1" />
    </svg>
  );
}

function AxisIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Origin */}
      <circle cx="6" cy="18" r="1.2" fill="currentColor" stroke="none" />

      {/* X axis */}
      <path d="M6 18h13" />
      <path d="M16 15l3 3-3 3" />

      {/* Z axis */}
      <path d="M6 18V5" />
      <path d="M3 8l3-3 3 3" />

      {/* Y / depth axis */}
      <path d="M6 18l6-6" />
      <path d="M10 12h2v2" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M12 3l9 17H3L12 3z" />
      <path d="M12 9v5" />
      <circle cx="12" cy="17" r=".7" fill="currentColor" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="12" cy="7" r="3.5" />
      <path d="M5 21c.5-4 2.8-6 7-6s6.5 2 7 6" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.5-2.3 1a8 8 0 0 0-1.7-1L14.5 3h-5L9 6a8 8 0 0 0-1.7 1L5 6 3 9.5 5 11a7 7 0 0 0 0 2l-2 1.5L5 18l2.3-1a8 8 0 0 0 1.7 1l.5 3h5l.5-3a8 8 0 0 0 1.7-1l2.3 1 2-3.5-2-1.5c.1-.3.1-.7.1-1z" />
    </svg>
  );
}
interface ServoMotorIconProps {
  online?: boolean;
  className?: string;
}

function ServoMotorIcon({
  online = false,
  className = "",
}: ServoMotorIconProps) {
  return (
    <svg
      viewBox="0 0 122.88 94.59"
      className={`h-8 w-8 ${className}`}
      fill={online ? "#00521e" : "#c0c0c0"}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M43.58,92.2L31.9,80.53h-8.04
        c-2.81,0-5.11-2.3-5.11-5.11v-8.7h-4.87V76.9
        c0,2.17-1.78,3.95-3.95,3.95H3.95C1.78,80.85,0,79.07,0,76.9
        V42.4c0-2.17,1.78-3.95,3.95-3.95h5.98
        c2.17,0,3.95,1.78,3.95,3.95v10.18h4.87v-9.36
        c0-2.81,2.3-5.11,5.11-5.11h8.54l12.07-12.83
        c1.4-1.22,3.26-1.65,5.43-1.56h49.73
        c1.72,0.19,3.03,0.85,3.83,2.09
        c0.8,1.22,0.67,1.91,0.67,3.28v23.49H109V42.4
        c0-2.17,1.78-3.95,3.95-3.95h5.98
        c2.17,0,3.95,1.78,3.95,3.95v34.5
        c0,2.17-1.78,3.95-3.95,3.95h-5.98
        c-2.17,0-3.95-1.78-3.95-3.95V66.72h-4.87v0.92
        c0,2.73,0.08,4.38-1.66,6.64
        c-0.33,0.43-0.7,0.84-1.11,1.22L83.53,92.96
        c-0.89,0.99-2.24,1.53-4.02,1.63h-30.4
        C46.84,94.49,44.99,93.71,43.58,92.2L43.58,92.2z

        M63.71,61.78l-12.64-1.19l10.48-22.96h14.33
        l-8.13,13.17l14.62,1.62L55.53,84.64
        L63.71,61.78L63.71,61.78z

        M51.98,0h34.5c2.17,0,3.95,1.78,3.95,3.95
        v5.98c0,2.17-1.78,3.95-3.95,3.95H76.3v5.03H62.16
        v-5.03H51.98c-2.17,0-3.95-1.78-3.95-3.95V3.95
        C48.03,1.78,49.81,0,51.98,0L51.98,0z"
      />
    </svg>
  );
}

function ConnectionIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`h-5 w-5`}
      aria-hidden="true"
    >
      {/* Connection line */}
      <path
        d="M8 12H16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Left node */}
      <circle cx="6" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.8" />

      {/* Right node */}
      <circle cx="18" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.8" />

      {/* Upper connection */}
      <path
        d="M8 10L11 7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Lower connection */}
      <path
        d="M8 14L11 17"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Upper node */}
      <circle cx="13" cy="5" r="2" stroke="currentColor" strokeWidth="1.8" />

      {/* Lower node */}
      <circle cx="13" cy="19" r="2" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export {
  RobotIcon,
  AxisIcon,
  WarningIcon,
  UserIcon,
  SettingsIcon,
  ServoMotorIcon,
  ConnectionIcon,
};
