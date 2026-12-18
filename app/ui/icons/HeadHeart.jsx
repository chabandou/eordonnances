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
      d="M116 24c-48 0-84 36-84 84 0 27 12 52 32 68v44a12 12 0 0 0 12 12h74a12 12 0 0 0 12-12v-18h14c13 0 24-11 24-24v-20l14-8c8-5 9-16 2-23l-16-18c-4-49-40-85-84-85zm-4 52c9-13 28-11 33 4 5 14-6 29-33 46-27-17-38-32-33-46 5-15 24-17 33-4z"
    />
  </svg>
);
export default SvgComponent;
