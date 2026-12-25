import { DOORS } from '../doors'
import { to } from './route'

/** The signs on the doors: what a visitor can use today and what still waits. */
export function Doors() {
  const row = (name: string, on: boolean, text: string, href: string | null, shut = 'Shut') => <li><span><b>{on && href ? <a {...to(href)}>{name}</a> : name}</b>{text}</span><i className={on ? 'sign on' : 'sign'}>{on ? 'Open' : shut}</i></li>
  return (
    <ul className="doors">
      {row('The cats', DOORS.cats, 'All 3,333 are on show', '/cats')}
      {row('Practice vault', DOORS.practice, 'A pretend cat and a real signature', '/vault')}
      {row('Mint', DOORS.mint, DOORS.mint ? 'On OpenSea' : 'On OpenSea. Date and price are not set yet', null)}
      {row('Vaults', DOORS.vaults, DOORS.vaults ? 'For every cat that is out' : 'For real cats, after the mint', '/vault')}
      {row('The canary', DOORS.canary, DOORS.canary ? 'It is on the chain and singing' : 'Its cage goes up with the contracts', '/ink')}
    </ul>
  )
}
