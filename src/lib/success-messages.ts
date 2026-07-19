export type SuccessMessage = {
  emoji: string;
  title: string;
  subtitle: string;
};

const WARM_MESSAGES: SuccessMessage[] = [
  { emoji: "☀️", title: "Underbart!", subtitle: "Solen och vattnet – perfekt kombination." },
  { emoji: "🌊", title: "Härligt varmt!", subtitle: "Riktigt skönt vatten – badet är sparat." },
  { emoji: "🏖️", title: "Sommarbad!", subtitle: "Över 20 grader i vattnet – lyxigt!" },
  { emoji: "🫧", title: "Så härligt!", subtitle: "Ett varmt och minnesvärt bad i böckerna." },
  { emoji: "💦", title: "Fräscht!", subtitle: "Perfekt badväder – nu är det loggat." },
];

const PLEASANT_MESSAGES: SuccessMessage[] = [
  { emoji: "🌊", title: "Dopp registrerat!", subtitle: "Grymt jobbat – ännu ett bad i loggen." },
  { emoji: "🏊", title: "Plask plask!", subtitle: "Badet är sparat. Härligt!" },
  { emoji: "💦", title: "Fräscht!", subtitle: "Ett till minnesvärt bad i böckerna." },
  { emoji: "🫧", title: "Så härligt!", subtitle: "Doppet är registrerat. Bra jobbat!" },
];

const COOL_MESSAGES: SuccessMessage[] = [
  { emoji: "🌊", title: "Friskt dopp!", subtitle: "Svalkande vatten – bra jobbat!" },
  { emoji: "💪", title: "Modigt!", subtitle: "Ett svalt bad är nu sparat." },
];

const COLD_MESSAGES: SuccessMessage[] = [
  { emoji: "🥶", title: "Brrr, modigt!", subtitle: "Ett kallt dopp är nu sparat." },
  { emoji: "❄️", title: "Isbad?", subtitle: "Mod på riktigt – nu är det loggat." },
  { emoji: "🧊", title: "Kallsim!", subtitle: "Du är en hjälte. Badet är sparat." },
];

function pickRandom(messages: SuccessMessage[]): SuccessMessage {
  return messages[Math.floor(Math.random() * messages.length)];
}

export interface DipTemperatures {
  waterTemp?: number | null;
  airTemp?: number | null;
}

/** Swedish outdoor bathing context: >20°C water is warm, <10°C is cold. */
export function getSuccessMessage(temps?: DipTemperatures): SuccessMessage {
  const water = temps?.waterTemp;
  const air = temps?.airTemp;

  if (water != null) {
    if (water < 10) return pickRandom(COLD_MESSAGES);
    if (water < 15) return pickRandom(COOL_MESSAGES);
    if (water >= 20) return pickRandom(WARM_MESSAGES);
    return pickRandom(PLEASANT_MESSAGES);
  }

  if (air != null) {
    if (air < 10) return pickRandom(COLD_MESSAGES);
    if (air < 15) return pickRandom(COOL_MESSAGES);
    if (air >= 20) return pickRandom(WARM_MESSAGES);
    return pickRandom(PLEASANT_MESSAGES);
  }

  return pickRandom(PLEASANT_MESSAGES);
}
