export function Footer() {
  return (
    <footer className="border-t-[3px] border-ink bg-ink text-paper">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p className="max-w-xl text-sm text-paper/70">
          DSA Lab runs reference algorithm traces for every visualization. Your own code runs in a
          restricted server sandbox.
        </p>
        <p className="font-mono text-2xs uppercase tracking-[0.18em] text-paper/60">
          Select → understand → run → watch → experiment → master
        </p>
      </div>
    </footer>
  );
}
