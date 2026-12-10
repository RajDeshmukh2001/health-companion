import { Route, Routes } from "react-router";

import Home from "@/pages/Home";
import NotFound from "@/pages/NotFound";
import Register from "@/pages/Register";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
