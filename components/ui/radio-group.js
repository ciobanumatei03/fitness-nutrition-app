import React from "react";

export default function RadioGroup({ name, children }) {
  return (
    <div className="flex space-x-6 mt-2 mb-4">
      {React.Children.map(children, (child) =>
        React.cloneElement(child, { name })
      )}
    </div>
  );
}
