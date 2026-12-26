export const name = 'dsh-tavern-plugin-ui-demo'
export const inject = ['tavern']

const EMPTY_STATE = Object.freeze({
  count: 0,
  last: '尚未记录',
})

export function apply(ctx) {
  const tavern = ctx.tavern
  if (tavern.apiVersion < 2 || typeof tavern.handle !== 'function') return

  async function readState(gameId) {
    const stored = await tavern.readGameData({ gameId })
    const count = Number.isInteger(stored?.count) && stored.count >= 0
      ? Math.min(stored.count, 999)
      : EMPTY_STATE.count
    const last = typeof stored?.last === 'string' && stored.last
      ? stored.last
      : EMPTY_STATE.last
    return { count, last }
  }

  tavern.handle('plugin-ui-demo/status', async ({ gameId }) => {
    return await readState(gameId)
  })

  tavern.handle('plugin-ui-demo/mark', async ({ gameId }) => {
    const current = await readState(gameId)
    const next = {
      count: Math.min(current.count + 1, 999),
      last: '已保存一次插件操作',
    }
    await tavern.saveGameData({ gameId, data: next })
    return next
  })
}
