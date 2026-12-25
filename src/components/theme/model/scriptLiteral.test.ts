import { expect, it } from 'vitest'

import { toScriptLiteral } from './scriptLiteral'

it('cannot close the script tag and still reads back the same', () => {
  const value = '</script><!-- & \u2028 \u2029'
  const literal = toScriptLiteral(value)

  expect(literal).not.toMatch(/[<>&\u2028\u2029]/)
  expect(JSON.parse(literal)).toBe(value)
})
