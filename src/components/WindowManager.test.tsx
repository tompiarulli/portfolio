import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { site } from '#/lib/site'
import { dockLink, renderDesktop, windowEl, windowOrder } from '#/test/desktop'

vi.mock('#/components/Backdrop', () => ({ Backdrop: () => null }))

const closeBox = (title: string) =>
  screen.getByRole('button', { name: `Close ${title}` })

type User = Awaited<ReturnType<typeof renderDesktop>>['user']

/** Opens System Info or Terminal from the system menu. */
async function fromMenu(user: User, name: 'System Info' | 'Terminal') {
  await user.click(screen.getByRole('button', { name: 'System menu' }))
  await user.click(screen.getByRole('menuitem', { name }))
  return screen.findByRole('region', { name })
}

describe('window manager', () => {
  describe('on load', () => {
    it('opens About in front of Contact and Travel at /', async () => {
      await renderDesktop('/')
      // Travel is a chunk of its own, so it shows once that has loaded.
      await waitFor(() =>
        expect(windowOrder()).toEqual(['about', 'contact', 'player']),
      )
      expect(dockLink('about').getAttribute('aria-current')).toBe('true')
      expect(dockLink('contact').getAttribute('aria-current')).toBeNull()
    })

    it('opens File Not Found for an unknown URL', async () => {
      // It reads the path from the page's own address.
      history.replaceState(null, '', '/nope')
      await renderDesktop('/nope')
      expect(windowOrder()).toEqual(['notfound', 'about', 'contact', 'player'])
      expect(windowEl('notfound').textContent).toContain('/nope')
      history.replaceState(null, '', '/')
    })

    it('leaves focus where the page put it', async () => {
      await renderDesktop('/')
      expect(document.activeElement).toBe(document.body)
    })

    it('stacks windows by z-index, front highest', async () => {
      await renderDesktop('/')
      expect(windowEl('about').style.zIndex).toBe('3')
      expect(windowEl('contact').style.zIndex).toBe('2')
      expect(windowEl('player').style.zIndex).toBe('1')
    })
  })

  describe('opening and raising', () => {
    it('opens each window one slot below the last one opened', async () => {
      const { user } = await renderDesktop('/')
      const slot = (id: Parameters<typeof windowEl>[0]) =>
        windowEl(id).style.getPropertyValue('--slot')
      const openSystemInfo = () => fromMenu(user, 'System Info')
      expect([slot('player'), slot('contact'), slot('about')]).toEqual([
        '0',
        '1',
        '2',
      ])
      // Out of the menu's order: System Info before Terminal.
      await openSystemInfo()
      await fromMenu(user, 'Terminal')
      expect([slot('system'), slot('terminal')]).toEqual(['3', '4'])
      // Raising keeps a window's slot; reopening takes the next one.
      await openSystemInfo()
      expect(slot('system')).toBe('3')
      await user.click(
        screen.getByRole('button', { name: 'Close System Info' }),
      )
      await openSystemInfo()
      expect(slot('system')).toBe('5')
    })

    it('opens Work from the dock, with its link to LinkedIn', async () => {
      const { user } = await renderDesktop('/')
      await user.click(dockLink('work'))
      const work = within(await screen.findByRole('region', { name: 'Work' }))
      const link = work.getByRole('link', { name: 'LinkedIn' })
      expect(link.parentElement?.textContent).toMatch(/^Connect on LinkedIn/)
      expect(windowOrder()).toEqual(['work', 'about', 'contact', 'player'])
      expect(link.getAttribute('href')).toBe(
        'https://www.linkedin.com/in/tompiarulli/',
      )
    })

    it('browses the Work pages in the window, without leaving the desktop', async () => {
      const { user, pathname } = await renderDesktop('/')
      await user.click(dockLink('work'))
      const work = within(await screen.findByRole('region', { name: 'Work' }))
      const nerdStreet = site.work.find((c) => c.showcase.length > 0)!
      const [piece] = nerdStreet.showcase
      const other = site.work.find((c) => c.section === 'Community')!
      const key = (name: string) => work.getByRole('button', { name })
      const address = () =>
        (work.getByRole('textbox', { name: 'Address' }) as HTMLInputElement)
          .value
      const heading = () => work.getByRole('heading', { level: 3 })
      const link = (name: string) =>
        work.getByRole('link', { name: (n) => n.startsWith(name) })
      expect(address()).toBe(`${site.url}/work`)
      expect(key('Back').hasAttribute('disabled')).toBe(true)

      // A company links to its page, but reads in the window: its roles,
      // their highlights, and its showcase.
      expect(link(nerdStreet.name).getAttribute('href')).toBe(
        `/work/${nerdStreet.slug}`,
      )
      await user.click(link(nerdStreet.name))
      expect(pathname()).toBe('/')
      expect(address()).toBe(`${site.url}/work/${nerdStreet.slug}`)
      expect(heading().textContent).toBe(nerdStreet.name)
      expect(document.activeElement).toBe(heading())
      for (const r of nerdStreet.roles)
        expect(windowEl('work').textContent).toContain(r.role)

      // A piece of its showcase, nested under it.
      await user.click(
        work.getByRole('link', { name: `Learn more about ${piece!.name}` }),
      )
      expect(address()).toBe(
        `${site.url}/work/${nerdStreet.slug}/${piece!.slug}`,
      )
      expect(heading().textContent).toBe(piece!.name)
      expect(
        work
          .getByRole('link', { name: 'Open in a new tab' })
          .getAttribute('href'),
      ).toBe(`/work/${nerdStreet.slug}/${piece!.slug}`)

      // A company from its section's folder on the bookmarks bar.
      const bookmarks = within(
        work.getByRole('navigation', { name: 'Bookmarks' }),
      )
      await user.click(bookmarks.getByRole('button', { name: other.section }))
      const folder = within(work.getByRole('menu', { name: other.section }))
      await user.click(folder.getByRole('menuitem', { name: other.name }))
      expect(work.queryByRole('menu')).toBeNull()
      expect(heading().textContent).toBe(other.name)
      expect(windowEl('work').textContent).toContain(other.roles[0]!.summary)
      expect(pathname()).toBe('/')

      // Back, forward, and home.
      await user.click(key('Back'))
      expect(heading().textContent).toBe(piece!.name)
      await user.click(key('Forward'))
      expect(heading().textContent).toBe(other.name)
      expect(key('Forward').hasAttribute('disabled')).toBe(true)
      await user.click(key('Home'))
      expect(address()).toBe(`${site.url}/work`)
      expect(document.activeElement).toBe(key('Home'))
      // Back at the start, focus moves on from the key gone out of use.
      for (let i = 0; i < 4; i++) await user.click(key('Back'))
      expect(address()).toBe(`${site.url}/work`)
      expect(document.activeElement).toBe(link(nerdStreet.name))
    })

    it('closes a bookmarks folder with Escape, leaving the window open', async () => {
      const { user } = await renderDesktop('/')
      await user.click(dockLink('work'))
      const work = within(await screen.findByRole('region', { name: 'Work' }))
      const bookmarks = within(
        work.getByRole('navigation', { name: 'Bookmarks' }),
      )
      await user.click(bookmarks.getByRole('button', { name: 'Career' }))
      const menu = within(work.getByRole('menu', { name: 'Career' }))
      expect(document.activeElement).toBe(menu.getAllByRole('menuitem')[0])
      await user.keyboard('{ArrowDown}')
      expect(document.activeElement).toBe(menu.getAllByRole('menuitem')[1])
      await user.keyboard('{Escape}')
      expect(work.queryByRole('menu')).toBeNull()
      expect(document.activeElement).toBe(
        bookmarks.getByRole('button', { name: 'Career' }),
      )
      expect(windowOrder()[0]).toBe('work')
    })

    it('opens another bookmarks folder by pointing at it, with one open', async () => {
      const { user } = await renderDesktop('/')
      await user.click(dockLink('work'))
      const work = within(await screen.findByRole('region', { name: 'Work' }))
      const bookmarks = within(
        work.getByRole('navigation', { name: 'Bookmarks' }),
      )
      const folder = (name: string) => bookmarks.getByRole('button', { name })

      // With none open, pointing opens nothing.
      await user.hover(folder('Community'))
      expect(work.queryByRole('menu')).toBeNull()

      await user.click(folder('Career'))
      expect(work.getByRole('menu', { name: 'Career' })).toBeTruthy()
      await user.hover(folder('Community'))
      expect(work.getAllByRole('menu')).toHaveLength(1)
      expect(work.getByRole('menu', { name: 'Community' })).toBeTruthy()
      expect(folder('Career').getAttribute('aria-expanded')).toBe('false')
    })

    it('bookmarks LinkedIn and GitHub, each to open in a new tab', async () => {
      const { user } = await renderDesktop('/')
      await user.click(dockLink('work'))
      const work = within(await screen.findByRole('region', { name: 'Work' }))
      const bookmarks = within(
        work.getByRole('navigation', { name: 'Bookmarks' }),
      )
      for (const label of ['LinkedIn', 'GitHub']) {
        const link = bookmarks.getByRole('link', {
          name: new RegExp(`^${label}\\s*\\(opens in a new tab\\)$`),
        })
        expect(link.getAttribute('target')).toBe('_blank')
        expect(link.getAttribute('href')).toMatch(/^https:\/\//)
      }
    })

    it('opens a closed window from the system menu, focused', async () => {
      const { user, pathname } = await renderDesktop('/')
      await fromMenu(user, 'Terminal')
      const input = screen.getByRole('textbox', { name: 'Terminal input' })
      expect(windowOrder()).toEqual(['terminal', 'about', 'contact', 'player'])
      expect(pathname()).toBe('/')
      // The prompt is marked to take focus over the window itself.
      await waitFor(() => expect(document.activeElement).toBe(input))
    })

    it('raises a window behind when it is pressed', async () => {
      await renderDesktop('/')
      fireEvent.pointerDown(windowEl('contact'))
      await waitFor(() =>
        expect(windowOrder()).toEqual(['contact', 'about', 'player']),
      )
      expect(document.activeElement).toBe(windowEl('contact'))
      expect(dockLink('contact').getAttribute('aria-current')).toBe('true')
    })

    it('raises a window behind from the dock', async () => {
      const { user } = await renderDesktop('/')
      await user.click(dockLink('contact'))
      await waitFor(() =>
        expect(windowOrder()).toEqual(['contact', 'about', 'player']),
      )
      expect(document.activeElement).toBe(windowEl('contact'))
    })

    it('keeps one window per app', async () => {
      const { user } = await renderDesktop('/')
      await user.click(dockLink('contact'))
      await user.click(dockLink('about'))
      await user.click(dockLink('contact'))
      expect(windowOrder()).toEqual(['contact', 'about', 'player'])
    })
  })

  describe('closing', () => {
    it('closes the front window and hands focus to the next', async () => {
      const { user } = await renderDesktop('/')
      await user.click(closeBox('About'))
      expect(windowOrder()).toEqual(['contact', 'player'])
      await waitFor(() =>
        expect(document.activeElement).toBe(windowEl('contact')),
      )
    })

    it('closes a window behind without raising it', async () => {
      const { user } = await renderDesktop('/')
      await user.click(closeBox('Contact'))
      expect(windowOrder()).toEqual(['about', 'player'])
    })

    it('leaves the desktop empty after the last window closes', async () => {
      const { user } = await renderDesktop('/')
      await user.click(closeBox('Travel'))
      await user.click(closeBox('Contact'))
      await user.click(closeBox('About'))
      expect(windowOrder()).toEqual([])
    })

    it('moves focus to the dock once no window is left', async () => {
      const { user } = await renderDesktop('/')
      await user.click(closeBox('Travel'))
      await user.click(closeBox('Contact'))
      await user.click(closeBox('About'))
      await waitFor(() =>
        expect(document.activeElement).toBe(dockLink('about')),
      )
    })

    it('closes the window holding focus on Escape', async () => {
      const { user } = await renderDesktop('/')
      // Contact's title, the handle that moves it.
      act(() => screen.getByRole('button', { name: 'Contact' }).focus())
      await user.keyboard('{Escape}')
      expect(windowOrder()).toEqual(['about', 'player'])
      expect(document.activeElement).toBe(windowEl('about'))
    })

    it('closes only the innermost window on Escape', async () => {
      const { user } = await renderDesktop('/')
      await fromMenu(user, 'Terminal')
      const input = screen.getByRole('textbox', { name: 'Terminal input' })
      act(() => input.focus())
      await user.keyboard('{Escape}')
      expect(windowOrder()).toEqual(['about', 'contact', 'player'])
    })

    it('ignores an Escape something inside already handled', async () => {
      await renderDesktop('/')
      const link = windowEl('about').querySelector('p') ?? windowEl('about')
      const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
      event.preventDefault()
      act(() => void link.dispatchEvent(event))
      expect(windowOrder()).toEqual(['about', 'contact', 'player'])
    })

    it('closes File Not Found with OK and moves the URL home', async () => {
      const { user, router, pathname } = await renderDesktop('/nope')
      const length = router.history.length
      await user.click(screen.getByRole('link', { name: 'OK' }))
      expect(windowOrder()).toEqual(['about', 'contact', 'player'])
      await waitFor(() => expect(pathname()).toBe('/'))
      // Replaced, so Back doesn't return to the bad URL.
      expect(router.history.length).toBe(length)
    })
  })

  describe('minimizing', () => {
    it("hides the front window into its dock key when the key's pressed", async () => {
      const { user } = await renderDesktop('/')
      await user.click(dockLink('about'))
      // Still mounted and in its place, so nothing moves in the DOM, but
      // out of sight, with the next window focused.
      await waitFor(() =>
        expect(windowEl('about').style.visibility).toBe('hidden'),
      )
      expect(windowOrder()).toEqual(['about', 'contact', 'player'])
      expect(dockLink('about').textContent).toContain('minimized')
      expect(dockLink('about').getAttribute('aria-current')).toBeNull()
      expect(dockLink('contact').getAttribute('aria-current')).toBe('true')
      // Focus stays on the key that was pressed, so the dock can be worked
      // from the keyboard without being thrown into a window.
      expect(document.activeElement).toBe(dockLink('about'))
    })

    it('brings a minimized window back from the dock', async () => {
      const { user } = await renderDesktop('/')
      await user.click(dockLink('about'))
      await user.click(dockLink('contact'))
      await user.click(dockLink('about'))
      await waitFor(() =>
        expect(windowOrder()).toEqual(['about', 'contact', 'player']),
      )
      expect(windowEl('about').style.visibility).toBe('')
      expect(dockLink('about').textContent).not.toContain('minimized')
      expect(dockLink('about').getAttribute('aria-current')).toBe('true')
    })

    it('keeps the last visible window mounted when it is minimized', async () => {
      const { user } = await renderDesktop('/')
      await user.click(closeBox('Travel'))
      await user.click(closeBox('Contact'))
      await user.click(dockLink('about'))
      await waitFor(() =>
        expect(windowEl('about').style.visibility).toBe('hidden'),
      )
      expect(windowOrder()).toEqual(['about'])
      expect(dockLink('about').getAttribute('aria-current')).toBeNull()
    })

    it('closes a window behind and focuses the one in front, skipping minimized ones', async () => {
      const { user } = await renderDesktop('/')
      await user.click(dockLink('work'))
      await screen.findByRole('region', { name: 'Work' })
      await user.click(dockLink('work'))
      await user.click(closeBox('About'))
      await waitFor(() =>
        expect(document.activeElement).toBe(windowEl('contact')),
      )
    })
  })

  describe('URL', () => {
    it('stays on / and adds no history as windows open, close and minimize', async () => {
      const { user, router, pathname } = await renderDesktop('/')
      const length = router.history.length
      await fromMenu(user, 'Terminal')
      fireEvent.pointerDown(windowEl('contact'))
      await user.click(dockLink('contact'))
      await user.click(closeBox('About'))
      await user.click(dockLink('contact'))
      expect(pathname()).toBe('/')
      expect(router.history.length).toBe(length)
    })

    it('opens System Info from the menu without a URL of its own', async () => {
      const { user, pathname } = await renderDesktop('/')
      await user.click(screen.getByRole('button', { name: 'System menu' }))
      await user.click(screen.getByRole('menuitem', { name: 'System Info' }))
      const system = await screen.findByRole('region', { name: 'System Info' })
      expect(windowOrder()[0]).toBe('system')
      await waitFor(() => expect(document.activeElement).toBe(system))
      expect(pathname()).toBe('/')
    })
  })

  describe('keyboard focus', () => {
    it('draws a window behind on top while it holds focus, without restacking', async () => {
      await renderDesktop('/')
      // Contact's title, the handle that moves it.
      act(() => screen.getByRole('button', { name: 'Contact' }).focus())
      expect(windowEl('contact').style.zIndex).toBe('4')
      expect(windowOrder()).toEqual(['about', 'contact', 'player'])
      act(() => windowEl('about').focus())
      expect(windowEl('contact').style.zIndex).toBe('2')
    })

    it('moves a window with the arrow keys on its title', async () => {
      const { user } = await renderDesktop('/')
      const title = screen.getByRole('button', { name: 'About' })
      act(() => title.focus())
      await user.keyboard('{ArrowRight}')
      expect(windowEl('about').style.transform).toBe(
        'translate3d(10px, 0px, 0)',
      )
      // jsdom has no layout, so every move starts from the corner.
      await user.keyboard('{Shift>}{ArrowDown}{/Shift}')
      expect(windowEl('about').style.transform).toBe(
        'translate3d(0px, 50px, 0)',
      )
      // Kept on screen.
      await user.keyboard('{ArrowLeft}')
      expect(windowEl('about').style.transform).toBe('translate3d(0px, 0px, 0)')
    })

    it('rolls a window up with Enter on its title', async () => {
      const { user } = await renderDesktop('/')
      const title = screen.getByRole('button', { name: 'About' })
      act(() => title.focus())
      await user.keyboard('{Enter}')
      expect(title.getAttribute('aria-expanded')).toBe('false')
      await user.keyboard('{Enter}')
      expect(title.getAttribute('aria-expanded')).toBe('true')
    })
  })
})
