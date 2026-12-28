/** One text of a document that is brought forward, with what the conversions of it need to know. */

import * as Y from 'yjs';
import type { BasedKind } from '../families';
import { Batch } from './batch';
import type { Looks } from './looks';

export interface Text {
  /** The element it is of. */
  element: string;
  /** Its name or its text. */
  text: Y.XmlFragment;
  looks: Looks;
  /** The kinds of paragraph of the writer's own. */
  own: readonly BasedKind[];
  /** Whether nothing of the document was written by a version that has captions as paragraphs. */
  isUntouched: boolean;
  /** A change of it, to be gathered and written. */
  batch(): Batch;
}
