"use client";
import React from "react";
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaExclamationTriangle } from "react-icons/fa";

const Alert = ({ type = "info", message }) => {
  const types = {
    success: {
      bg: "bg-green-100 border-green-500 text-green-700",
      icon: <FaCheckCircle className="w-5 h-5 mx-1" />,
    },
    error: {
      bg: "bg-red-100 border-red-500 text-red-700",
      icon: <FaExclamationCircle className="w-5 h-5 mx-1" />,
    },
    warning: {
      bg: "bg-yellow-100 border-yellow-500 text-yellow-700",
      icon: <FaExclamationTriangle className="w-5 h-5 mx-1" />,
    },
    info: {
      bg: "bg-blue-100 border-blue-500 text-blue-700",
      icon: <FaInfoCircle className="w-5 h-5 mx-1" />,
    },
  };

  const style = types[type] || types.info;

  return (
    <div className={`flex items-center p-4 mb-4 text-sm border rounded-lg ${style.bg}`}>
      {style.icon}
      <span>{message}</span>
    </div>
  );
};

export default Alert;
