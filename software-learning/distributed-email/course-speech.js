'use strict';

function listEmailSpeechVoices(engine) {
    const translations = {
        HsiaoChen: '曉臻', YunJhe: '雲哲', HsiaoYu: '曉雨', Xiaoxiao: '曉曉',
        Yunxi: '雲希', Yunjian: '雲健', Xiaoyi: '曉伊', Yunyang: '雲揚',
        Yunxia: '雲夏', Xiaobei: '曉北', Xiaoni: '曉妮', HiuMaan: '曉曼',
        WanLung: '雲龍', HiuGaai: '曉佳'
    };
    const natural = voice => /Natural|Neural|自然|神經|神经/i.test(voice.name);
    const score = voice =>
        (/^(zh|cmn)[-_](TW|Hant)(?:[-_]|$)/i.test(voice.lang) ? 100 :
            /^(zh|cmn)[-_]HK/i.test(voice.lang) ? 40 : 50) +
        (natural(voice) ? 60 : /Google/i.test(voice.name) ? 35 : /Online/i.test(voice.name) ? 30 : 0) -
        (voice.localService && !natural(voice) ? 5 : 0);
    const available = (engine?.getVoices() || [])
        .filter(voice => /^(?:zh|cmn|yue)(?:[-_]|$)/i.test(voice.lang))
        .sort((a, b) => score(b) - score(a));

    return new Map(available.map(voice => {
        const name = voice.name.replace(/^Microsoft\s*/i, '').replace(/\bOnline\b|線上|在线/gi, '')
            .replace(/[（(][^()（）]*(?:Natural|Neural|自然|神經|神经)[^()（）]*[）)]/gi, '')
            .replace(/\s+-\s+.*$/u, '').trim();
        const translated = Object.entries(translations).find(([key]) =>
            new RegExp('(?:^|[^a-z])' + key + '(?:neural)?(?:$|[^a-z])', 'i').test(voice.name))?.[1];
        const id = 'browser:' + (voice.voiceURI || voice.name) + ':' + voice.lang;
        return [id, { voice, label: (natural(voice) ? '★ ' : '') + (translated || name) }];
    }));
}

