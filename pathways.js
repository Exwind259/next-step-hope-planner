/* Route-B pathways guide. Offline only: no network, no storage of its own. */
(function () {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;

  const depends = [
    { id: 'person', zh: '需要另一个人', en: 'Needs another person', qzh: '哪一部分可以自己先练？哪一部分确实需要对方？', qen: 'Which part can you practice on your own first? Which part truly needs the other person?' },
    { id: 'place', zh: '需要特定地点或设备', en: 'Needs a specific place or equipment', qzh: '没有这个地点或设备时，哪一个小练习仍然对准原来的目标？', qen: 'Without that place or equipment, what small practice still aims at the original goal?' },
    { id: 'time', zh: '需要一整段完整时间', en: 'Needs one long block of time', qzh: '如果只有很短的时间，先练哪一个片段，才仍然是在练这件事？', qen: 'If you only have a short window, which piece should you practice first so you are still practicing this goal?' },
    { id: 'occasion', zh: '需要当场那一次机会', en: 'Needs the live occasion itself', qzh: '正式场合到来之前，怎样提前练到你真正要练会的那一部分？', qen: 'Before the live occasion, how can you practice the part you actually need to get good at?' },
    { id: 'other', zh: '我来写这个条件', en: 'I will name the condition', qzh: '如果没有这个条件，哪一个替代动作还能练到原来的目标？', qen: 'Without that condition, which substitute still practices the original goal?' }
  ];

  const suggestionCopy = {
    routeZh: '请一位同学异步发来两个追问，我再录音回答',
    routeEn: 'Ask a classmate to send two follow-up questions asynchronously, then record my answers',
    firstZh: '今晚发消息，请同学写下两个听众可能追问的问题',
    firstEn: 'Tonight, message a classmate and ask for two likely audience follow-up questions'
  };

  const extraDemoStrings = [
    ['练会回答听众的追问', 'Practice answering audience follow-up questions'],
    ['课堂提问时我想接得住，而不是只把稿子念完。', 'I want to handle questions in class, not only finish reading a script.'],
    ['约好模拟提问的同学临时没空。', 'The classmate who was going to ask practice questions is unavailable.'],
    ['课前和同学做一轮现场追问', 'Do a live round of follow-up questions with a classmate before class'],
    ['约同学在课前用十分钟互问两个追问', 'Ask a classmate for a ten-minute question round before class'],
    ['自己对着手机把稿子讲完并录音', 'Record myself reading the script alone on my phone'],
    ['今晚录一遍完整稿', 'Record the full script tonight'],
    ['上次我听懂了一个问题，并回答了一句。', 'Last time I understood one question and answered in one sentence.'],
    ['约好模拟提问的同学临时没空，现场追问走不通了。', 'The classmate who was going to ask practice questions is unavailable, so the live question round cannot go ahead.'],
    [suggestionCopy.routeZh, suggestionCopy.routeEn],
    [suggestionCopy.firstZh, suggestionCopy.firstEn]
  ];

  function norm(s) {
    return String(s || '').toLowerCase();
  }

  function goalNeedsDialogue(goal) {
    return /追问|听众的问|回答问题|回答听众|现场提问|问答|follow-?up|audience questions|answering audience|answer audience/.test(norm(goal));
  }

  function isSoloMonologue(text) {
    const s = norm(text);
    if (!s.trim()) return false;
    const solo = /录音|自己讲|独白|自言自语|对着手机|念稿|把稿子讲|reading the script|record myself|record the full|monologue|on my phone/.test(s);
    const keepsDialogue = /追问|提问|问答|问题|异步|classmate|follow-?up|question/.test(s);
    return solo && !keepsDialogue;
  }

  function detectDrift(goal, alt) {
    if (goalNeedsDialogue(goal) && isSoloMonologue(alt)) return 'dialogue-solo';
    return '';
  }

  function preservation(goal, alt) {
    if (!String(goal || '').trim() || !String(alt || '').trim()) return '';
    if (detectDrift(goal, alt)) return '';
    const g = norm(goal);
    const a = norm(alt);
    if (goalNeedsDialogue(goal) && /追问|提问|问答|问题|follow-?up|question/.test(a)) return 'dialogue';
    if (/开场|自我介绍|流利|opening|self-introduction|introduction/.test(g) && /录音|record|自查|outline|提纲|开场|opening/.test(a)) return 'opening';
    return '';
  }

  function suggestionFor(goal, lang) {
    if (!goalNeedsDialogue(goal)) return null;
    const en = lang === 'en';
    return {
      route: en ? suggestionCopy.routeEn : suggestionCopy.routeZh,
      first: en ? suggestionCopy.firstEn : suggestionCopy.firstZh
    };
  }

  function alternativeText(plan) {
    if (plan.altRoute && plan.altAction && plan.altRoute !== plan.altAction) return plan.altRoute + ' — ' + plan.altAction;
    return plan.altRoute || plan.altAction || '';
  }

  function ruleLine(t) {
    return `<p class="goal-rule">${t('备用路线要同时做到两件事：绕开卡住的条件，并且仍然练原来的目标。', 'A backup route has to do both: get around the blocked condition, and still practice the original goal.')}</p>`;
  }

  function goalLine(t, esc, goal) {
    const text = String(goal || '').trim();
    return `<p><span class="card-label">${t('原来要练会的', 'The original goal')}</span> ${esc(text || t('（上一步还没写目标）', '(no goal written yet)'))}</p>`;
  }

  function routeCheckHtml(t, esc, plan) {
    const alt = `${plan.routeB || ''} ${plan.firstB || ''}`.trim();
    if (!alt) return '';
    if (detectDrift(plan.goal, alt)) {
      return `<div class="goal-check drifted" role="status"><strong>${t('路线 B 这样写，会偏掉原来的目标', 'Route B, written this way, drifts from the original goal')}</strong><p>${t('它也许绕开了障碍，但没有留下目标里最要紧的部分。请再选一次。', 'It may get around the obstacle, but it drops the most important part of the goal. Choose again.')}</p>${ruleLine(t)}<button type="button" class="button small" data-action="guide-open-drift">${t('按提示再选一次', 'Choose again with the prompt')}</button></div>`;
    }
    const kind = preservation(plan.goal, alt);
    if (kind === 'opening') {
      return `<div class="goal-check ok" role="status"><strong>${t('这条路线仍在练原来的开场', 'This route still practices the original opening')}</strong><p>${t('同伴不在时改成录音，绕开了“需要另一个人”，而且要练的仍是把开场说出来。不是每种障碍都该改成录音。', 'Recording when a partner is away bypasses “needs another person,” and the practice is still delivering the opening. Recording is not the substitute for every blocker.')}</p></div>`;
    }
    if (kind === 'dialogue') {
      return `<div class="goal-check ok" role="status"><strong>${t('这条路线仍在练回答追问', 'This route still practices answering follow-up questions')}</strong><p>${t('对方不必当场在场，但追问本身还在。', 'The other person does not have to be there in person, and the follow-up questions are still part of the practice.')}</p></div>`;
    }
    return '';
  }

  function guideCheckHtml(t, esc, plan, guide) {
    if (!guide.depends && !String(guide.alt || '').trim() && !guide.userDrift) return '';
    const alt = `${guide.alt || ''} ${guide.first || ''}`.trim();
    const goal = plan.goal;
    if (!alt && !guide.userDrift) {
      return `<div class="goal-check">${ruleLine(t)}${goalLine(t, esc, goal)}</div>`;
    }
    if (detectDrift(goal, alt)) {
      return `<div class="goal-check drifted" role="status"><strong>${t('这条替代偏了，需要再选一次', 'This substitute has drifted. Choose again.')}</strong><p>${t('自己念稿或只录音，可以避开“需要另一个人”，但丢掉了最要紧的部分：回答听众的追问。', 'Reading the script or only recording yourself gets around “needs another person,” but it drops the most important part: answering audience follow-up questions.')}</p>${ruleLine(t)}${goalLine(t, esc, goal)}<p>${t('可以改成：请同学异步发来两个追问，再录音回答。这只适用于“要练的是回答问题”。不要对所有障碍都改成自己录音。', 'A closer substitute: ask a classmate to send two follow-up questions asynchronously, then record your answers. That fits only when the goal is answering questions. Do not switch every blocker to “record yourself.”')}</p><button type="button" class="button small" data-action="guide-suggest">${t('改用这个方向', 'Use this direction')}</button></div>`;
    }
    if (guide.userDrift) {
      return `<div class="goal-check drifted" role="status"><strong>${t('你觉得它偏了。再写一版。', 'You noticed a drift. Write another version.')}</strong><p>${t('留下目标里不能丢掉的那一部分，改写替代方法，然后再检查。', 'Keep the part of the goal you cannot drop, rewrite the alternative, then check again.')}</p>${ruleLine(t)}${goalLine(t, esc, goal)}<button type="button" class="button small outline" data-action="guide-recheck">${t('我改好了，重新检查', 'I rewrote it. Check again')}</button></div>`;
    }
    const kind = preservation(goal, alt);
    const note = kind === 'opening'
      ? t('这条替代绕开了同伴，并且仍在练原来的开场。这里可以用录音，是因为要练的就是把开场说出来。', 'This alternative bypasses the partner and still practices the original opening. Recording fits here because the goal is to deliver the opening.')
      : kind === 'dialogue'
        ? t('这条替代绕开了“必须当场在一起”，并且仍在练回答追问。', 'This alternative bypasses “we have to be together in person,” and it still practices answering follow-up questions.')
        : t('请看一眼：它是否绕开了障碍，并且仍在练上面的目标。如果丢掉了最要紧的部分，就再选一次。', 'Look once: does it get around the obstacle and still practice the goal above? If it drops the most important part, choose again.');
    return `<div class="goal-check ${kind ? 'ok' : ''}" role="status"><strong>${kind ? t('还在练原来的目标', 'This still practices the original goal') : t('对照一下原来的目标', 'Check it against the original goal')}</strong><p>${note}</p>${goalLine(t, esc, goal)}<div class="guide-actions"><button type="button" class="button small" data-action="guide-use">${t('写入路线 B', 'Use this as route B')}</button><button type="button" class="button small outline" data-action="guide-again">${t('好像偏了，我再选一次', 'This seems to have drifted. I’ll choose again')}</button></div></div>`;
  }

  function guidePanel(t, esc, plan, guide, isDemo, demoKind) {
    const chips = depends.map((d) => `<button type="button" class="chip${guide.depends === d.id ? ' selected' : ''}" data-depends="${d.id}">${t(d.zh, d.en)}</button>`).join('');
    const current = depends.find((d) => d.id === guide.depends);
    const fictional = isDemo && demoKind === 'drift'
      ? `<p class="hint">${t('虚构情境：下面这条替代已经偏了，用来练习“再选一次”。它不是真实试用记录。', 'Fictional scenario: the substitute below has already drifted, so you can practice choosing again. It is not a real user record.')}</p>`
      : '';
    const other = guide.depends === 'other'
      ? `<div class="field"><label for="guide-note">${t('原计划依赖的条件', 'The condition the original plan depends on')}</label><textarea id="guide-note" maxlength="240" rows="2">${esc(guide.note || '')}</textarea></div>`
      : '';
    const prompt = current
      ? `<div class="tip"><strong>${t('接着只问这一句', 'Then ask only this')}</strong><br>${t(current.qzh, current.qen)}</div>`
      : '';
    const fields = current
      ? `<div class="field"><label for="guide-alt">${t('替代方法：怎样绕开这个条件，仍练原来的目标？', 'Alternative: how will you get around that condition and still practice the original goal?')}</label><textarea id="guide-alt" maxlength="240" rows="2">${esc(guide.alt || '')}</textarea></div><div class="field"><label for="guide-first">${t('这条路线的第一个动作', 'The first action on this route')}</label><input id="guide-first" maxlength="240" value="${esc(guide.first || '')}"></div>`
      : '';
    return `<div class="guide-panel" id="guide-panel"><h3>${t('我想不到另一条路', "I can't think of another path")}</h3><p class="teach">${t('这是路径思维的练法（Snyder / Lopez）：先指出原路线依赖什么，再找一条绕开它、但仍通向同一目标的路。', 'This is pathways thinking (Snyder / Lopez): name what the original route depends on, then find a way around that condition that still leads to the same goal.')}</p>${fictional}<div class="field"><span class="guide-q">${t('原计划依赖什么条件？', 'What does the original plan depend on?')}</span><div class="suggestions" role="group" aria-label="${t('原计划依赖什么条件？', 'What does the original plan depend on?')}">${chips}</div></div>${other}${prompt}${fields}<div id="guide-check">${guideCheckHtml(t, esc, plan, guide)}</div></div>`;
  }

  function replanStatusHtml(t, esc, plan, strategy, altText) {
    if (strategy !== 'switch' && strategy !== 'shrink') return '';
    const alt = String(altText || '').trim();
    if (!alt) {
      return `<div class="goal-check">${ruleLine(t)}${goalLine(t, esc, plan.goal)}</div>`;
    }
    if (detectDrift(plan.goal, alt)) {
      return `<div class="goal-check drifted" role="status"><strong>${t('这条替代偏了，需要再选一次', 'This substitute has drifted. Choose again.')}</strong><p>${t('自己念稿或只录音，绕开了“需要另一个人”，但丢掉了回答追问。请改写替代方法，再确认。', 'Reading the script or only recording yourself gets around “needs another person,” but it drops answering follow-up questions. Rewrite the alternative, then confirm.')}</p>${ruleLine(t)}${goalLine(t, esc, plan.goal)}<p>${t('若目标是回答追问，可以请同学异步发来两个问题，再录音回答。不要把所有障碍都改成自己录音。', 'If the goal is answering follow-up questions, ask a classmate to send two questions asynchronously, then record your answers. Do not turn every blocker into “record yourself.”')}</p></div>`;
    }
    const kind = preservation(plan.goal, alt);
    if (kind === 'opening') {
      return `<div class="goal-check ok" role="status"><strong>${t('这条替代仍在练原来的开场', 'This alternative still practices the original opening')}</strong><p>${t('它绕开了走不通的同伴练习，要练的仍是把开场说出来。', 'It bypasses the partner practice that cannot go ahead, and the practice is still delivering the opening.')}</p>${goalLine(t, esc, plan.goal)}</div>`;
    }
    if (kind === 'dialogue') {
      return `<div class="goal-check ok" role="status"><strong>${t('这条替代仍在练回答追问', 'This alternative still practices answering follow-up questions')}</strong><p>${t('它绕开了“必须当场在一起”，追问本身还在。', 'It bypasses “we have to be together in person,” and the follow-up questions are still there.')}</p>${goalLine(t, esc, plan.goal)}</div>`;
    }
    return `<div class="goal-check"><strong>${t('对照原来的目标', 'Check the original goal')}</strong>${goalLine(t, esc, plan.goal)}<p>${t('换路或缩小这一步时，替代方法仍要练到这件事。如果偏了，点“再选一次”。', 'When you switch or shrink the step, the alternative still has to practice this. If it has drifted, choose again.')}</p></div>`;
  }

  function briefHtml(t, esc, plan, whenText) {
    if (!plan.blockedWhy) return '';
    const rows = [
      ['我这次想练会什么？', 'What am I trying to get good at this time?', plan.goal],
      ['原路线为什么走不通？', 'Why is the original route blocked?', plan.blockedWhy],
      ['我选择了什么替代方法？', 'What alternative did I choose?', alternativeText(plan)],
      ['我什么时候开始？', 'When do I start?', whenText]
    ];
    return `<section class="replan-brief" aria-label="${t('这次重规划', 'This replan')}">${rows.map(([zh, en, val]) => `<div><span class="brief-primary">${t(zh, en)}</span><span class="brief-secondary" lang="${t('en', 'zh-CN')}" aria-hidden="true">${t(en, zh)}</span><p>${esc(val || '')}</p></div>`).join('')}</section>`;
  }

  root.NS = {
    depends,
    extraDemoStrings,
    detectDrift,
    preservation,
    suggestionFor,
    alternativeText,
    routeCheckHtml,
    guideCheckHtml,
    guidePanel,
    replanStatusHtml,
    briefHtml
  };
})();
