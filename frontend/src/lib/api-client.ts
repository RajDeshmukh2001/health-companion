import axios from "axios";

import { env } from "@/config/env";
import { supabase } from "@/lib/supabase";

export const api = axios.create({
  baseURL: env.API_BASE_URL,
  allowAbsoluteUrls: false,
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  const { data, error } = await supabase.auth.getSession();

  if (error || !data.session) {
    throw new Error("Authentication required.");
  }

  config.headers.set("Authorization", `Bearer ${data.session.access_token}`);

  return config;
});
