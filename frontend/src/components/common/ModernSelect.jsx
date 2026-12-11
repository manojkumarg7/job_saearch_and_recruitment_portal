import { Children, isValidElement, useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export function ModernSelect({
  children,
  value,
  defaultValue,
  onChange,
  name,
  className = '',
  icon: Icon,
  disabled = false,
  required = false,
  ...props
}) {
  const options = useMemo(() => Children.toArray(children).filter(isValidElement).map((child, index) => ({
    key: child.key || `${index}`,
    value: String(child.props.value ?? child.props.children ?? ''),
    label: child.props.children,
    disabled: Boolean(child.props.disabled),
  })), [children])
  const [internalValue, setInternalValue] = useState(String(defaultValue ?? options[0]?.value ?? ''))
  const selectedValue = String(value === undefined ? internalValue : value)
  const selectedOption = options.find(option => option.value === selectedValue)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, options.findIndex(option => option.value === selectedValue)))
  const rootRef = useRef(null)
  const optionRefs = useRef([])

  useEffect(() => {
    if (!open) return undefined
    const closeOutside = event => { if (!rootRef.current?.contains(event.target)) setOpen(false) }
    const closeEscape = event => {
      if (event.key === 'Escape') {
        setOpen(false)
        rootRef.current?.querySelector('.modern-select-trigger')?.focus()
      }
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeEscape)
    }
  }, [open])

  useEffect(() => {
    if (!required) return undefined
    const form = rootRef.current?.closest('form')
    if (!form) return undefined
    const validateRequiredValue = event => {
      if (selectedValue !== '') return
      event.preventDefault()
      event.stopPropagation()
      rootRef.current?.querySelector('.modern-select-trigger')?.focus()
      setOpen(true)
    }
    form.addEventListener('submit', validateRequiredValue, true)
    return () => form.removeEventListener('submit', validateRequiredValue, true)
  }, [required, selectedValue])

  useEffect(() => {
    if (open) optionRefs.current[activeIndex]?.focus()
  }, [open, activeIndex])

  const openMenu = () => {
    setActiveIndex(Math.max(0, options.findIndex(option => option.value === selectedValue)))
    setOpen(true)
  }
  const selectOption = option => {
    if (option.disabled) return
    if (value === undefined) setInternalValue(option.value)
    onChange?.({ target: { value: option.value }, currentTarget: { value: option.value } })
    setOpen(false)
    rootRef.current?.querySelector('.modern-select-trigger')?.focus()
  }
  const moveActive = (direction) => {
    const enabled = options.map((option, index) => option.disabled ? -1 : index).filter(index => index >= 0)
    if (!enabled.length) return
    const current = enabled.indexOf(activeIndex)
    const next = current < 0 ? 0 : (current + direction + enabled.length) % enabled.length
    setActiveIndex(enabled[next])
  }

  return <div className={`modern-select ${className}`.trim()} ref={rootRef}>
    {name && <input type="hidden" name={name} value={selectedValue} />}
    <button
      {...props}
      type="button"
      className="modern-select-trigger"
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-required={required || undefined}
      disabled={disabled}
      onClick={() => open ? setOpen(false) : openMenu()}
      onKeyDown={event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault()
          if (!open) openMenu()
          else moveActive(event.key === 'ArrowDown' ? 1 : -1)
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          if (!open) openMenu()
        } else if (event.key === 'Home' && open) {
          event.preventDefault()
          setActiveIndex(options.findIndex(option => !option.disabled))
        } else if (event.key === 'End' && open) {
          event.preventDefault()
          setActiveIndex(options.map((option, index) => option.disabled ? -1 : index).filter(index => index >= 0).at(-1) ?? 0)
        }
      }}
    >
      {Icon && <Icon className="modern-select-icon" size={16} aria-hidden="true" />}
      <span className={`modern-select-value${selectedOption ? '' : ' is-placeholder'}`}>{selectedOption?.label ?? 'Select an option'}</span>
      <ChevronDown className={`modern-select-chevron${open ? ' is-open' : ''}`} size={14} aria-hidden="true" />
    </button>
    {open && <div className="modern-select-menu" role="listbox" aria-label={props['aria-label']}>
      {options.map((option, index) => <button
        type="button"
        role="option"
        aria-selected={option.value === selectedValue}
        aria-disabled={option.disabled || undefined}
        disabled={option.disabled}
        className={`modern-select-option${option.value === selectedValue ? ' selected' : ''}`}
        key={option.key}
        ref={element => { optionRefs.current[index] = element }}
        tabIndex={index === activeIndex ? 0 : -1}
        onMouseEnter={() => setActiveIndex(index)}
        onClick={() => selectOption(option)}
        onKeyDown={event => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            moveActive(event.key === 'ArrowDown' ? 1 : -1)
          } else if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            selectOption(option)
          }
        }}
      >{option.label}{option.value === selectedValue && <Check size={14} aria-hidden="true" />}</button>)}
    </div>}
  </div>
}
