/** Page group "interact": per-page handlers (page id -> handler), finding data from assignment.json (quickstart.actions.ts). */
import { type PageActionHandler } from '../core/types';
import { DEFAULT_ASSISTANT_MESSAGE_SELECTOR, runStandardAction, sendPrompt } from '../core/actions';
import { sleep } from '../core/overlays/cursor';
import { FINDING_NOTES, writeFindingNote } from './quickstart.actions';
import { glideClick, glideTo, visibleWithin } from '../core/glide-click';
import { checkpoint, mark, probeText } from '../core/timeline';
import { runWebmcpDevtoolsAction } from './webmcp-devtools';

const withNote = (id: string, inner: PageActionHandler = runStandardAction): PageActionHandler =>
  async (page, config, root, ctx) => {
    try {
      await inner(page, config, root, ctx);
    } finally {
      await writeFindingNote(page, FINDING_NOTES[id], `finding-${id}.txt`);
    }
  };

/** Send the prompt, then click the button the HITL card renders and let the run finish. */
const clickThrough = (button: RegExp | string, settleMs: number): PageActionHandler =>
  async (page, config, root, ctx) => {
    // The run pauses on the card, so no text reply comes before the click: send only, then click.
    void root;
    await sendPrompt(page, config.prompt ?? '', { timeoutMs: 20_000 });
    const btn = page.getByRole('button', { name: button }).first();
    try {
      await btn.waitFor({ state: 'visible', timeout: 60_000 });
    } catch {
      ctx.fail(`No "${String(button)}" button rendered.`);
      return;
    }
    await glideTo(page, btn, 1200);
    await glideClick(page, btn);
    await sleep(settleMs);
  };

/** Asked after the click; it never names the tone, so only the shared state can give the answer. */
const TONE_PROMPT = 'which answer tone did i pick in the app';

/** Shared State, both ways: the agent writes a note the UI shows, then the UI's button writes a preference the agent reads. */
const runSharedState: PageActionHandler = async (page, config, root, ctx) => {
  await runStandardAction(page, config, root, ctx);
  const note = page.locator('ul').first().locator('li').filter({ hasText: /green/i }).first();
  const noted = await visibleWithin(note, 10_000);
  void checkpoint('note', 'the note the agent saved shows in the app', () => probeText(note), { ok: () => noted });
  if (!noted) {
    ctx.fail('The agent replied, but its note never showed in the app.');
    return;
  }
  await glideTo(page, note, 1500);
  mark('click', 'Prefer concise answers');
  await glideClick(page, page.getByRole('button', { name: 'Prefer concise answers' }));
  await sleep(1200);
  await runStandardAction(page, { ...config, prompt: TONE_PROMPT }, root, ctx);
  const reply = page.locator(DEFAULT_ASSISTANT_MESSAGE_SELECTOR).filter({ hasText: /\S/ }).last();
  const text = (await reply.textContent().catch(() => '')) ?? '';
  const read = /concise/i.test(text);
  void checkpoint('tone', 'the agent names the tone set by the button (concise)', () => text, { ok: () => read });
  if (!read) ctx.fail(`The agent did not see the preference set in the app: "${text.trim().slice(0, 120)}"`);
};

export const ACTIONS_INTERACT: Record<string, PageActionHandler> = {
  'shared-state': runSharedState,
  hitl: clickThrough(/Tomorrow at 09:00/, 12_000),
  'governed-actions': clickThrough('Approve and run', 12_000),
  webmcp: runWebmcpDevtoolsAction, // Chrome DevTools' WebMCP pane lists and runs searchOrders; no chat message
  subagents: withNote('subagents'),
  // FINDINGS.md #26: send the doc's step, then read data-done on the prototype item.
  'shared-state-rendering': withNote('shared-state-rendering', async (page, config, root, ctx) => {
    await runStandardAction(page, config, root, ctx);
    const done = await page.locator('[data-done]').filter({ hasText: 'Build a prototype' }).first().getAttribute('data-done').catch(() => null);
    if (done !== 'true') ctx.fail(`"Build a prototype" data-done is ${done} after the agent was asked to mark it done.`);
  }),
};
