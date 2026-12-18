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
      d="M92 38c-13.25 0-24 10.75-24 24v12H42c-13.25 0-24 10.75-24 24v100c0 13.25 10.75 24 24 24h172c13.25 0 24-10.75 24-24V98c0-13.25-10.75-24-24-24h-26V62c0-13.25-10.75-24-24-24H92zm-4 36V62a8 8 0 0 1 8-8h64a8 8 0 0 1 8 8v12H88zm26 36h28v24h24v28h-24v24h-28v-24H90v-28h24v-24z"
    />
  </svg>
);
export default SvgComponent;
