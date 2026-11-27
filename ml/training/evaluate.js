
export function sigmoid(value) {
  if (value >= 0) {
    return 1 / (1 + Math.exp(-value))
  }

  const exponential = Math.exp(value)

  return exponential / (1 + exponential)
}

export function predictProbability(
  features,
  weights,
  bias
) {
  let score = bias

  for (let i = 0; i < weights.length; i++) {
    score += features[i] * weights[i]
  }

  return sigmoid(score)
}

export function predictDataset(X, weights, bias) {
  return X.map(row =>
    predictProbability(row, weights, bias)
  )
}

function divide(a, b) {
  return b ? a / b : 0
}

export function calculateMetrics(
  actual,
  probabilities,
  threshold = 0.5
) {
  let tp = 0
  let tn = 0
  let fp = 0
  let fn = 0
  let squaredError = 0
  let logLoss = 0

  for (let i = 0; i < actual.length; i++) {
    const probability = probabilities[i]

    const predicted =
      probability >= threshold ? 1 : 0

    if (actual[i] === 1 && predicted === 1) tp++
    if (actual[i] === 0 && predicted === 0) tn++
    if (actual[i] === 0 && predicted === 1) fp++
    if (actual[i] === 1 && predicted === 0) fn++

    squaredError +=
      (probability - actual[i]) ** 2

    const p = Math.min(
      Math.max(probability, 1e-12),
      1 - 1e-12
    )

    logLoss -=
      actual[i] * Math.log(p) +
      (1 - actual[i]) * Math.log(1 - p)
  }

  const precision = divide(tp, tp + fp)
  const recall = divide(tp, tp + fn)

  return {
    threshold,

    accuracy: divide(tp + tn, actual.length),

    precision,

    recall,

    specificity: divide(tn, tn + fp),

    f1: divide(
      2 * precision * recall,
      precision + recall
    ),

    roc_auc: calculateAUC(actual, probabilities),

    average_precision:
      calculateAveragePrecision(
        actual,
        probabilities
      ),

    brier_score:
      divide(squaredError, actual.length),

    log_loss:
      divide(logLoss, actual.length),

    positive_rate:
      divide(tp + fn, actual.length),

    confusion_matrix: {
      true_positive: tp,
      true_negative: tn,
      false_positive: fp,
      false_negative: fn
    }
  }
}

export function calculateAUC(actual, probabilities) {
  const pairs = actual.map((label, index) => ({
    label,
    score: probabilities[index]
  }))

  pairs.sort((a, b) => a.score - b.score)

  let positives = 0
  let negatives = 0
  let positiveRankSum = 0

  let i = 0

  while (i < pairs.length) {
    let j = i + 1

    while (
      j < pairs.length &&
      pairs[j].score === pairs[i].score
    ) {
      j++
    }

    const averageRank = (i + 1 + j) / 2

    for (let k = i; k < j; k++) {
      if (pairs[k].label === 1) {
        positives++
        positiveRankSum += averageRank
      } else {
        negatives++
      }
    }

    i = j
  }

  if (!positives || !negatives) return null

  return (
    positiveRankSum -
    positives * (positives + 1) / 2
  ) / (positives * negatives)
}

export function calculateAveragePrecision(
  actual,
  probabilities
) {
  const pairs = actual.map((label, index) => ({
    label,
    score: probabilities[index]
  }))

  pairs.sort((a, b) => b.score - a.score)

  const totalPositives = actual.reduce(
    (sum, value) => sum + value,
    0
  )

  if (!totalPositives) return null

  let tp = 0
  let fp = 0
  let previousRecall = 0
  let averagePrecision = 0
  let i = 0

  while (i < pairs.length) {
    let j = i

    while (
      j < pairs.length &&
      pairs[j].score === pairs[i].score
    ) {
      if (pairs[j].label === 1) tp++
      else fp++

      j++
    }

    const precision = tp / (tp + fp)
    const recall = tp / totalPositives

    averagePrecision +=
      (recall - previousRecall) * precision

    previousRecall = recall
    i = j
  }

  return averagePrecision
}

export function selectThreshold(
  actual,
  probabilities
) {
  let bestThreshold = 0.1
  let bestF1 = -1

  for (let i = 1; i <= 99; i++) {
    const threshold = i / 100

    let tp = 0
    let fp = 0
    let fn = 0

    for (let j = 0; j < actual.length; j++) {
      const predicted =
        probabilities[j] >= threshold ? 1 : 0

      if (actual[j] === 1 && predicted === 1) tp++
      if (actual[j] === 0 && predicted === 1) fp++
      if (actual[j] === 1 && predicted === 0) fn++
    }

    const f1 = divide(
      2 * tp,
      2 * tp + fp + fn
    )

    if (f1 > bestF1) {
      bestF1 = f1
      bestThreshold = threshold
    }
  }

  return bestThreshold
}
