import { useState } from 'react'
import { Button, Col, Form, Row } from 'react-bootstrap'
import FormField from './FormField'

/** The search boxes of a list. `fields` are { name, label, ...input props, options? }. */
export default function SearchFilters({ label, fields, values, onSearch, onReset }) {
  const [draft, setDraft] = useState(values)

  const submit = (event) => {
    event.preventDefault()
    onSearch(draft)
  }

  return (
    <Form onSubmit={submit} role="search" aria-label={label}>
      <Row className="g-2 align-items-end">
        {fields.map(({ name, options, ...inputProps }) => (
          <Col key={name} sm={6} lg={3}>
            <FormField
              autoComplete="off"
              value={draft[name] ?? ''}
              onChange={(event) => setDraft({ ...draft, [name]: event.target.value })}
              {...inputProps}
              {...(options && { as: 'select' })}
            >
              {options?.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </FormField>
          </Col>
        ))}
        <Col xs={12} lg="auto" className="d-flex gap-2">
          <Button type="submit">Search</Button>
          <Button variant="outline-secondary" onClick={onReset}>
            Reset
          </Button>
        </Col>
      </Row>
    </Form>
  )
}
