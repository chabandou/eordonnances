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
      d="M128 52C68 52 24 91 8 128c16 37 60 76 120 76s104-39 120-76c-16-37-60-76-120-76z M80 128a48 48 0 1 0 96 0a48 48 0 1 0 -96 0z M98 128a30 30 0 1 0 60 0a30 30 0 1 0 -60 0z M131 116a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z"
    />
  </svg>
);
export default SvgComponent;
