export default function Hero() {
  return (
    <section className="flex flex-col justify-center">
      <div className="mb-6 inline-flex w-fit rounded-full bg-[#dfe8ff] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[#2453e6] shadow-sm">
        AI аналитика спортивных матчей
      </div>

      <h1 className="max-w-xl text-5xl font-black leading-[0.98] tracking-[-0.04em] md:text-6xl lg:text-7xl">
        Принимай умные решения с помощью
        <span className="block text-[#2453e6]">AI-аналитика</span>
      </h1>

      <p className="mt-6 max-w-xl text-lg leading-8 text-neutral-600">
        Выбирай матч или загружай скрин линии — AI проанализирует форму,
        составы, травмы, новости, вероятности и подскажет, где коэффициент
        выглядит наиболее выгодно.
      </p>

      <div className="mt-10 flex flex-col gap-4 sm:flex-row">
        <button className="rounded-2xl bg-[#2453e6] px-8 py-4 text-base font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/25">
          Анализ матча
        </button>
        <button className="rounded-2xl bg-[#cddcff] px-8 py-4 text-base font-semibold text-[#2453e6] transition hover:-translate-y-0.5 hover:bg-[#bdd0ff]">
          Загрузить скрин
        </button>
      </div>

      <div className="mt-12 grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ["15+", "лигов"],
          ["1000+", "обработанных матчей"],
          ["AI", "оценка value и риска"],
        ].map(([value, label]) => (
          <div
            key={label}
            className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm"
          >
            <div className="text-2xl font-bold text-[#2453e6]">{value}</div>
            <div className="mt-1 text-sm text-neutral-500">{label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}