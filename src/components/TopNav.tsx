import Link from "next/link";

export function TopNav() {
  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/matches" className="text-sm font-semibold text-neutral-900">
          Curling Scorer
        </Link>
        <nav className="flex items-center gap-2">
          <Link
            href="/matches"
            className="rounded-lg px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100"
          >
            試合一覧
          </Link>
        </nav>
      </div>
    </header>
  );
}
