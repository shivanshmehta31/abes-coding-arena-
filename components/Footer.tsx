import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
          <div className="max-w-sm">
            <span className="text-lg font-bold tracking-tight">
              ABES <span className="gradient-text">Coding Arena</span>
            </span>
            <p className="mt-2 text-sm text-muted">
              Built to help students code consistently and compete confidently.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">Links</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                <a href="https://leetcode.com" target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
                  LeetCode
                </a>
              </li>
              <li>
                <a href="https://www.codechef.com" target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
                  CodeChef
                </a>
              </li>
              <li>
                <Link href="/about" className="hover:text-foreground">
                  About
                </Link>
              </li>
              <li>
                <a href="mailto:contact@abescodingarena.example" className="hover:text-foreground">
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6">
          <p className="text-xs text-muted">
            This platform is an independent student-support portal and is not affiliated with LeetCode or CodeChef.
          </p>
          <p className="mt-2 text-xs text-muted">
            &copy; {new Date().getFullYear()} ABES Coding Arena. All problem and contest data belongs to its
            respective platform.
          </p>
        </div>
      </div>
    </footer>
  );
}
