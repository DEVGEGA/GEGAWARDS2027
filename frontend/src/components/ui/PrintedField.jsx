// An underline-style field for printed-looking forms. as: 'input' (default),
// 'textarea' or 'select' (pass <option>s as children).
export default function PrintedField({
  id,
  label,
  helper,
  error,
  counter,
  as: Control = 'input',
  labelClassName = 'text-sm tracking-[0.16em] uppercase',
  inputClassName = 'px-0 text-base',
  className = '',
  children,
  ...rest
}) {
  const describedBy =
    [helper && `${id}-help`, counter && `${id}-counter`, error && `${id}-error`]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <div className={className}>
      <label htmlFor={id} className={`block ${labelClassName}`}>
        {label}
      </label>
      {helper && (
        <p id={`${id}-help`} className="text-muted mt-1">
          {helper}
        </p>
      )}
      <Control
        id={id}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`mt-2 block w-full rounded-none bg-transparent py-2 ${
          Control === 'textarea' ? 'min-h-32' : 'min-h-12'
        } ${error ? 'border-error border-b-2' : 'border-b border-current'} ${inputClassName}`}
        {...rest}
      >
        {children}
      </Control>
      {counter && (
        <p id={`${id}-counter`} className="text-muted mt-2 text-right">
          {counter}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-error mt-2">
          {error}
        </p>
      )}
    </div>
  )
}