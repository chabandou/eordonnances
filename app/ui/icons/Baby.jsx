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
      d="M128 38c14-14 38-8 36 10-1 6-5 11-9 14 29 9 51 33 58 63 10 2 18 11 18 22s-8 20-18 22c-10 32-42 55-85 55s-75-23-85-55c-10-2-18-11-18-22s8-20 18-22c8-36 39-63 77-66-3-9-1-15 8-21zm-34 94a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm68 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm-56 42c7 13 15 19 22 19s15-6 22-19c3-6 12-1 9 5-9 17-20 26-31 26s-22-9-31-26c-3-6 6-11 9-5z"
    />
  </svg>
);
export default SvgComponent;
