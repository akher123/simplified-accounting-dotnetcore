// The rules of the Web Forms chart of accounts page (ChartOfAccounts.aspx and its tree script).

/** `controlCode` of a tree node, from the top of the tree down. */
export const LEVEL = { category: 'T', class: 'A', main: 'M', map: 'N', gl: 'G' }

export const LEVEL_NAMES = {
  T: 'Category',
  A: 'Class',
  M: 'Main group',
  N: 'Map class',
  G: 'GL account',
}

// The cash and bank maps. They hold account heads only, never child maps.
const RESERVED_MAP_CODES = ['0004', '0128', '0129', '0135']

// `childControlCode` tells the server which of the two things to create under a map.
const ADD_MAIN_GROUP = { id: 'add-main', label: 'Add main group', childControlCode: '' }
const ADD_MAP_CLASS = { id: 'add-map', label: 'Add map class', childControlCode: '' }
const ADD_CHILD_MAP = { id: 'add-child-map', label: 'Add child map', childControlCode: 'N' }
const ADD_GL = { id: 'add-gl', label: 'Add GL', childControlCode: 'G' }

/** What may be done with the selected node. Categories allow nothing. */
export function actionsFor({ controlCode, mapCode, hasChildMaps, hasGlHeads }) {
  const isMap = controlCode === LEVEL.map

  return {
    add: [
      controlCode === LEVEL.class && ADD_MAIN_GROUP,
      controlCode === LEVEL.main && ADD_MAP_CLASS,
      // A map holds either child maps or account heads, not both.
      isMap && !hasGlHeads && !RESERVED_MAP_CODES.includes(mapCode) && ADD_CHILD_MAP,
      isMap && !hasChildMaps && ADD_GL,
    ].filter(Boolean),
    update: [LEVEL.main, LEVEL.map, LEVEL.gl].includes(controlCode),
    remove: controlCode === LEVEL.gl,
  }
}

/** The body of a create or update request. The server does not accept null codes. */
export const toCommand = (node, childControlCode, name) => ({
  recordId: node.recordId,
  controlCode: node.controlCode,
  childControlCode,
  parentCode: node.parentCode ?? '',
  code: node.code ?? '',
  mapCode: node.mapCode ?? '',
  name,
})

// A record id is only unique within its level.
export const nodeKey = (node) => `${node.controlCode}-${node.recordId}`

export const nodeLabel = (node) => node.text || node.name || node.code || ''

/** The nodes from a root down to the one with `key`, or an empty array. */
export function findPath(nodes, key) {
  for (const node of nodes) {
    if (nodeKey(node) === key) return [node]

    const below = findPath(node.items ?? [], key)
    if (below.length > 0) return [node, ...below]
  }

  return []
}

/** Keeps the nodes that match and their ancestors. */
export function filterTree(nodes, searchText) {
  const term = searchText.trim().toLowerCase()
  if (!term) return nodes

  const matches = (value) => (value ?? '').toLowerCase().includes(term)

  return nodes.flatMap((node) => {
    const items = filterTree(node.items ?? [], term)

    return items.length > 0 || matches(node.text) || matches(node.name) ? [{ ...node, items }] : []
  })
}
