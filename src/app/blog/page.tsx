import { redirect } from "next/navigation";

/** "Blog" was renamed to "News". Kept only so old links keep working. */
export default function BlogRedirect() {
  redirect("/news");
}
