import * as React from "react";
const SvgComponent = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 256 256"
    {...props}
  >
    <path
      fill="currentColor"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M128 22c-36 0-62 28-62 62 0 25 14 48 33 70l-34 50 29 20 34-49 34 49 29-20-34-50c19-22 33-45 33-70 0-34-26-62-62-62z M128 54c15 0 28 12 28 28 0 12-9 27-28 46-19-19-28-34-28-46 0-16 13-28 28-28z"
    />
  </svg>
);
export default SvgComponent;
