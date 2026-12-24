import { GitHubIcon, LinkedInIcon } from "@/components/primitives/icons";
import { SITE } from "@/lib/site";

const item = "inline-flex min-h-11 items-center gap-2 font-medium underline decoration-transparent decoration-2 underline-offset-4 hover:decoration-signal";

export function Footer() {
  return (
    <footer className="relative bg-field-sunk px-4 py-8 text-sm text-on-field sm:px-6">
      {/* The right side stays clear for the "Write to me" button. */}
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-10 gap-y-2 pr-36">
        <span>
          {SITE.name}, {new Date().getFullYear()}
        </span>
        <ul className="flex flex-wrap gap-x-6">
          <li>
            <a href={SITE.social.github} target="_blank" rel="noopener noreferrer" className={item}>
              <GitHubIcon /> GitHub
            </a>
          </li>
          <li>
            <a href={SITE.social.linkedin} target="_blank" rel="noopener noreferrer" className={item}>
              <LinkedInIcon /> LinkedIn
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
