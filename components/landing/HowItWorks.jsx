export default function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-7xl px-6 pb-20 lg:px-10">
      <div className="grid gap-6 md:grid-cols-3">
        {[
          {
            title: "1. Выбираешь матч",
            text: "Находишь нужную игру или вставляешь коэффициенты вручную.",
          },
          {
            title: "2. AI считает вероятности",
            text: "Учитываются форма, новости, травмы, стиль игры и рыночная линия.",
          },
          {
            title: "3. Получаешь value",
            text: "Сервис показывает fair odds, риск и где коэффициент интереснее рынка.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-[28px] border border-black/5 bg-white p-7 shadow-sm"
          >
            <div className="text-lg font-bold">{item.title}</div>
            <div className="mt-3 text-sm leading-7 text-neutral-600">
              {item.text}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}