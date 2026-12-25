type Props = {
  progress: number
}

const HOURS = [0, 6, 12, 18, 24]

// How much of the day has passed. The clock already says it in words.
export function DayLine({ progress }: Props) {
  const position = `${progress * 100}%`

  return (
    <div aria-hidden="true" data-chrome>
      <div className="relative h-8">
        <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-border" />
        <div
          className="absolute left-0 top-1/2 h-0.5 -translate-y-1/2 bg-foreground"
          style={{ width: position }}
        />
        <div
          className="absolute top-1/2 h-6 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-now"
          style={{ left: position }}
        />
      </div>
      <div className="flex justify-between text-xs text-foreground-muted">
        {HOURS.map((hour) => (
          <span key={hour}>{hour}</span>
        ))}
      </div>
    </div>
  )
}
