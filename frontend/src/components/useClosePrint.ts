import { useLocation, useNavigate } from "react-router";

/** Close goes back, or to the page that opens this one when it was opened from its address. */
export function useClosePrint(opener: string): () => void {
  const navigate = useNavigate();
  const { key } = useLocation();
  return () => (key === "default" ? navigate(opener, { replace: true }) : navigate(-1));
}
