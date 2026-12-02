"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center py-16 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Katalog se teď nepodařilo načíst</h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        Data o nabídkách a cenách načítáme ze zdroje Zážitky.cz, který může mít krátkodobý výpadek.
        Zkuste stránku načíst znovu, nebo si mezitím projděte naše průvodce výběrem na blogu.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 press-effect"
        >
          Zkusit znovu
        </button>
        <Link
          href="/blog"
          className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Přejít na blog
        </Link>
      </div>
    </div>
  );
}
