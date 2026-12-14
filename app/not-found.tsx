import Link from "next/link";
import PageHead from "@/components/PageHead";
import { Arrow } from "@/components/Icons";

export default function NotFound() {
  return (
    <PageHead title="Kjo faqe nuk u gjet." lead="Ndoshta pjesa është shitur ose lidhja është e vjetër.">
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className="btn btn-white" href="/katalogu/">
          Shiko katalogun <Arrow />
        </Link>
        <Link className="btn btn-ghost-white" href="/">
          Kreu
        </Link>
      </div>
    </PageHead>
  );
}
