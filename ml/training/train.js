
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  loadDataset,
  splitDataset,
  fitPreprocessor,
  transformDataset
} from './preprocess.js'

import {
  sigmoid,
  predictDataset,
  calculateMetrics,
  selectThreshold
} from './evaluate.js'

const ROOT = fileURLToPath(
  new URL('../', import.meta.url)
)

const CONFIG = {
  epochs: 60,
  learningRate: 0.03,
  batchSize: 256,
  regularization: 0.001,
  seed: 42
}

// ==========================================
// REPRODUCIBLE RANDOM GENERATOR
// ==========================================

let seed = CONFIG.seed

function random() {
  seed = (
    Math.imul(1664525, seed) + 1013904223
  ) >>> 0

  return seed / 4294967296
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))

    ;[array[i], array[j]] = [
      array[j],
      array[i]
    ]
  }
}

// ==========================================
// TRAIN LOGISTIC REGRESSION
// ==========================================

function trainModel(X, y, validation) {
  const featureCount = X[0].length

  const weights = new Float64Array(featureCount)

  const positiveRate =
    y.reduce((sum, value) => sum + value, 0) /
    y.length

  let bias = Math.log(
    positiveRate / (1 - positiveRate)
  )

  const indices = Array.from(
    { length: X.length },
    (_, index) => index
  )

  let bestWeights = Array.from(weights)
  let bestBias = bias
  let bestLoss = Infinity
  let bestEpoch = 0

  for (
    let epoch = 1;
    epoch <= CONFIG.epochs;
    epoch++
  ) {
    shuffle(indices)

    for (
      let start = 0;
      start < indices.length;
      start += CONFIG.batchSize
    ) {
      const end = Math.min(
        start + CONFIG.batchSize,
        indices.length
      )

      const batchSize = end - start

      const gradients =
        new Float64Array(featureCount)

      let biasGradient = 0

      for (let i = start; i < end; i++) {
        const index = indices[i]

        const features = X[index]

        let score = bias

        for (let j = 0; j < featureCount; j++) {
          score += weights[j] * features[j]
        }

        const probability = sigmoid(score)

        const error = probability - y[index]

        for (let j = 0; j < featureCount; j++) {
          gradients[j] += error * features[j]
        }

        biasGradient += error
      }

      for (let j = 0; j < featureCount; j++) {
        weights[j] -= CONFIG.learningRate * (
          gradients[j] / batchSize +
          CONFIG.regularization * weights[j]
        )
      }

      bias -= CONFIG.learningRate *
        biasGradient / batchSize
    }

    const probabilities = predictDataset(
      validation.X,
      weights,
      bias
    )

    let loss = 0

    for (let i = 0; i < probabilities.length; i++) {
      const p = Math.min(
        Math.max(probabilities[i], 1e-12),
        1 - 1e-12
      )

      loss -=
        validation.y[i] * Math.log(p) +
        (1 - validation.y[i]) * Math.log(1 - p)
    }

    loss /= probabilities.length

    if (loss < bestLoss) {
      bestLoss = loss
      bestWeights = Array.from(weights)
      bestBias = bias
      bestEpoch = epoch
    }

    if (epoch === 1 || epoch % 5 === 0) {
      console.log(
        `Epoch ${epoch}/${CONFIG.epochs}`,
        `Validation Loss: ${loss.toFixed(6)}`
      )
    }
  }

  console.log('Best epoch:', bestEpoch)

  return {
    weights: bestWeights,
    bias: bestBias,
    bestEpoch
  }
}

// ==========================================
// MAIN TRAINING PIPELINE
// ==========================================

