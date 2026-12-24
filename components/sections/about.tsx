"use client";

import { useRouter } from "next/navigation";
import FlowingMenu from "@/components/reactbits/flowing-menu";
import { profile } from "@/lib/profile";

const FIELDS = [
  { text: "AI Systems", link: "/projects#ai-systems", meta: "Veridex, Noetherkin", marquee: "Retrieval and agents that show their evidence" },
  { text: "Machine Learning", link: "/projects#machine-learning", meta: "Stormlog, Leaks Lab", marquee: "Where GPU memory and latency really go" },
  {
    text: "Math",
    meta: "Two degrees",
    marquee: profile.education.map((e) => `${e.degree}, ${e.school}`).join(" and "),
  },
  { text: "Software Engineering", link: "/projects#software", meta: "Nkwapa, RegexLens", marquee: "Tools people depend on, tested like it" },
];

export function About() {
  const router = useRouter();

  return (
    <section id="about" className="border-t border-line text-ink">
      <h2 className="sr-only">About</h2>
      <div className="h-[26rem] font-display font-light sm:h-[36rem]">
        <FlowingMenu
          items={FIELDS}
          align="left"
          showIndex={false}
          speed={14}
          magnet={0}
          bgColor="var(--field)"
          textColor="var(--on-field)"
          marqueeBgColor="var(--signal)"
          marqueeTextColor="var(--on-signal)"
          borderColor="var(--field-line)"
          ariaLabel="What I work on"
          onItemClick={(item, _index, event) => {
            if (!item.link || event.metaKey || event.ctrlKey || event.shiftKey) return;
            event.preventDefault();
            router.push(item.link);
          }}
        />
      </div>
      <div className="mx-auto max-w-[1288px] px-4 py-16 sm:px-6 sm:py-24">
        <p className="max-w-[46ch] text-xl leading-relaxed sm:text-2xl">{profile.bio}</p>
      </div>
    </section>
  );
}