function createEmailSpeech(engine) {
    let session = null;

    function position(preferBoundary = false) {
        if (!session || !session.active) return null;
        const { active } = session;
        if (active.at === null) return active.from;
        const elapsed = performance.now() - active.at;
        const boundary = active.boundary;
        if (preferBoundary && boundary && performance.now() - boundary.at < 850 / session.rate) return boundary.fraction;
        const anchor = boundary?.fraction ?? active.from;
        const millis = boundary ? performance.now() - boundary.at : elapsed;
        return Math.max(anchor, Math.min(active.to - .001, anchor + millis / 1000 * session.rate / active.seconds));
    }

    function stop() {
        if (!session) return;
        clearTimeout(session.timer);
        session = null;
        try { engine.cancel(); } catch {}
    }

    function splitChunks(text, words, startProgress) {
        const positionByIndex = index => {
            if (index >= text.length) return 1;
            const next = words.findIndex(word => word.index > index);
            if (next === 0) return 0;
            return words[next < 0 ? words.length - 1 : next - 1]?.position ?? 0;
        };
        const start = words.findLast(word => word.position <= startProgress)?.index ?? 0;
        const chunks = [];
        let cursor = start;
        // 儘量整句一次送出（最多 150 字才在句號切分），大幅減少雲端 TTS 請求與句間停頓
        while (cursor < text.length) {
            const remaining = text.slice(cursor);
            let endIndex = text.length;
            if (remaining.length > 150) {
                const part = remaining.match(/^.{60,150}?[。！？；]|^.{1,150}/su)?.[0] || remaining;
                endIndex = cursor + part.length;
                const edge = words.findLast(word => word.index < endIndex);
                if (edge && edge.index > cursor && edge.index + edge.end - edge.start > endIndex) endIndex = edge.index;
            }
            const slice = text.slice(cursor, endIndex).trim();
            if (slice) {
                chunks.push({
                    text: slice,
                    fromIndex: cursor,
                    from: positionByIndex(cursor),
                    to: positionByIndex(endIndex),
                    positionByIndex
                });
            }
            const nextWord = words.find(word => word.index >= endIndex)?.index ?? text.length;
            cursor = nextWord > cursor ? nextWord : text.length;
        }
        return chunks;
    }

    /**
     * 預先排隊播放：一次將目前步驟與後續數個連續步驟送入瀏覽器語音佇列，
     * 讓瀏覽器提前緩衝下一句音訊，消除每一句話之間的停頓。
     */
    function speakQueue({ fetchItem, startIndex, startProgress = 0, voice, rate, prefetchAhead = 2, onStepStart, onStepEnd, report }) {
        stop();
        const run = {
            rate,
            active: null,
            timer: 0,
            enqueuedStep: startIndex - 1,
            queue: [],
            finished: false
        };
        session = run;

        function armTimer(clip) {
            clearTimeout(run.timer);
            const expectedMs = Math.max(12000, (clip.to - clip.from) * clip.seconds * 2600 / rate + 8000);
            run.timer = setTimeout(() => {
                if (session !== run || run.active !== clip) return;
                const checkpoint = position(true);
                stop();
                report(checkpoint);
            }, expectedMs);
        }

        function enqueueStep(stepIdx, progress = 0) {
            if (session !== run || run.finished) return;
            const item = fetchItem(stepIdx);
            if (!item) {
                run.finished = true;
                return;
            }
            run.enqueuedStep = stepIdx;
            const chunks = splitChunks(item.text, item.words, progress);
            if (!chunks.length) {
                if (item.stopAfter) run.finished = true;
                return;
            }
            chunks.forEach((chunk, ci) => {
                const isFirst = ci === 0;
                const isLast = ci === chunks.length - 1;
                const clip = {
                    stepIdx,
                    from: chunk.from,
                    to: chunk.to,
                    seconds: Math.max(.5, item.seconds),
                    at: null,
                    boundary: null,
                    isFirst,
                    isLast,
                    stopAfter: Boolean(item.stopAfter)
                };
                const u = new SpeechSynthesisUtterance(chunk.text);
                u.voice = voice;
                u.lang = voice.lang;
                u.rate = rate;
                u.onstart = () => {
                    if (session !== run) return;
                    run.active = clip;
                    clip.at = performance.now();
                    armTimer(clip);
                    if (isFirst) {
                        onStepStart?.(stepIdx);
                        // 開始唸這一句時，背景提前排隊後面的步驟，確保下一句音訊已預先取得
                        while (!run.finished && run.enqueuedStep < stepIdx + prefetchAhead) {
                            enqueueStep(run.enqueuedStep + 1, 0);
                        }
                    }
                };
                u.onboundary = event => {
                    if (session !== run || run.active !== clip || !Number.isFinite(event.charIndex) || clip.at === null) return;
                    const boundary = chunk.positionByIndex(chunk.fromIndex + event.charIndex);
                    if (boundary >= clip.to || boundary <= (clip.boundary?.fraction ?? clip.from)) return;
                    clip.boundary = { at: performance.now(), fraction: boundary };
                };
                u.onend = () => {
                    if (session !== run) return;
                    clearTimeout(run.timer);
                    if (isLast) {
                        const shouldStop = clip.stopAfter;
                        if (shouldStop) session = null;
                        onStepEnd?.(stepIdx, shouldStop);
                    }
                };
                u.onerror = event => {
                    if (session !== run) return;
                    if (event?.error === 'canceled' || event?.error === 'interrupted') return;
                    const checkpoint = position(true);
                    stop();
                    report(checkpoint);
                };
                run.queue.push(clip);
                try {
                    engine.speak(u);
                } catch {
                    u.onerror({});
                }
            });
            if (item.stopAfter) run.finished = true;
        }

        // 啟動時立即預排目前步驟 + 接下來 prefetchAhead 個步驟
        enqueueStep(startIndex, startProgress);
        if (run.queue.length) {
            run.active = run.queue[0];
            armTimer(run.active);
        }
        while (!run.finished && run.enqueuedStep < startIndex + prefetchAhead) {
            enqueueStep(run.enqueuedStep + 1, 0);
        }
    }

    // 保留單步介面相容
    function speak({ text, words, progress, voice, rate, seconds, finish, report }) {
        speakQueue({
            fetchItem: idx => idx === 0 ? { text, words, seconds, stopAfter: true } : null,
            startIndex: 0,
            startProgress: progress,
            voice,
            rate,
            prefetchAhead: 0,
            onStepEnd: () => finish?.(),
            report
        });
    }

    return { speak, speakQueue, stop, position };
}
