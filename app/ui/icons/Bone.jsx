import * as React from "react";
const SvgComponent = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 256 256"
    {...props}
  >
    <path
      fill="currentColor"
      d="M63.7 165.5L165.5 63.7L192.3 90.5L90.5 192.3z M36.8 165.5a24 24 0 1 1 48 0a24 24 0 1 1 -48 0z M66.5 195.2a24 24 0 1 1 48 0a24 24 0 1 1 -48 0z M141.5 60.8a24 24 0 1 1 48 0a24 24 0 1 1 -48 0z M171.2 90.5a24 24 0 1 1 48 0a24 24 0 1 1 -48 0z"
    />
  </svg>
);
export default SvgComponent;
