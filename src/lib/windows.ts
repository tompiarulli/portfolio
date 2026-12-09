import { deckAt } from '#/lib/decks'

/** Every window the desktop can open. */
export type WindowId =
  | 'about'
  | 'contact'
  | 'work'
  | 'player'
  | 'terminal'
  | 'settings'
  | 'system'
  | 'notfound'

/** Where the page for unknown URLs prerenders, as 404.html. */
export const NOT_FOUND_PATH = '/404'

/** Whether a URL is the desktop's one page, ignoring trailing slashes. Any
 *  other URL is a 404. */
export const isHome = (pathname: string) => pathname.replace(/\/+$/, '') === ''

/** Whether a URL is a deck's page of its own, rendered without the
 *  desktop. */
export const isDeckPage = (pathname: string) => deckAt(pathname) !== undefined

/** Windows open on first paint, back to front: the Player, then About in
 *  front of Contact, with File Not Found on top for any URL but the home
 *  page. On a phone the Player sits at the top and each later window
 *  opens one title bar lower, so the front window has to be the lowest
 *  one (see styles.css). */
export function initialStack(pathname: string): WindowId[] {
  const base: WindowId[] = ['player', 'contact', 'about']
  return isHome(pathname) ? base : [...base, 'notfound']
}
