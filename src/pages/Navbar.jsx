import React from "react";
import { MapPinPen } from "lucide-react";
const Navbar = () => {
  return (
    <nav className="bg-green-600 text-white flex items-center justify-start p-2">
      <div>
        <h2 className="text-2xl font-bold">HOPE</h2>
      </div>
      <div className="">
        <span>Deliver to Nigeria</span>
        <span className="">
          <MapPinPen /> &nbsp; Nigeria
        </span>
      </div>
    </nav>
  );
};

export default Navbar;
