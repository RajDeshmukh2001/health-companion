import { Link } from "react-router";

import logo from "@/assets/App_Logo.png";

const Logo = () => {
  return (
    <Link
      to="/"
      className="flex min-w-0 items-center gap-2.5 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <img src={logo} alt="" className="size-8 rounded object-contain" />
      <span className="truncate text-title-md font-semibold">Health Companion</span>
    </Link>
  );
};

export default Logo;
