import { useId, useState } from 'react'
import { Form } from 'react-bootstrap'
import { itemLabel, searchItems } from '../model/itemSearch'

/**
 * Type part of a code or name, then choose from the list with the mouse or with the arrow keys and
 * Enter. `value` is the chosen item or null; typing again clears the choice.
 */
export default function ItemPicker({ items, isLoading, value, onChange, error, inputRef }) {
  const id = useId()
  const listId = `${id}-list`
  const [text, setText] = useState('')
  const [isOpen, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const suggestions = isOpen && !value ? searchItems(items, text) : []
  const expanded = suggestions.length > 0
  const noMatch = isOpen && !value && !isLoading && text.trim() !== '' && !expanded

  const choose = (item) => {
    setOpen(false)
    setText('')
    onChange(item)
  }

  const type = (next) => {
    setText(next)
    setOpen(true)
    setActive(0)
    if (value) onChange(null)
  }

  const handleKeyDown = (event) => {
    if (!expanded) return

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((index) => Math.min(Math.max(index + step, 0), suggestions.length - 1))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      choose(suggestions[active])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
    }
  }

  return (
    <div className="mrr-picker">
      <Form.Label htmlFor={id}>Item</Form.Label>
      <Form.Control
        id={id}
        ref={inputRef}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-activedescendant={expanded ? `${listId}-${active}` : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        autoComplete="off"
        placeholder={isLoading ? 'Loading items…' : 'Search code or name'}
        isInvalid={Boolean(error)}
        value={value ? itemLabel(value) : text}
        onChange={(event) => type(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => setOpen(false)}
      />
      <Form.Control.Feedback type="invalid" id={`${id}-error`}>
        {error?.message}
      </Form.Control.Feedback>

      <ul id={listId} role="listbox" aria-label="Items" className="mrr-suggestions" hidden={!expanded}>
        {suggestions.map((item, index) => (
          <li
            key={item.itemId}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={index === active}
            className="mrr-suggestion"
            // Keeps the focus in the box, so the list is still there when the click arrives.
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActive(index)}
            onClick={() => choose(item)}
          >
            <span className="mrr-suggestion-name">{item.itemName}</span>
            <span className="mrr-suggestion-code">
              {item.itemCode}
              {item.uom ? ` · ${item.uom}` : ''}
            </span>
          </li>
        ))}
      </ul>
      {noMatch && <p className="mrr-suggestions mrr-no-match">No items match.</p>}
    </div>
  )
}
