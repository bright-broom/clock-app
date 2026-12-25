'use client'

type Props<Value extends string> = {
  disabled?: boolean
  label: string
  onChange: (value: Value) => void
  options: { label: string; value: Value }[]
  value: Value
}

export function SegmentedControl<Value extends string>({
  disabled = false,
  label,
  onChange,
  options,
  value,
}: Props<Value>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-full gap-1 rounded-full bg-background-overlay p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          disabled={disabled}
          onClick={() => onChange(option.value)}
          className="min-h-[44px] min-w-0 flex-1 touch-manipulation rounded-full px-2 text-sm text-foreground-muted transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 aria-pressed:bg-background aria-pressed:font-semibold aria-pressed:text-foreground"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
