import type { FlowData } from './Flow'

export const discoveryOrPitch: FlowData = {
  title: 'Should you be asking or pitching right now?',
  desc: 'If you cannot state their problem in their words, keep asking. If you can but do not know its cost, ask about impact. Only then pitch, and pitch only the part that matches.',
  nodes: [
    { id: 'a', col: 1, row: 0, text: 'You are in a conversation', kind: 'start' },
    { id: 'b', col: 1, row: 1, text: 'Can you state their problem in their own words?', kind: 'ask' },
    { id: 'c', col: 0, row: 1, text: 'Keep asking: “Walk me through how you do it today”' },
    { id: 'd', col: 1, row: 2, text: 'Do you both know what it costs them?', kind: 'ask' },
    { id: 'e', col: 0, row: 2, text: 'Ask about impact: “What happens when that goes wrong?”' },
    { id: 'f', col: 1, row: 3, text: 'Can you actually fix it?', kind: 'ask' },
    { id: 'g', col: 2, row: 3, text: 'Say so and point them to someone who can', kind: 'bad' },
    { id: 'h', col: 1, row: 4, text: 'Pitch only the part that matches', kind: 'good' },
  ],
  edges: [
    { from: 'a', to: 'b' }, { from: 'b', to: 'c', label: 'No' }, { from: 'b', to: 'd', label: 'Yes' }, { from: 'd', to: 'e', label: 'No' },
    { from: 'd', to: 'f', label: 'Yes' }, { from: 'f', to: 'g', label: 'No' }, { from: 'f', to: 'h', label: 'Yes' },
  ],
}
export const coldCall: FlowData = {
  title: 'Cold-call decision flow',
  desc: 'Open with name and permission. If no, ask for a better time and end politely. If yes, give a one-sentence reason, ask about the problem, and either book a meeting, follow up or close the record.',
  nodes: [
    { id: 'a', col: 1, row: 0, text: 'They pick up. Say your name, company and that it is a cold call', kind: 'start' },
    { id: 'b', col: 1, row: 1, text: 'Will they give you 30 seconds?', kind: 'ask' },
    { id: 'c', col: 0, row: 2, text: 'Is it bad timing, or do they not want calls?', kind: 'ask' },
    { id: 'd', col: 1, row: 2, text: 'Give one sentence: who you help and with which problem' },
    { id: 'e', col: 1, row: 3, text: 'Do they recognise the problem?', kind: 'ask' },
    { id: 'f', col: 0, row: 3, text: 'Timing: agree a day, then hang up' },
    { id: 'n', col: 0, row: 4, text: 'No calls: apologise, mark do-not-call', kind: 'bad' },
    { id: 'g', col: 2, row: 4, text: 'Ask who does own it, thank them and log it' },
    { id: 'h', col: 1, row: 4, text: 'Ask two questions: how often, and what does it cost?' },
    { id: 'i', col: 1, row: 5, text: 'Book 20 minutes with a day, time and agenda', kind: 'good' },
  ],
  edges: [
    { from: 'a', to: 'b' }, { from: 'b', to: 'c', label: 'No' }, { from: 'b', to: 'd', label: 'Yes' }, { from: 'c', to: 'f', label: 'Timing' }, { from: 'c', to: 'n', label: 'No calls', via: 'left' },
    { from: 'd', to: 'e' }, { from: 'e', to: 'g', label: 'No' }, { from: 'e', to: 'h', label: 'Yes' }, { from: 'h', to: 'i' },
  ],
}
export const objections: FlowData = {
  title: 'Objection-handling branching tree',
  desc: 'Pause and acknowledge, ask a clarifying question, then branch by type: price, timing, authority or trust. Each has one question. If it is resolved, ask for the next step. If not, close the file politely.',
  nodes: [
    { id: 'a', col: 1.5, row: 0, text: 'They object. Pause, then acknowledge it', kind: 'start' },
    { id: 'b', col: 1.5, row: 1, text: 'What is really behind it? Ask, do not guess', kind: 'ask' },
    { id: 'p', col: 0, row: 2, text: '“Compared with what?” Go back to the cost of the problem' },
    { id: 't', col: 1, row: 2, text: '“What changes by then?” Agree a date or let it go' },
    { id: 'u', col: 2, row: 2, text: '“What will they ask you?” Offer to join that talk' },
    { id: 'r', col: 3, row: 2, text: '“What would you need to see?” Offer proof or a small trial' },
    { id: 'q', col: 1.5, row: 3, text: '“If we solve that, is there anything else?”', kind: 'ask' },
    { id: 'g', col: 0.5, row: 4, text: 'Nothing else: propose one next step', kind: 'good' },
    { id: 'n', col: 2.5, row: 4, text: 'Still no: thank them, close the file, note why', kind: 'bad' },
  ],
  edges: [
    { from: 'a', to: 'b' }, { from: 'b', to: 'p', label: 'Price' }, { from: 'b', to: 't', label: 'Timing' }, { from: 'b', to: 'u', label: 'Authority' }, { from: 'b', to: 'r', label: 'Trust' },
    { from: 'p', to: 'q' }, { from: 't', to: 'q' }, { from: 'u', to: 'q' }, { from: 'r', to: 'q' }, { from: 'q', to: 'g', label: 'Clear' }, { from: 'q', to: 'n', label: 'Not clear' },
  ],
}
export const stayOrJump: FlowData = {
  title: 'Stay or jump?',
  desc: 'Leave now if pay is late or you are asked to mislead people. Otherwise, if you are still learning and the company has runway, stay. If not, ask for a change, wait 60 days, then search while employed.',
  nodes: [
    { id: 'a', col: 1, row: 0, text: 'You are thinking about leaving', kind: 'start' },
    { id: 'b', col: 1, row: 1, text: 'Is pay late, or are you asked to mislead customers?', kind: 'ask' },
    { id: 'x', col: 2, row: 2, text: 'Start your exit now and keep records of what you are owed', kind: 'bad' },
    { id: 'c', col: 1, row: 2, text: 'Did you learn something you can prove in the last 90 days?', kind: 'ask' },
    { id: 'd', col: 0, row: 3, text: 'Ask for one specific change, with a date 60 days out' },
    { id: 'e', col: 1, row: 3, text: 'More than 9 months of runway, or is it profitable?', kind: 'ask' },
    { id: 'f', col: 0, row: 4, text: 'Did it change?', kind: 'ask' },
    { id: 'g', col: 1, row: 4, text: 'Stay. Review again in 90 days', kind: 'good' },
    { id: 'h', col: 2, row: 4, text: 'Stay for now, but take interviews and save 3 months of costs' },
    { id: 'i', col: 0, row: 5, text: 'Search while employed. Check your cliff date first', kind: 'bad' },
  ],
  edges: [
    { from: 'a', to: 'b' }, { from: 'b', to: 'x', label: 'Yes' }, { from: 'b', to: 'c', label: 'No' }, { from: 'c', to: 'd', label: 'No' }, { from: 'c', to: 'e', label: 'Yes' },
    { from: 'd', to: 'f' }, { from: 'e', to: 'g', label: 'Yes' }, { from: 'e', to: 'h', label: 'No' }, { from: 'f', to: 'g', label: 'Yes' }, { from: 'f', to: 'i', label: 'No' },
  ],
}
export const scaleGate: FlowData = {
  title: 'Three gates before you scale',
  desc: 'Before spending to grow, check that customers return without a discount, that each order makes money, and that the first market is full. If any fails, fix it first.',
  nodes: [
    { id: 'a', col: 0, row: 0, text: 'Do customers come back at full price?', kind: 'ask' },
    { id: 'b', col: 1, row: 0, text: 'Does one order or customer make money?', kind: 'ask' },
    { id: 'c', col: 2, row: 0, text: 'Is the first market close to full use?', kind: 'ask' },
    { id: 'x', col: 0, row: 1, text: 'Homejoy: discounts bought first visits, not habits', kind: 'bad' },
    { id: 'y', col: 1, row: 1, text: 'Fix price, cost or churn. Volume will not fix it', kind: 'bad' },
    { id: 'z', col: 2, row: 1, text: 'Webvan: next city funded while the first ran near-empty', kind: 'bad' },
    { id: 'g', col: 3, row: 0, text: 'Now spend to grow', kind: 'good' },
  ],
  edges: [
    { from: 'a', to: 'b', label: 'Yes' }, { from: 'b', to: 'c', label: 'Yes' }, { from: 'c', to: 'g', label: 'Yes' },
    { from: 'a', to: 'x', label: 'No' }, { from: 'b', to: 'y', label: 'No' }, { from: 'c', to: 'z', label: 'No' },
  ],
}
export const mvp: FlowData = {
  title: 'What should the first version be?',
  desc: 'If you can deliver the result by hand, do that. Otherwise, if an existing tool covers most of it, stitch tools together. Only build software when neither works, and then build one workflow.',
  nodes: [
    { id: 'a', col: 1, row: 0, text: 'Someone agreed to pay for a result', kind: 'start' },
    { id: 'b', col: 1, row: 1, text: 'Can you deliver it by hand for three customers?', kind: 'ask' },
    { id: 'g', col: 0, row: 1, text: 'Do it by hand. Write down every step you repeat', kind: 'good' },
    { id: 'c', col: 1, row: 2, text: 'Can forms, sheets and WhatsApp cover it?', kind: 'ask' },
    { id: 'h', col: 0, row: 2, text: 'Stitch them together this week', kind: 'good' },
    { id: 'd', col: 1, row: 3, text: 'Can you name the one workflow that must exist?', kind: 'ask' },
    { id: 'i', col: 1, row: 4, text: 'Build only that workflow', kind: 'good' },
    { id: 'j', col: 2, row: 3, text: 'Go back and interview five more people', kind: 'bad' },
  ],
  edges: [
    { from: 'a', to: 'b' }, { from: 'b', to: 'g', label: 'Yes' }, { from: 'b', to: 'c', label: 'No' }, { from: 'c', to: 'h', label: 'Yes' }, { from: 'c', to: 'd', label: 'No' }, { from: 'd', to: 'i', label: 'Yes' }, { from: 'd', to: 'j', label: 'No' },
  ],
}
