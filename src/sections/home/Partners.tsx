import { getHomeContent, getPartners } from "@/lib/data";
import { PartnersShowcase } from "./PartnersShowcase";

export async function Partners() {
  const [{ partners: copy }, partners] = await Promise.all([getHomeContent(), getPartners()]);
  return (
    <>
      <p className="partners-head label">{copy.heading}</p>
      <PartnersShowcase partners={partners} />
    </>
  );
}
