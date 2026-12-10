import { getHomeContent, getPartners } from "@/lib/data";
import { PartnersShowcase } from "./PartnersShowcase";

export async function Partners() {
  const [{ partners: copy }, partners] = await Promise.all([getHomeContent(), getPartners()]);
  return (
    <>
      <div className="partners-head label">{copy.heading}</div>
      <PartnersShowcase partners={partners} />
      <div className="strip" aria-hidden="true" />
    </>
  );
}
