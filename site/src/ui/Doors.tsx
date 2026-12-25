import { DOORS } from '../doors'
import { to } from './route'

/** The signs on the doors: what a visitor can use today, what is being built, and what has no day yet. */
export function Doors() {
  const row = (name: string, on: boolean, text: string, href: string | null, shut = 'Being built') => <li><span><b>{href ? <a {...to(href)}>{name}</a> : name}</b>{text}</span><i className={on ? 'sign on' : shut === 'Being built' ? 'sign work' : 'sign'}>{on ? 'Open' : shut}</i></li>
  return (
    <ul className="doors">
      {row('The cats', DOORS.cats, 'All 3,333 are on show', '/cats')}
      {row('The list', DOORS.list, DOORS.list ? 'Put your name on it' : 'It hangs up here when it opens', '/list', 'Not yet')}
      {row('Mint', DOORS.mint, DOORS.mint ? 'On OpenSea' : 'On OpenSea. No date and no price yet', null, 'Not yet')}
      {row('Vaults', DOORS.vaults, DOORS.vaults ? 'For every cat that is out' : 'The cat is working on them', '/vault')}
      {row('The canary', DOORS.canary, DOORS.canary ? 'It is on the chain and singing' : 'Its cage goes up with the contracts', '/ink')}
      {DOORS.practice && !DOORS.vaults && row('Practice vault', true, 'A pretend cat and a real signature', '/vault')}
    </ul>
  )
}
