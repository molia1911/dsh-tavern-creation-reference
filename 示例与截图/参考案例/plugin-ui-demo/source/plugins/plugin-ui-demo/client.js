window.__ModuleLoader__.load({
  id: 'dsh-tavern-plugin-ui-demo',
  factory: (require) => {
    const React = require('react')
    const h = React.createElement

    function PluginStatus({ ui, gameId }) {
      const [state, setState] = React.useState({ count: 0, last: '读取中…' })
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')

      React.useEffect(() => {
        let active = true

        async function load() {
          try {
            const reply = await ui.callHost('plugin-ui-demo/status', { gameId })
            if (active) {
              setState(reply)
              setError('')
            }
          } catch (reason) {
            if (active) setError(String(reason?.message || reason || '读取失败'))
          }
        }

        load()
        const stop = typeof ui.watchTurnState === 'function'
          ? ui.watchTurnState(gameId, load)
          : null
        return () => {
          active = false
          if (typeof stop === 'function') stop()
        }
      }, [gameId])

      async function mark() {
        setBusy(true)
        setError('')
        try {
          const reply = await ui.callHost('plugin-ui-demo/mark', { gameId })
          setState(reply)
        } catch (reason) {
          setError(String(reason?.message || reason || '保存失败'))
        } finally {
          setBusy(false)
        }
      }

      return h('div', {
        style: {
          display: 'grid',
          gap: '8px',
          padding: '10px 12px',
          border: '1px solid rgba(127, 127, 127, 0.28)',
          borderRadius: '8px',
        },
      },
      h('div', {
        style: {
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: '12px',
        },
      },
      h('span', { style: { fontSize: '12px', opacity: 0.72 } }, '已记录次数'),
      h('strong', { style: { fontSize: '20px' } }, String(state.count))),
      h('div', { style: { fontSize: '12px', opacity: 0.78 } }, state.last),
      h('button', {
        type: 'button',
        onClick: mark,
        disabled: busy,
        style: {
          justifySelf: 'start',
          padding: '5px 10px',
          border: '1px solid currentColor',
          borderRadius: '6px',
          background: 'transparent',
          color: 'inherit',
          cursor: busy ? 'default' : 'pointer',
          opacity: busy ? 0.55 : 1,
        },
      }, busy ? '保存中…' : '记录一次'),
      error
        ? h('div', { role: 'status', style: { fontSize: '12px', color: '#b44' } }, error)
        : null)
    }

    return {
      name: 'dsh-tavern-plugin-ui-demo',
      inject: ['tavernUi'],
      apply(ctx) {
        const ui = ctx.tavernUi
        if (!(ui.apiVersion >= 3) || typeof ui.registerStatusSection !== 'function') return

        try {
          ui.registerStatusSection({
            id: 'plugin-ui-demo',
            title: '插件界面示例',
            render: ({ gameId }) => h(PluginStatus, { ui, gameId }),
          })
        } catch (error) {
          console.error('plugin-ui-demo 注册状态分节失败', error)
        }

        try {
          ui.registerTextMarker({
            pattern: /\[\[plugin-ui-demo:ready\]\]/,
            render: () => h('span', {
              style: {
                display: 'inline-block',
                padding: '2px 8px',
                border: '1px solid rgba(43, 125, 112, 0.35)',
                borderRadius: '999px',
                background: 'rgba(43, 125, 112, 0.12)',
                fontSize: '12px',
              },
            }, '插件界面已加载'),
          })
        } catch (error) {
          console.error('plugin-ui-demo 注册正文标记失败', error)
        }
      },
    }
  },
})
