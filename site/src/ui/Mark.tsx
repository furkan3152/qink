import { letters } from './letters'
const drawn = { __html: letters() }
/** The name. The eye in the Q blinks now and then and opens wide when you come near. */
export const Mark = () => <span className="name" role="img" aria-label="Q!NK" dangerouslySetInnerHTML={drawn} />
