/** How the project that is open is shared, and its connection to the server. */

import * as Y from 'yjs';
import { projectKeepVersion, type ProjectInfo, type Sharing } from '$lib/api/projects';
import { sharingEnd, sharingForget, sharingPublish, sharingTicket } from '$lib/api/sharing';
import { shapingToOpen } from '$lib/project/model/earlier/shaping';
import { FORM } from '$lib/project/model/form';
import { t } from '$lib/i18n';
import { TIDY } from '$lib/project/model/origins';
import type { Project } from '$lib/project/model/project.svelte';
import { closeHere } from '$lib/projects/elsewhere';
import { projects } from '$lib/projects/projects.svelte';
import { settings } from '$lib/state/settings.svelte';
import { confirm } from '$lib/ui/confirm.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { colourOf, Connection, type Ending } from './connection.svelte';

export class ProjectSharing {
  sharing = $state.raw<Sharing | null>(null);
  connection = $state.raw<Connection | null>(null);
  /** Why the sharing ended while the project was open, until the user has been told. */
  ended = $state<Ending | null>(null);

  readonly #id: string;
  readonly #project: Project;
  /** Whether the sharing is being ended here. */
  #ending = false;
  /** The project's name as the list has it, for a project element made when the project arrives. */
  readonly #name: string;

  constructor(id: string, project: Project, info: ProjectInfo) {
    this.#id = id;
    this.#project = project;
    this.#name = info.name;
    if (info.sharing) this.#begin(info.sharing);
  }

  get shared(): boolean {
    return this.sharing !== null;
  }

  /** Whether where things came from goes to the others. */
  get whence(): boolean {
    return !this.#project.whenceHere;
  }

  /** The others who have the project open. */
  get others() {
    return this.#project.others;
  }

  /** The name this user goes by among the others. */
  get name(): string {
    return (
      settings.value.displayName?.trim() ||
      (this.sharing?.owner ? t('sharing-name-owner') : t('sharing-name-member'))
    );
  }

  #begin(sharing: Sharing) {
    this.sharing = sharing;
    this.ended = null;
    this.introduce();
    this.connection = new Connection(this.#project.doc, this.#project.awareness, {
      // The server is told which form of the texts this version knows, and
      // lets no one in who does not know the project's.
      ticket: async () => (await sharingTicket(this.#id, FORM)).url,
      onended: (why) => void this.#onEnded(why),
      // Told once, when it is found; the sharing window says it for as long as it holds.
      onlater: () =>
        void confirm({
          title: t('sharing-later-title'),
          message: t('sharing-later'),
          confirm: t('project-understood'),
          cancel: '',
        }),
      onsynced: () => this.#arrived(),
    });
  }

  /**
   * What arrives may be one that is not yet begun, or that an earlier version wrote: a project that was joined is opened with
   * nothing in it, and is brought into shape now, before any of it is shown, as it else is before it is opened
   * (`projects/projects.svelte.ts`). A project in shape is left as it is. One that cannot be brought into shape is not shown:
   * an editor would take what it cannot show out of it for everyone.
   */
  #arrived() {
    const { doc } = this.#project;
    const name = this.#project.name || this.#name;
    try {
      const shaping = shapingToOpen(name, Y.encodeStateAsUpdate(doc), []);
      if (shaping) {
        void projectKeepVersion(this.#id, shaping.before).catch((error) =>
          console.error('the project as it arrived could not be kept', error),
        );
        Y.applyUpdate(doc, shaping.change, TIDY);
      }
      this.#project.begin(name);
    } catch (error) {
      this.connection?.stop();
      closeHere(this.#id);
      notifyError(t('project-open-failed'), error);
    }
  }

  /** Tells the others who this is: again when the name has been changed. */
  introduce() {
    const sharing = this.sharing;
    if (!sharing) return;
    this.#project.present({
      name: this.name,
      color: colourOf(sharing.member ?? `owner:${sharing.room}`),
      member: sharing.member ?? null,
    });
  }

  #leave() {
    this.connection?.stop();
    this.connection = null;
    this.sharing = null;
    this.#project.present(null);
    // Shared no more, it is the writer's own again: where things came from
    // goes back into it, as it was before it was shared.
    if (this.#project.whenceHere || this.#project.kept) this.#project.putBack();
  }

  async #onEnded(why: Ending) {
    // The server closes the connection when the owner ends the sharing here: that is no news.
    if (this.#ending) return;
    this.#leave();
    this.ended = why;
    try {
      projects.put(await sharingForget(this.#id));
    } catch (error) {
      console.error('the end of the sharing could not be noted', error);
    }
  }

  /**
   * Puts the project on a server. Where `whence` is false, where things
   * came from does not go to the others: it is taken out first and kept
   * here.
   */
  async publish(server: string, password: string | null, whence = false) {
    this.#whence(whence);
    // What is on the server is what is on disk here, in case another joins at once.
    await this.#project.snapshot();
    const info = await sharingPublish(this.#id, server, password);
    projects.put(info);
    settings.set('server', info.sharing?.server ?? server);
    if (info.sharing) this.#begin(info.sharing);
  }

  /**
   * Whether where things came from goes to the others: the owner's to
   * change while it is shared. Turned on, what was kept here goes into the
   * project; turned off, it is taken out, and what the others have
   * received is not taken back.
   */
  setWhence(whence: boolean) {
    this.#whence(whence);
  }

  #whence(whence: boolean) {
    const p = this.#project;
    if (whence && (p.whenceHere || p.kept)) p.putBack();
    else if (!whence && !p.whenceHere) p.takeOut();
  }

  /**
   * Ends the sharing: the owner takes the project off the server, a
   * collaborator leaves. With `anyway`, also when the server cannot be told.
   */
  async end(anyway = false) {
    this.#ending = true;
    try {
      const info = await sharingEnd(this.#id, anyway);
      projects.put(info);
      this.#leave();
    } finally {
      this.#ending = false;
    }
  }

  /** When the project is closed. */
  close() {
    this.connection?.stop();
    this.connection = null;
  }
}
