// Simplified reference values based on the WHO Child Growth Standards (0-60 months).
// Median and -2 SD at selected ages, linearly interpolated in between.
//  - weight-for-age (kg)  -> below -2 SD = "underweight"
//  - length/height-for-age (cm) -> below -2 SD = "stunted"
// NOTE: approximate values for a school project. For real clinical use, replace with
// the official WHO / DOH tables.
const AGES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 18, 24, 36, 48, 60];

const WEIGHT = {
  M: {
    median: [3.3, 4.5, 5.6, 6.4, 7.0, 7.5, 7.9, 8.3, 8.6, 8.9, 9.2, 9.4, 9.6, 10.9, 12.2, 14.3, 16.3, 18.3],
    sd2neg: [2.5, 3.4, 4.3, 5.0, 5.6, 6.0, 6.4, 6.7, 6.9, 7.1, 7.4, 7.6, 7.7, 8.8, 9.7, 11.3, 12.7, 14.1]
  },
  F: {
    median: [3.2, 4.2, 5.1, 5.8, 6.4, 6.9, 7.3, 7.6, 7.9, 8.2, 8.5, 8.7, 8.9, 10.2, 11.5, 13.9, 16.1, 18.2],
    sd2neg: [2.4, 3.2, 3.9, 4.5, 5.0, 5.4, 5.7, 6.0, 6.3, 6.5, 6.7, 6.9, 7.0, 8.1, 9.0, 10.8, 12.3, 13.7]
  }
};

const HEIGHT = {
  M: {
    median: [49.9, 54.7, 58.4, 61.4, 63.9, 65.9, 67.6, 69.2, 70.6, 72.0, 73.3, 74.5, 75.7, 82.3, 87.1, 96.1, 103.3, 110.0],
    sd2neg: [46.1, 50.8, 54.4, 57.3, 59.7, 61.7, 63.3, 64.8, 66.2, 67.5, 68.7, 69.9, 71.0, 76.9, 81.0, 89.0, 95.4, 101.2]
  },
  F: {
    median: [49.1, 53.7, 57.1, 59.8, 62.1, 64.0, 65.7, 67.3, 68.7, 70.1, 71.5, 72.8, 74.0, 80.7, 86.4, 95.1, 102.7, 109.4],
    sd2neg: [45.4, 49.8, 53.0, 55.6, 57.8, 59.6, 61.2, 62.7, 64.0, 65.3, 66.5, 67.7, 68.9, 74.9, 80.0, 87.4, 94.1, 100.7]
  }
};

function interp(arr, months) {
  const m = Math.min(Math.max(months, 0), 60);
  for (let i = 0; i < AGES.length - 1; i++) {
    if (m <= AGES[i + 1]) {
      const t = (m - AGES[i]) / (AGES[i + 1] - AGES[i]);
      return arr[i] + t * (arr[i + 1] - arr[i]);
    }
  }
  return arr[arr.length - 1];
}

function reference(table, sex, months) {
  const t = table[sex] || table.M;
  return {
    median: Number(interp(t.median, months).toFixed(2)),
    sd2neg: Number(interp(t.sd2neg, months).toFixed(2))
  };
}

const weightReference = (sex, months) => reference(WEIGHT, sex, months);
const heightReference = (sex, months) => reference(HEIGHT, sex, months);
const weightStatus = (sex, months, kg) => (Number(kg) < weightReference(sex, months).sd2neg ? 'underweight' : 'normal');
const heightStatus = (sex, months, cm) => (Number(cm) < heightReference(sex, months).sd2neg ? 'stunted' : 'normal');

module.exports = { weightReference, heightReference, weightStatus, heightStatus };
