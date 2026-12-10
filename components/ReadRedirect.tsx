"use client";
import { useEffect } from "react";

export function ReadRedirect() {
  useEffect(() => { location.replace("/" + location.search + location.hash); }, []);
  return null;
}
