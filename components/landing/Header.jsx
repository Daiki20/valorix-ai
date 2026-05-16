export default function Header() {
  return (
    <header className="w-full border-b border-black/5 bg-white/60 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        <div className="flex items-center gap-2">
          <div className="text-2xl font-light italic tracking-tight text-neutral-500">
            Valorix
          </div>
          <div className="text-2xl font-semibold tracking-tight text-[#2453e6]">
            ai
          </div>
        </div>

        <nav className="hidden items-center gap-8 text-sm text-neutral-500 md:flex">
          <a href="#how" className="transition hover:text-[#2453e6]">
            Как это работает?
          </a>
          <a href="#faq" className="transition hover:text-[#2453e6]">
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <button className="rounded-full border border-[#2453e6] px-5 py-2 text-sm font-medium text-[#2453e6] transition hover:bg-[#2453e6] hover:text-white">
            Пополнить
          </button>
          <button className="rounded-full border border-[#2453e6] px-5 py-2 text-sm font-medium text-[#2453e6] transition hover:bg-[#2453e6] hover:text-white">
            Войти
          </button>
        </div>
      </div>
    </header>
  );
}