function main() {
  console.log('===================================')
  console.log('CareBridge AI - Model Training')
  console.log('===================================')

  const startTime = Date.now()

  const rows = loadDataset()

  const { train, validation, test } =
    splitDataset(rows)

  if (!train.length || !validation.length || !test.length) {
    throw new Error('One or more dataset splits are empty.')
  }

  const preprocessor = fitPreprocessor(train)

  console.log(
    'Encoded features:',
    preprocessor.features.length
  )

  console.log('Transforming datasets...')

  const trainingData = transformDataset(
    train,
    preprocessor
  )

  const validationData = transformDataset(
    validation,
    preprocessor
  )

  const testData = transformDataset(
    test,
    preprocessor
  )

  console.log('Training Logistic Regression...')

  const trained = trainModel(
    trainingData.X,
    trainingData.y,
    validationData
  )

  // Select threshold using validation data only.

  const validationProbabilities =
    predictDataset(
      validationData.X,
      trained.weights,
      trained.bias
    )

  const highThreshold = selectThreshold(
    validationData.y,
    validationProbabilities
  )

  // Demonstration-only risk bands.

  const mediumThreshold = highThreshold / 2

  const validationMetrics = calculateMetrics(
    validationData.y,
    validationProbabilities,
    highThreshold
  )

  // Final evaluation on held-out test data.

  const testProbabilities = predictDataset(
    testData.X,
    trained.weights,
    trained.bias
  )

  const testMetrics = calculateMetrics(
    testData.y,
    testProbabilities,
    highThreshold
  )

  const model = {
    version: `carebridge-lr-${Date.now()}`,

    algorithm: 'Logistic Regression',

    trained_at: new Date().toISOString(),

    dataset:
      'UCI Diabetes 130-US Hospitals 1999-2008',

    target:
      'Recorded hospital readmission within 30 days',

    weights: trained.weights,

    bias: trained.bias,

    preprocessor,

    thresholds: {
      medium: mediumThreshold,
      high: highThreshold
    },

    threshold_method:
      'High threshold selected by validation F1; medium is half of high',

    intended_use:
      'Hackathon proof of concept only',

    limitations: [
      'Historical diabetes-focused dataset',
      'Not clinically validated',
      'Risk drivers are associations, not causal effects',
      'Probability calibration has not been independently validated'
    ]
  }

  const metrics = {
    model_version: model.version,

    dataset_records: rows.length,

    training_records: train.length,

    validation_records: validation.length,

    test_records: test.length,

    feature_count: preprocessor.features.length,

    training_config: CONFIG,

    best_epoch: trained.bestEpoch,

    training_seconds:
      (Date.now() - startTime) / 1000,

    validation: validationMetrics,

    test: testMetrics
  }

  const artifactsDirectory =
    path.join(ROOT, 'artifacts')

  fs.mkdirSync(
    artifactsDirectory,
    { recursive: true }
  )

  fs.writeFileSync(
    path.join(artifactsDirectory, 'model.json'),
    JSON.stringify(model, null, 2)
  )

  fs.writeFileSync(
    path.join(artifactsDirectory, 'metrics.json'),
    JSON.stringify(metrics, null, 2)
  )

  console.log('\n===================================')
  console.log('TRAINING COMPLETED')
  console.log('===================================')

  console.table({
    Accuracy:
      (testMetrics.accuracy * 100).toFixed(2) + '%',

    Precision:
      (testMetrics.precision * 100).toFixed(2) + '%',

    Recall:
      (testMetrics.recall * 100).toFixed(2) + '%',

    F1:
      testMetrics.f1.toFixed(4),

    ROC_AUC:
      testMetrics.roc_auc?.toFixed(4),

    Average_Precision:
      testMetrics.average_precision?.toFixed(4),

    Brier_Score:
      testMetrics.brier_score.toFixed(4)
  })

  console.log(
    'Confusion Matrix:',
    testMetrics.confusion_matrix
  )

  console.log('Medium threshold:', mediumThreshold)
  console.log('High threshold:', highThreshold)

  console.log('\nSaved: artifacts/model.json')
  console.log('Saved: artifacts/metrics.json')
}

main()
