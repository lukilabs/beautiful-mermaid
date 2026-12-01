import { describe, expect, it } from 'bun:test'
import { parseErDiagram } from '../er/parser'
import { renderMermaidSVG } from '../index'

describe('ER cardinality parsing', () => {
  it('parses left-side zero-many cardinalities (}o and o})', () => {
    const diagram = parseErDiagram([
      'erDiagram',
      'FACT_ORDER }o--|| DIM_ACCOUNT : account_id',
      'FACT_ORDER o}..|| DIM_USER : owner_id',
      'ENTITY_A }o--o{ ENTITY_B : maps_to',
    ])

    expect(diagram.relationships.map((r) => [r.cardinality1, r.cardinality2, r.identifying]))
      .toEqual([
        ['zero-many', 'one', true],
        ['zero-many', 'one', false],
        ['zero-many', 'zero-many', true],
      ])
  })

  it('still parses the other crow-foot cardinalities', () => {
    const diagram = parseErDiagram([
      'erDiagram',
      'A ||--|| B : one_to_one',
      'A ||--o{ C : one_to_zero_many',
      'A |o--o| D : zero_one_to_zero_one',
      'A }|--|{ E : many_to_many',
    ])

    expect(diagram.relationships.map((r) => [r.cardinality1, r.cardinality2]))
      .toEqual([
        ['one', 'one'],
        ['one', 'zero-many'],
        ['zero-one', 'zero-one'],
        ['many', 'many'],
      ])
  })

  it('renders both }o--|| and ||--o{ edges', () => {
    const svg = renderMermaidSVG(`erDiagram
  FACT_ORDER }o--|| DIM_ACCOUNT : account_id
  FACT_ORDER ||--o{ DIM_LINE_ITEM : order_id`)

    expect(svg).toContain('data-cardinality1="zero-many" data-cardinality2="one"')
    expect(svg).toContain('data-cardinality1="one" data-cardinality2="zero-many"')
  })
})
