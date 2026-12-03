// SMS / in-app reminder texts in English ('en') and Filipino ('tl').
const T = {
  en: {
    due: (child, vaccine, date, center) =>
      `Bulilit Care: ${child}'s ${vaccine} is due on ${date}. Please visit ${center}.`,
    overdue: (child, vaccine, date, center) =>
      `Bulilit Care: ${child}'s ${vaccine} is OVERDUE (was due ${date}). Please visit ${center} as soon as possible.`
  },
  tl: {
    due: (child, vaccine, date, center) =>
      `Bulilit Care: Due na ang ${vaccine} ni ${child} sa ${date}. Pumunta po sa ${center}.`,
    overdue: (child, vaccine, date, center) =>
      `Bulilit Care: OVERDUE na ang ${vaccine} ni ${child} (due ${date}). Pumunta po agad sa ${center}.`
  }
};

module.exports = T;
