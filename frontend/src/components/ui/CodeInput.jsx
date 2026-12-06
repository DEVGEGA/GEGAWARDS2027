import PrintedField from './PrintedField.jsx'

// Six-digit one-time code. Keeps digits only and cuts to six, so a pasted
// "123 456" becomes 123456. The code is never stored anywhere (brief, S2).
export default function CodeInput({ id, label, helper, error, value, onChange, ...rest }) {
  return (
    <PrintedField
      id={id}
      label={label}
      helper={helper}
      error={error}
      labelClassName="text-base"
      inputClassName="pl-[0.5em] text-center font-numeral text-3xl tracking-[0.5em]"
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="[0-9]*"
      value={value}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 6))}
      {...rest}
    />
  )
}