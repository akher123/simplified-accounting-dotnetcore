const MARKS = { done: '✓', problem: '!' }

/**
 * Where a document stands on its way. `at` is the current step (the number of steps when all are
 * done); `problem` names what went wrong at that step.
 */
export default function ProgressSteps({ label, steps, at, problem }) {
  const stateOf = (index) => {
    if (index < at) return 'done'
    if (index > at) return 'todo'
    return problem ? 'problem' : 'current'
  }

  return (
    <ol className="erp-progress" aria-label={label}>
      {steps.map((step, index) => {
        const state = stateOf(index)

        return (
          <li
            key={step}
            className={`erp-step erp-step-${state}`}
            aria-current={state === 'current' || state === 'problem' ? 'step' : undefined}
          >
            <span className="erp-step-mark" aria-hidden="true">
              {MARKS[state] ?? index + 1}
            </span>
            <span>{state === 'problem' ? problem : step}</span>
            {state === 'done' && <span className="visually-hidden"> (done)</span>}
          </li>
        )
      })}
    </ol>
  )
}
