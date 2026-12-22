import { useParams } from "react-router";
import { ViewRows, type ViewName } from "@/features/views";

export function ViewPage() {
  // The address is typed by people, so an unknown view is refused by the API.
  return <ViewRows view={(useParams().view ?? "") as ViewName} />;
}
