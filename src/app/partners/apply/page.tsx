import type { Metadata } from "next";
import Link from "next/link";
import { CollaboratorForm } from "@/components/partners/CollaboratorForm";
import { getCollaboratorGroups } from "@/lib/data";

export const metadata: Metadata = { title: "Become a collaborator", description: "Tell us about your organisation and how we could work together." };

export default async function ApplyPage() {
  const groups = await getCollaboratorGroups();
  return (
    <>
      <div className="ev-hero ev-hero-short">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/partners">Partners</Link><span aria-hidden="true">/</span><span>Become a collaborator</span></nav>
        <h1 className="serif">Become a collaborator.</h1>
        <p className="ev-hero-lede">Collaborators are organisations and groups we work with on research, software and community. Tell us about yours, and a member of our team will reply.</p>
      </div>
      <section className="sec left ev-form-wrap">
        <CollaboratorForm categories={groups.map((g) => g.title)} />
      </section>
      <section className="sec left pt-faq">
        <details open>
          <summary>What collaborators give</summary>
          <p>Time, expertise, code, data, review or a place to meet. Collaboration never buys influence over what we publish, and it carries no preferential access.</p>
        </details>
        <details>
          <summary>What happens next</summary>
          <p>We read every application. If there is a good fit we reply by email to arrange a first conversation, and agree how you would like to be listed on this page.</p>
        </details>
      </section>
    </>
  );
}
