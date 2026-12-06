import React from "react";

const HomeSpinner = ({ size = "w-10 h-10" }) => {
  return (
    <div className="flex justify-center items-center">
      <div
        className={`${size} rounded-full border-4 border-t-[#e9f2f5] border-r-[#13243c] border-b-[#e9f2f5] border-l-[#13243c] animate-spin`}
      ></div>
    </div>
  );
};

export default HomeSpinner;
