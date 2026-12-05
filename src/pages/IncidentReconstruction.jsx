

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ShieldAlert,
  Mail,
  Activity,
  Clock,
  FileSearch,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'

import { incidentCase } from '../data/incidentCase'

const severityStyles = {
  medium: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-400',
  high: 'border-orange-500/30 bg-orange-500/10 text-orange-400',
  critical: 'border-red-500/30 bg-red-500/10 text-red-400',
}

function Section({ title, icon: Icon, children }) {
  return (
    <section className="rounded-2xl border border-cyber-border bg-cyber-surface p-5 sm:p-7">
      <div className="mb-5 flex items-center gap-3">
        <Icon size={21} className="text-cyber-green" />
        <h2 className="text-lg font-bold text-cyber-text">
          {title}
        </h2>
      </div>
      {children}
    </section>
  )
}

function IncidentReconstruction() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})

  const initialTimelineOrder = [
    'files',
    'email',
    'mfa',
    'failed',
    'login',
  ]

  const [timelineOrder, setTimelineOrder] = useState(
    initialTimelineOrder
  )

  const [submitted, setSubmitted] = useState(false)

  const timelineIsCorrect = useMemo(() => {
    const expected = [...incidentCase.timeline]
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
      .map((event) => event.id)

    return expected.every((id, index) => timelineOrder[index] === id)
  }, [timelineOrder])

  const questionScore = incidentCase.questions.filter(
    (question) => answers[question.id] === question.correctAnswer
  ).length

  const containmentCorrect =
    answers.containment === incidentCase.containment.correctAnswer

  const totalScore =
    questionScore +
    (timelineIsCorrect ? 1 : 0) +
    (containmentCorrect ? 1 : 0)

  const totalPoints = incidentCase.questions.length + 2

  function updateAnswer(questionId, value) {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: value,
    }))
    setSubmitted(false)
  }

  function moveTimeline(index, direction) {
    const nextIndex = index + direction

    if (nextIndex < 0 || nextIndex >= timelineOrder.length) return

    setTimelineOrder((previous) => {
      const updated = [...previous]
      ;[updated[index], updated[nextIndex]] = [
        updated[nextIndex],
        updated[index],
      ]
      return updated
    })

    setSubmitted(false)
  }

  function handleSubmit() {
    const allQuestionsAnswered = incidentCase.questions.every(
      (question) => answers[question.id] !== undefined
    )

    if (!allQuestionsAnswered || !answers.containment) return

    setSubmitted(true)
    setStep(4)
  }

  function resetInvestigation() {
    setAnswers({})
    setTimelineOrder(initialTimelineOrder)
    setSubmitted(false)
    setStep(0)
  }

  const steps = [
    'Briefing',
    'Email forensics',
    'Log analysis',
    'Timeline & response',
    'Final report',
  ]

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7 px-5 py-8 sm:px-8">
      <Link
        to="/missions"
        className="inline-flex items-center gap-2 text-sm text-cyber-muted hover:text-cyber-green"
      >
        <ArrowLeft size={17} />
        Back to Missions
      </Link>

      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyber-green">
          Advanced Security Operations
        </p>

        <h1 className="mt-2 text-3xl font-bold text-cyber-text sm:text-4xl">
          Incident Reconstruction
        </h1>

        <p className="mt-3 text-sm leading-6 text-cyber-muted">
          Correlate digital evidence. Reconstruct the attack.
          Make the containment decision.
        </p>
      </header>

      <div className="rounded-xl border border-cyber-border bg-cyber-surface p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-cyber-muted">
            INVESTIGATION PROGRESS
          </span>
          <span className="text-xs text-cyber-green">
            {step + 1} / {steps.length}
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-cyber-border">
          <div
            className="h-full rounded-full bg-cyber-green transition-all"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {steps.map((label, index) => (
            <span
              key={label}
              className={`rounded-full border px-3 py-1 text-[10px] ${
                index === step
                  ? 'border-cyber-green bg-cyber-green/10 text-cyber-green'
                  : index < step
                    ? 'border-cyber-border text-cyber-muted'
                    : 'border-transparent text-cyber-muted/50'
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {step === 0 && (
        <>
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
            <div className="flex items-center gap-3">
              <ShieldAlert className="text-red-400" size={26} />
              <span className="text-xs font-bold uppercase tracking-widest text-red-400">
                Active Incident
              </span>
            </div>

            <h2 className="mt-4 text-2xl font-bold text-cyber-text">
              {incidentCase.title}
            </h2>

            <p className="mt-2 text-sm text-cyber-muted">
              Organization: {incidentCase.organization}
            </p>

            <p className="mt-5 text-sm leading-7 text-cyber-muted">
              {incidentCase.briefing}
            </p>
          </div>

          <Section title="Your mission" icon={FileSearch}>
            <ul className="space-y-3 text-sm text-cyber-muted">
              <li>01. Investigate the suspicious email.</li>
              <li>02. Correlate authentication and access logs.</li>
              <li>03. Reconstruct the sequence of events.</li>
              <li>04. Select an appropriate containment response.</li>
              <li>05. Produce an evidence-based incident report.</li>
            </ul>
          </Section>
        </>
      )}

      {step === 1 && (
        <>
          <Section title="Suspicious email evidence" icon={Mail}>
            <div className="space-y-4 text-sm">
              {[
                ['From', incidentCase.email.from],
                ['Reply-to', incidentCase.email.replyTo],
                ['Subject', incidentCase.email.subject],
                ['Received', incidentCase.email.receivedAt],
                ['URL', incidentCase.email.url],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="border-b border-cyber-border pb-3"
                >
                  <p className="text-xs text-cyber-muted">{label}</p>
                  <p className="mt-1 break-all font-medium text-cyber-text">
                    {value}
                  </p>
                </div>
              ))}

              <div className="rounded-xl bg-cyber-card p-4">
                <p className="text-xs font-bold text-cyber-muted">
                  MESSAGE BODY
                </p>
                <p className="mt-2 leading-6 text-cyber-text">
                  {incidentCase.email.body}
                </p>
              </div>
            </div>
          </Section>

          <Section title="Forensic indicators" icon={AlertTriangle}>
            <div className="space-y-3">
              {incidentCase.email.indicators.map((indicator) => (
                <div
                  key={indicator.label}
                  className="rounded-xl border border-cyber-border bg-cyber-card p-4"
                >
                  <p className="text-sm font-semibold text-red-400">
                    {indicator.label}
                  </p>
                  <p className="mt-2 text-xs leading-6 text-cyber-muted">
                    {indicator.detail}
                  </p>
                </div>
              ))}
            </div>
          </Section>
        </>
      )}

      {step === 2 && (
        <Section title="Authentication and system logs" icon={Activity}>
          <p className="mb-5 text-xs leading-6 text-cyber-muted">
            Examine the timestamps, account identifiers, source IPs and
            severity. Look for relationships between events.
          </p>

          <div className="space-y-3">
            {incidentCase.logs.map((log) => (
              <article
                key={log.id}
                className="rounded-xl border border-cyber-border bg-cyber-card p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-cyber-text">
                    {log.event}
                  </p>
                  <span
                    className={`rounded-full border px-2 py-1 text-[10px] font-bold uppercase ${
                      severityStyles[log.severity]
                    }`}
                  >
                    {log.severity}
                  </span>
                </div>

                <p className="mt-3 text-xs text-cyber-green">
                  {log.timestamp}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-cyber-muted">Account</p>
                    <p className="mt-1 text-cyber-text">{log.account}</p>
                  </div>
                  <div>
                    <p className="text-cyber-muted">Source IP</p>
                    <p className="mt-1 text-cyber-text">{log.sourceIp}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-cyber-muted">Details</p>
                    <p className="mt-1 leading-5 text-cyber-text">
                      {log.details}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}

      {step === 3 && (
        <>
          <Section title="Reconstruct the incident timeline" icon={Clock}>
            <p className="mb-5 text-xs leading-6 text-cyber-muted">
              Arrange events from earliest to latest. Use the up and down
              controls to change their order.
            </p>

            <div className="space-y-3">
              {timelineOrder.map((id, index) => {
                const event = incidentCase.timeline.find(
                  (item) => item.id === id
                )

                return (
                  <div
                    key={id}
                    className="flex items-center gap-3 rounded-xl border border-cyber-border bg-cyber-card p-3"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyber-green/10 text-xs font-bold text-cyber-green">
                      {index + 1}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-cyber-text">
                        {event.label}
                      </p>
                      <p className="mt-1 text-[10px] text-cyber-muted">
                        {event.timestamp}
                      </p>
                    </div>

                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        aria-label={`Move ${event.label} up`}
                        disabled={index === 0}
                        onClick={() => moveTimeline(index, -1)}
                        className="rounded border border-cyber-border px-2 py-1 text-xs text-cyber-text disabled:opacity-20"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${event.label} down`}
                        disabled={index === timelineOrder.length - 1}
                        onClick={() => moveTimeline(index, 1)}
                        className="rounded border border-cyber-border px-2 py-1 text-xs text-cyber-text disabled:opacity-20"
                      >
                        ↓
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </Section>

          <Section title="Evidence assessment" icon={FileSearch}>
            {incidentCase.questions.map((question, index) => (
              <div key={question.id} className="mb-7 last:mb-0">
                <p className="text-xs font-semibold text-cyber-green">
                  INVESTIGATION QUESTION {index + 1}
                </p>

                <h3 className="mt-2 text-sm font-semibold text-cyber-text">
                  {question.question}
                </h3>

                <div className="mt-4 space-y-2">
                  {question.options.map((option, optionIndex) => (
                    <label
                      key={optionIndex}
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-xs leading-5 ${
                        answers[question.id] === optionIndex
                          ? 'border-cyber-green bg-cyber-green/10 text-cyber-text'
                          : 'border-cyber-border text-cyber-muted'
                      }`}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        checked={answers[question.id] === optionIndex}
                        onChange={() =>
                          updateAnswer(question.id, optionIndex)
                        }
                        className="mt-1 accent-green-500"
                      />
                      {option}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </Section>

          <Section title="Containment decision" icon={ShieldCheck}>
            <p className="text-sm font-semibold text-cyber-text">
              {incidentCase.containment.question}
            </p>

            <div className="mt-4 space-y-3">
              {incidentCase.containment.options.map((option) => (
                <label
                  key={option.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-xs leading-6 ${
                    answers.containment === option.id
                      ? 'border-cyber-green bg-cyber-green/10 text-cyber-text'
                      : 'border-cyber-border text-cyber-muted'
                  }`}
                >
                  <input
                    type="radio"
                    name="containment"
                    checked={answers.containment === option.id}
                    onChange={() =>
                      updateAnswer('containment', option.id)
                    }
                    className="mt-1 accent-green-500"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </Section>
        </>
      )}

      {step === 4 && submitted && (
        <>
          <div className="rounded-2xl border border-cyber-green/20 bg-cyber-green/5 p-6 text-center">
            <CheckCircle2
              size={38}
              className="mx-auto text-cyber-green"
            />

            <p className="mt-4 text-xs font-bold uppercase tracking-widest text-cyber-green">
              Investigation completed
            </p>

            <h2 className="mt-2 text-4xl font-bold text-cyber-text">
              {totalScore}/{totalPoints}
            </h2>

            <p className="mt-2 text-sm text-cyber-muted">
              Evidence assessment score
            </p>
          </div>

          <Section title="Investigation findings" icon={FileSearch}>
            {incidentCase.questions.map((question) => {
              const correct =
                answers[question.id] === question.correctAnswer

              return (
                <div
                  key={question.id}
                  className="mb-5 border-b border-cyber-border pb-5 last:border-0"
                >
                  <div className="flex items-center gap-2">
                    {correct ? (
                      <CheckCircle2 size={17} className="text-cyber-green" />
                    ) : (
                      <XCircle size={17} className="text-red-400" />
                    )}

                    <p className="text-sm font-semibold text-cyber-text">
                      {question.question}
                    </p>
                  </div>

                  <p className="mt-2 text-xs leading-6 text-cyber-muted">
                    {question.explanation}
                  </p>
                </div>
              )
            })}

            <div className="rounded-xl border border-cyber-border bg-cyber-card p-4">
              <div className="flex items-center gap-2">
                {timelineIsCorrect ? (
                  <CheckCircle2 size={17} className="text-cyber-green" />
                ) : (
                  <XCircle size={17} className="text-red-400" />
                )}
                <p className="text-sm font-semibold text-cyber-text">
                  Timeline reconstruction
                </p>
              </div>
              <p className="mt-2 text-xs text-cyber-muted">
                {timelineIsCorrect
                  ? 'Correct chronological sequence.'
                  : 'The event order was incorrect. Compare timestamps to reconstruct the sequence.'}
              </p>
            </div>

            <div className="mt-3 rounded-xl border border-cyber-border bg-cyber-card p-4">
              <div className="flex items-center gap-2">
                {containmentCorrect ? (
                  <CheckCircle2 size={17} className="text-cyber-green" />
                ) : (
                  <XCircle size={17} className="text-red-400" />
                )}
                <p className="text-sm font-semibold text-cyber-text">
                  Containment decision
                </p>
              </div>
              <p className="mt-2 text-xs leading-6 text-cyber-muted">
                {incidentCase.containment.explanation}
              </p>
            </div>
          </Section>

          <Section title="Analyst conclusion" icon={ShieldCheck}>
            <p className="text-sm leading-7 text-cyber-muted">
              The available evidence is consistent with a credential
              phishing incident followed by suspicious authentication,
              an MFA configuration change and possible sensitive data
              exposure. The affected account should be contained while
              investigators preserve logs, review access history and
              determine the scope of potential data exposure.
            </p>
            <p className="mt-4 text-xs text-cyber-muted">
              This is a simulated training case. The IP addresses and
              domains are illustrative, not evidence of a real attack.
            </p>
          </Section>

          <button
            type="button"
            onClick={resetInvestigation}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyber-border bg-cyber-surface p-4 text-sm font-semibold text-cyber-text hover:border-cyber-green"
          >
            <RotateCcw size={17} />
            Restart Investigation
          </button>
        </>
      )}

      {step < 4 && (
        <div className="flex flex-wrap justify-between gap-3">
          <button
            type="button"
            onClick={() => setStep((previous) => Math.max(0, previous - 1))}
            disabled={step === 0}
            className="rounded-xl border border-cyber-border px-5 py-3 text-sm text-cyber-muted disabled:opacity-30"
          >
            Previous
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((previous) => previous + 1)}
              className="rounded-xl bg-cyber-green px-5 py-3 text-sm font-bold text-cyber-bg"
            >
              Continue Investigation
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={
                !incidentCase.questions.every(
                  (question) => answers[question.id] !== undefined
                ) || !answers.containment
              }
              className="rounded-xl bg-cyber-green px-5 py-3 text-sm font-bold text-cyber-bg disabled:cursor-not-allowed disabled:opacity-40"
            >
              Submit Investigation
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default IncidentReconstruction
