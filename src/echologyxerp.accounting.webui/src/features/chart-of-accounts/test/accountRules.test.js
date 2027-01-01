import { describe, expect, it } from 'vitest'
import { actionsFor, filterTree, findPath, toCommand } from '../model/accountRules'
import { account } from './fakeChartApi'

const offered = (node) => {
  const { add, update, remove } = actionsFor(node)
  return [...add.map((action) => action.label), update && 'Update', remove && 'Delete GL'].filter(Boolean)
}

const map = (extra) => account('N', 1, 'Map', { mapCode: '0007', ...extra })

describe('actionsFor', () => {
  it.each([
    ['a category', account('T', 1, 'x'), []],
    ['a class', account('A', 1, 'x'), ['Add main group']],
    ['a main group', account('M', 1, 'x'), ['Add map class', 'Update']],
    ['an empty map', map(), ['Add child map', 'Add GL', 'Update']],
    ['a map with account heads', map({ hasGlHeads: true }), ['Add GL', 'Update']],
    ['a map with child maps', map({ hasChildMaps: true }), ['Add child map', 'Update']],
    ['a cash map', map({ mapCode: '0004' }), ['Add GL', 'Update']],
    ['a bank map', map({ mapCode: '0135' }), ['Add GL', 'Update']],
    ['a GL account', account('G', 1, 'x'), ['Update', 'Delete GL']],
  ])('offers the right buttons for %s', (_, node, labels) => {
    expect(offered(node)).toEqual(labels)
  })

  it('asks for a child map or an account head by its child control code', () => {
    expect(actionsFor(map()).add.map((action) => action.childControlCode)).toEqual(['N', 'G'])
  })
})

describe('toCommand', () => {
  it('sends empty strings for codes a node does not have', () => {
    const node = account('A', 2, 'Current Assets', { code: '02', parentCode: '1' })

    expect(toCommand(node, '', 'Receivables')).toEqual({
      recordId: 2,
      controlCode: 'A',
      childControlCode: '',
      parentCode: '1',
      code: '02',
      mapCode: '',
      name: 'Receivables',
    })
  })
})

describe('tree search', () => {
  const tree = [
    account('T', 1, 'Assets', {}, [
      account('A', 2, 'Current Assets', {}, [account('M', 2, 'Cash')]),
      account('A', 3, 'Fixed Assets', {}, [account('M', 3, 'Land')]),
    ]),
  ]
  const names = (nodes) => nodes.flatMap((node) => [node.name, ...names(node.items)])

  it('keeps the ancestors of a match and drops the rest', () => {
    expect(names(filterTree(tree, ' cash '))).toEqual(['Assets', 'Current Assets', 'Cash'])
    expect(names(filterTree(tree, 'fixed'))).toEqual(['Assets', 'Fixed Assets'])
    expect(filterTree(tree, 'zzz')).toEqual([])
  })

  it('finds a node by level and id', () => {
    expect(findPath(tree, 'M-2').map((node) => node.name)).toEqual(['Assets', 'Current Assets', 'Cash'])
    expect(findPath(tree, 'G-2')).toEqual([])
  })
})
