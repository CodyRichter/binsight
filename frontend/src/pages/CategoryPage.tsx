import { useParams } from "react-router";
import { CategoryRows } from "@/features/views";

export function CategoryPage() {
  return <CategoryRows category={useParams().category ?? ""} />;
}
