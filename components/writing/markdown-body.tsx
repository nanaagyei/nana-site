"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const MermaidHydrator = dynamic(
  () => import("./mermaid-hydrator").then((mod) => mod.MermaidHydrator),
  { ssr: false },
);

export function MarkdownBody({ html }: { html: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [diagramNear, setDiagramNear] = useState(false);

  // The diagram library is large, so it loads when the first diagram is about to come into view.
  useEffect(() => {
    const first = containerRef.current?.querySelector("[data-mermaid]");
    if (!first) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      seen.disconnect();
      setDiagramNear(true);
    }, { rootMargin: "600px" });
    seen.observe(first);
    return () => seen.disconnect();
  }, [html]);

  return (
    <>
      <div
        ref={containerRef}
        className="prose-custom"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {diagramNear ? <MermaidHydrator containerRef={containerRef} /> : null}
    </>
  );
}
