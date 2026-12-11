import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Rebuilding Wispr's Hold-to-Talk Dictation in Two Days",
  description:
    "What it took to rebuild Wispr Flow's hold-to-talk dictation as a Mac app, what testing the cleanup and speech models showed, and the business side.",
  openGraph: {
    title: "Rebuilding Wispr's Hold-to-Talk Dictation in Two Days | Tekmera",
    description:
      "What it took to rebuild Wispr Flow's hold-to-talk dictation as a Mac app, what testing the cleanup and speech models showed, and the business side.",
  },
};

export default function RebuildingWisprPage() {
  return (
    <article className="max-w-3xl mx-auto px-6 pt-20 pb-16 md:pt-28 md:pb-24">
      <div className="mb-14">
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-body font-semibold mb-4">
          <Link href="/system-notes" className="hover:text-foreground transition-colors">
            From the Field
          </Link>
          {" "}/ Field Work
        </p>
        <h1 className="text-3xl md:text-[2.75rem] md:leading-[1.15] text-foreground mb-6 text-balance">
          Rebuilding Wispr&apos;s Hold-to-Talk Dictation in Two Days
        </h1>
        <p className="text-sm text-muted-foreground">
          Written by David Kershaw — Tekmera Founder
        </p>
      </div>

      <div className="text-secondary-foreground leading-relaxed space-y-6">
        <p>
          Wispr Flow is a dictation app for the Mac. Its core feature is simple: hold the Fn key, talk, let go, and the text appears wherever the cursor is. The built-in macOS dictation can&apos;t do hold-to-talk, which is a big part of why people pay for Wispr.
        </p>
        <p>
          I&apos;d been a paying user, and I wanted to see whether I could rebuild that feature myself. This is what I built, what the testing showed, and the business side of a $2 billion company whose main feature turned out to be mostly a layer over what macOS already does.
        </p>
        <h3 className="text-foreground font-semibold text-lg pt-4">The app</h3>
        <p>
          Dictate is a small menu bar app. Hold Fn, talk, release, and the text pastes. It&apos;s my first macOS app, built with Claude Code over two days, with testing and fixes in between.
        </p>
        <pre className="bg-card border border-border rounded-md p-4 overflow-x-auto text-xs leading-relaxed whitespace-pre-wrap font-mono text-foreground">{`Hold Fn
  │
  ▼
Speech to text, on the Mac (Apple's Speech model)
  │   primed with a vocabulary list and nearby words
  │   a small pill shows a waveform while you talk
  ▼
Word mappings (a text file of sound-alike fixes)
  │
  ▼
Cleanup (punctuation and sentence breaks)
  │
  ▼
Guards (did the cleanup change what was said?)
  │   if yes, use the raw transcript
  ▼
Paste`}</pre>
        <p>
          Speech recognition runs on the Mac, and the audio never leaves it. Apps I mark as private skip the cloud entirely and are cleaned up on the Mac.
        </p>
        <p>
          It was faster than Wispr from the first version, because there was no network hop before it started listening.
        </p>
        <h3 className="text-foreground font-semibold text-lg pt-4">Lessons from testing</h3>
        <p>
          The first version took one prompt. Everything after that came from using it and fixing what went wrong:
        </p>
        <ul className="space-y-3 pl-5 list-disc marker:text-primary">
          <li>The first word got lost while the microphone started, so the app now records the instant Fn goes down and holds the audio until the speech model is ready.</li>
          <li>The last word got clipped, so it keeps listening for 0.6 seconds after Fn is released. I tried 0.3 seconds, and endings got clipped again the same afternoon.</li>
          <li>The cleanup step turned &quot;MCP&quot; into &quot;SOC 2,&quot; and sometimes dropped words.</li>
        </ul>
        <p>
          That last one shaped the design more than anything. The app doesn&apos;t trust the cleanup model. After every cleanup it checks whether anything was added, repeated or dropped, whether an acronym went missing, or whether a word was swapped for one that wasn&apos;t said. If any of that happened, it throws the cleanup away and pastes the raw transcript.
        </p>
        <p>
          The vocabulary also maintains itself. Once a day, a script looks at the dictations that needed fixing and adds the misheard names and terms to the vocabulary file, so the same mistake doesn&apos;t happen twice.
        </p>
        <p>
          None of that came from a better first prompt. It came from using the app and fixing each problem as it showed up. The hard part was thinking clearly about what had gone wrong, which is a thinking problem more than an AI problem.
        </p>
        <p>
          After a week, I wasn&apos;t noticing that it wasn&apos;t Wispr.
        </p>
        <h3 className="text-foreground font-semibold text-lg pt-4">The cleanup bake-off</h3>
        <p>
          Cleanup is the step that fixes punctuation, splits run-on sentences and applies the spellings in the vocabulary list. I tried three models for it.
        </p>
        <div className="overflow-x-auto my-10 not-prose">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-2 pr-4 font-medium text-foreground align-bottom">Cleanup model</th>
                <th className="py-2 pr-4 font-medium text-foreground align-bottom">Word errors on 23 hand-edited dictations</th>
                <th className="py-2 pr-4 font-medium text-foreground align-bottom">Cleanups rejected by the guards</th>
                <th className="py-2 pr-4 font-medium text-foreground align-bottom">Median cleanup time</th>
                <th className="py-2 pr-4 font-medium text-foreground align-bottom">Memory on the Mac</th>
                <th className="py-2 pr-4 font-medium text-foreground align-bottom">Cost</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border align-top">
                <td className="py-3 pr-4">Apple Foundation Models (on the Mac)</td>
                <td className="py-3 pr-4">32</td>
                <td className="py-3 pr-4">40 of 411</td>
                <td className="py-3 pr-4">1.5 s</td>
                <td className="py-3 pr-4">none extra</td>
                <td className="py-3 pr-4">free</td>
              </tr>
              <tr className="border-b border-border align-top">
                <td className="py-3 pr-4">Qwen3 14B (on the Mac, through Ollama)</td>
                <td className="py-3 pr-4">37</td>
                <td className="py-3 pr-4">0 of 9</td>
                <td className="py-3 pr-4">1.0 s</td>
                <td className="py-3 pr-4">14 GB</td>
                <td className="py-3 pr-4">free</td>
              </tr>
              <tr className="border-b border-border align-top">
                <td className="py-3 pr-4">Claude Haiku 5.5 (Anthropic API)</td>
                <td className="py-3 pr-4">35</td>
                <td className="py-3 pr-4">1 of 28</td>
                <td className="py-3 pr-4">0.6 s</td>
                <td className="py-3 pr-4">none</td>
                <td className="py-3 pr-4">about $0.0002 a dictation</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Apple&apos;s model was the starting point because it&apos;s built into macOS and costs nothing. It was not very forgiving. A pause mid-sentence turned into a sentence break or a comma.
        </p>
        <p>
          Qwen was much more forgiving, but it held 14 GB of memory the whole time it was loaded. On a work machine, that ruled it out.
        </p>
        <p>
          In use, Haiku was clearly better. Pauses stopped turning into sentence breaks, and the guards rejected one cleanup out of 28. It was also the fastest.
        </p>
        <p>
          I also built an eval for this. It replays 150 past dictations through each model and scores the result against the text that was actually sent. On paper the three models came out close to a tie. Two things explain the gap between the eval and daily use. Most of the sent text was Apple&apos;s output pasted unchanged, so any change another model made counted as an error, even a correct one. And the eval counts words, so it can&apos;t see punctuation or sentence breaks, which is most of what Haiku improved. On the 23 dictations I had edited by hand, the only fair comparison, the three were within a few errors of each other.
        </p>
        <h3 className="text-foreground font-semibold text-lg pt-4">The speech model</h3>
        <p>
          With cleanup sorted out, the next problem was the speech model itself. It misheard work vocabulary. It heard &quot;maintenance&quot; for &quot;meetings,&quot; &quot;500 Gatorade&quot; for &quot;500K,&quot; and &quot;Jason&quot; every time I said &quot;JSON.&quot;
        </p>
        <p>
          So I switched to NVIDIA&apos;s Parakeet, an open model that runs on the Mac as a small local service. It was more accurate, but it held 1.3 GB of memory, needed a service running in the background, and added a few tenths of a second after each release.
        </p>
        <p>
          While testing Parakeet, I found that macOS ships two speech models, and the app had only ever used one of them. Apple&apos;s Dictation model writes text as you talk and commits at every pause. When you think out loud, the pauses land mid-thought and the sentences come out broken. It was also the one hearing &quot;Jason.&quot; Apple&apos;s Speech model is built for general transcription. On the same audio it heard &quot;JSON,&quot; kept sentences together, and kept the Canadian &quot;eh,&quot; which the Dictation model dropped every time.
        </p>
        <p>
          To compare them, the app kept the audio of each dictation for a week, and I ran the same 320 clips through all three models.
        </p>
        <div className="overflow-x-auto my-10 not-prose">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-2 pr-4 font-medium text-foreground align-bottom">Speech model</th>
                <th className="py-2 pr-4 font-medium text-foreground align-bottom">Words that differed from Parakeet</th>
                <th className="py-2 pr-4 font-medium text-foreground align-bottom">Memory on the Mac</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border align-top">
                <td className="py-3 pr-4">Apple&apos;s Dictation model</td>
                <td className="py-3 pr-4">12%</td>
                <td className="py-3 pr-4">none extra</td>
              </tr>
              <tr className="border-b border-border align-top">
                <td className="py-3 pr-4">Apple&apos;s Speech model</td>
                <td className="py-3 pr-4">8%, about half of it formatting like &quot;2&quot; and &quot;two&quot;</td>
                <td className="py-3 pr-4">none extra</td>
              </tr>
              <tr className="border-b border-border align-top">
                <td className="py-3 pr-4">NVIDIA Parakeet</td>
                <td className="py-3 pr-4">(the baseline)</td>
                <td className="py-3 pr-4">1.3 GB, plus a service running in the background</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Apple&apos;s Speech model and Parakeet each got some words the other missed. That was close enough to move back to Apple&apos;s Speech model and remove Parakeet. It&apos;s built into macOS, uses no extra memory and needs nothing running in the background.
        </p>
        <p>
          Once the choice was made, I removed audio saving and deleted the clips. The app stores no audio now.
        </p>
        <h3 className="text-foreground font-semibold text-lg pt-4">The business side</h3>
        <p>
          Building this got me curious about the business side of dictation apps, and from there about AI valuations in general.
        </p>
        <p>
          The cost difference is easy to see.
        </p>
        <div className="overflow-x-auto my-10 not-prose">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-2 pr-4 font-medium text-foreground align-bottom"></th>
                <th className="py-2 pr-4 font-medium text-foreground align-bottom">Per month</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border align-top">
                <td className="py-3 pr-4">Wispr Flow</td>
                <td className="py-3 pr-4">$18</td>
              </tr>
              <tr className="border-b border-border align-top">
                <td className="py-3 pr-4">Dictate, for a heavy user at about 300 dictations a day</td>
                <td className="py-3 pr-4">about $1.80</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The valuation is harder to explain. Wispr raised $280 million in August 2026 at a $2 billion valuation. Its revenue isn&apos;t published. Outside estimates vary widely, and one puts it around $10 million a year. For comparison, a single Cheesecake Factory restaurant brings in about $12.4 million a year.
        </p>
        <div className="overflow-x-auto my-10 not-prose">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-2 pr-4 font-medium text-foreground align-bottom"></th>
                <th className="py-2 pr-4 font-medium text-foreground align-bottom">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border align-top">
                <td className="py-3 pr-4">Wispr valuation (August 2026)</td>
                <td className="py-3 pr-4">$2 billion</td>
              </tr>
              <tr className="border-b border-border align-top">
                <td className="py-3 pr-4">Wispr annual revenue (outside estimate)</td>
                <td className="py-3 pr-4">about $10 million</td>
              </tr>
              <tr className="border-b border-border align-top">
                <td className="py-3 pr-4">One Cheesecake Factory restaurant, annual sales</td>
                <td className="py-3 pr-4">about $12.4 million</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Wispr isn&apos;t unusual here. A lot of AI apps are valued on where they might sit in a few years, not on what they earn today. When the core feature is a thin layer over what the operating system or the model already does, that position is most of what&apos;s being valued.
        </p>
        <p>
          In Wispr&apos;s case, my read is that the valuation depends on Wispr becoming the layer between people and their AI agents, collecting how everyone speaks along the way. That&apos;s a data play, and it only works if people keep using the app.
        </p>
        <p>
          It&apos;s also a little funny that Wispr sells compliance and enterprise features. The most private setup I can think of is one where the voice never leaves your own machine.
        </p>
        <p>
          Free, local dictation apps already exist, so price isn&apos;t the real point. A version you build yourself is tuned to one person: their vocabulary, their corrections, the way they talk. Someone I work with, whose first language isn&apos;t English, went straight to that when I described it. A dictation app built for the average user doesn&apos;t fit someone with an accent or a second language very well. One built for a single person can.
        </p>
        <h3 className="text-foreground font-semibold text-lg pt-4">The prompt</h3>
        <p>
          This is the prompt I&apos;d give someone who wants their own version, updated with everything that was added after the first day. It&apos;s a starting point. Your own version will come from using it and fixing what bothers you.
        </p>
        <pre className="bg-card border border-border rounded-md p-4 overflow-x-auto text-xs leading-relaxed whitespace-pre-wrap font-mono text-foreground">{`Build me a native macOS menu-bar dictation app in Swift (no Xcode needed, Swift Package plus a build script). Hold the Fn key to talk, release to paste. Speech recognition runs on the Mac; audio never leaves it.

- Fn hold is detected with a global flagsChanged monitor (key code 63). Start recording the instant Fn goes down and buffer the audio, even before the speech model is ready, so nothing is lost.
- Transcribe with Apple's SpeechAnalyzer and SpeechTranscriber (the transcription preset, not DictationTranscriber). Pass my vocabulary list and words from the front window (read through Accessibility) as contextual strings so it expects my names and jargon.
- Keep recording 0.6 seconds after Fn is released so the last word isn't clipped.
- Apply a plain text file of sound-alike word mappings to the raw transcript.
- Clean up the text with Claude Haiku through the Anthropic API, with the API key stored in the macOS keychain: fix punctuation, split run-on sentences, apply my vocabulary spellings. Never rephrase. Turn three or more named items into a bulleted list, but only in multi-line text fields, never in the terminal or single-line fields.
- For apps on my private list, skip the API and clean up with Apple's on-device Foundation Models. If the API call fails or times out, fall back to Apple's model too.
- Don't trust the cleanup. If the cleaned text swaps in words I didn't say, adds anything, repeats or drops words, or loses an acronym, paste the raw transcript instead.
- Paste with the clipboard and Cmd+V, then restore my old clipboard.
- A small pill at the bottom of the screen shows a live waveform while I talk. Soft clicks on press and release.
- Plain text files for vocabulary and sound-alike word mappings, re-read on every dictation. A local history file with stats, and a list of private apps whose text is never stored or sent anywhere. Never store audio.
- Once a day, review the dictations I corrected and add misheard names and terms to the vocabulary file.
- Write an eval script that replays my past dictations through any cleanup model and compares the result with the text I actually sent.
- Run it under a launch agent that restarts it if it crashes, and sign it with a local self-signed certificate so macOS permissions survive rebuilds. Read the API key through the macOS security tool so rebuilds don't bring up keychain prompts.`}</pre>
        <p>
          Build the thing you want, and if you want to share it, share the prompt. The prompt is the new source code, and everyone who runs it ends up with their own version.
        </p>
      </div>

      <div className="border-t border-border mt-16 pt-8">
        <Link href="/system-notes" className="text-primary font-medium hover:underline">
          ← Back to From the Field
        </Link>
      </div>
    </article>
  );
}
