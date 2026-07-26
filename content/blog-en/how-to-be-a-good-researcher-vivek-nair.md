# I'm Not a Researcher, but This Guide to Doing Good Research Is My Daily Job

I came across a long post last week, written by Vivek Nair (@itsreallyvivek), a researcher at Anthropic, with a title of just six words: how to be good at research. Not long after it was posted, the number of reads reached more than five million. Before I clicked on it, I was a little reluctant - this kind of "how to become an excellent researcher" topic is usually written as either successful learning or internal experience that can only be used by PhD students. It has nothing to do with people like me who are not in cutting-edge laboratories and usually write agents, maintain a personal website, and read papers.

As a result, I continued to read paragraph by paragraph, and the more I read, the more I couldn't sit still. The things he talked about - running the experiment loop faster, paying more attention to the real output and less to the indicators, writing everything down, and picking your own questions - are not laboratory secrets. They are all skills that I have been doing every day in the past two years when writing agents, adjusting pipelines, and debugging systems, but have never seriously summarized them. After reading this, I didn’t have the urge to “I also want to do research.” Instead, the opposite thought became clear: ** Doing research and building AI systems are almost the same thing today. ** He ostensibly wrote this article to researchers, but to me, it feels more like he wrote it to all those who have to deal with systems that they do not fully understand.

Below I have selected a few that really touched me and will talk about them based on my own work.

## Let me admit it first: I almost read it as a paraphrase.

To be honest, I didn’t first read this article from the original post. I saw the title from a Chinese paraphrase, and I almost started writing based on that paraphrase. Then I remembered a special sentence in his article: read the paper itself, not the thread summarizing it——Read the original text, don’t read the post that summarizes it for you. It is followed by an even more damaging sentence: the appendix is ​​where the bodies are buried, and the real things are buried in the appendix.

This sentence nailed me on the spot. For an article that talks about "Don't read paraphrasing," I actually prepared to write it while reading the paraphrase. So I went back to his original post and read it word for word. Sure enough, the specific examples and tone that were flattened, sorted, and "refined" in the paraphrased version were precisely the most valuable parts. This is a small thing, but it is the first discipline in this article that I can use immediately: **When you encounter something you really want to understand, spend an extra ten minutes returning to the primary source. ** I later set a rule for myself. When writing a technical article and quoting papers or other people's opinions, I would rather be slower and open the original text to that paragraph, rather than trust the second-hand summary.

## Research speed is actually how quickly you discover that you are wrong

The part that resonated most with me in the whole article was the part where he talks about "tightening the circulation." He said the legend about Alec Radford is rarely about a single flash of genius, but about volume—more experiments every day, more bad ideas being thrown out every week, a model of reality that is updated faster than others. Then he said something that I wanted to copy at my desk:

> research speed is mostly the speed at which you discover you're wrong.

Research speed is basically the speed at which you discover that you are wrong.

This sentence is literally true for the person who wrote agent. When I adjust an agent workflow, what really determines how far I can go in a day is never how smart I am, but "how quickly I know that this version is not working." If I have to wait five minutes for a run, manually read through a bunch of logs to see the results, and spend an afternoon doing archaeological research to compare two versions, then I won’t be able to try a few times a day, and the wrong ideas will live in my mind for several more hours. So Vivek regards the tool itself as a first-class research activity, and I completely agree - starting an experiment should be a command, drawing a picture and another command, each run can be reproduced from the configuration, and comparing two runs should be a matter of seconds.

He quoted a trick from Karpathy's recipe for training neural networks, which I have used repeatedly myself: **Overfit on a batch first, and then train at scale. ** Within thirty seconds, half of the bugs were exposed on the spot. The original words are overfit a single batch before training at scale, shrink everything until it's cheap, get it right, then spend the compute - shrink everything until it's cheap, get it right, then spend the compute. I translated it into my own version - for any change, run the smallest, one-time version first to confirm that the link is connected and the behavior is correct before spending real computing power and time. I have to go through `npm test`, `npm run lint`, and `npm run build` every time before posting an article on this website. The essence is the same thing: to expose the discovery of "Where did I go wrong" as early as possible and as cheaply as possible, instead of only finding out after it is deployed online.

![Schematic diagram of a tight feedback loop: an idea → minimum one-time version → expose errors → update knowledge → return to the next idea, and mark the step of Karpathy’s “overfitting on a batch first”. ](/images/blog/how-to-be-a-good-researcher-vivek-nair/tight-feedback-loop-en.svg)

*Tight feedback loop: Expose "Where did I go wrong" as early and as cheaply as possible. *

There is another sentence he said that is very important, and I also want to give a thumbs up to the engineers - retire the idea that engineering is the junior partner, stop treating engineering as the junior partner in research. At the forefront, these two jobs have merged - the person who can build the testing framework, evaluation, and data pipeline by himself is the one whose hypothesis is truly verified; everyone else is waiting in the queue. When I read this, I really felt like I was being seen. For a long time, "being able to write code" has been regarded as a lower-level manual job in many research narratives. But if you have actually run an end-to-end experiment, you will know that people who can harness harnesses can iterate at a crushing speed.

## Look at the output, not the green curve

The second point I want to highlight is that he said "look at the output". He said that a descending loss curve is not analysis, it's reassurance. Your experiment spits out far more information than you really look at—transcripts, failure cases, that weird long tail in the distribution—most of which go unread and languish in a logs folder somewhere.

![An engineer uses a magnifying glass to read the failure records output by the model one by one. The rising green dashboard in the background is left aside. ](/images/blog/how-to-be-a-good-researcher-vivek-nair/staring-at-outputs.webp)

*That nice-looking curve is only responsible for reassuring you. The real information is in the pile of output that you are too lazy to read. *

I have to get this section right. The easiest moment to fool yourself when writing an agent is when you see a green check mark or a pretty good indicator and think you understand. But the truth is often: the model is mediocre, and in nine cases out of ten, the data fed into it is quietly broken. It is not the fault of the model that it is stupid. Karpathy had a piece of advice that Vivek specifically brought up: before writing any training code, spend a few hours manually looking at the raw data. The reason is that most ML bugs live in the data, and they fail silently - most ML bugs live in the data, and they fail silently: nothing breaks, you just get a mediocre model, plus a wrong theory about "why it is mediocre".

The equivalent of being an agent is to read the transcript. A truly bizarre record of behavior that taught me much more than just one more digit after the decimal point. Vivek used the old method that Andrew Ng has been teaching for more than ten years: pull a hundred failure cases, read them all, divide them into several piles, and attack the largest pile. This trick is useful for models as well as for evaluation - a benchmark whose transcript you have never read is a benchmark you don't actually understand. When I adjust any agent process now, I will force myself to manually read dozens of real failure outputs instead of just looking at the aggregate score. Aggregated scores can be deceptive, but individual transcripts are less likely to do so.

## Write it all down and put some of it in a public place

The third one is almost directed at what I’m doing now. He talked about "write everything down" and quoted three people: Paul Graham said that an idea will always feel complete until you try to put it into words - the paper will find holes in your mind; Feynman said that the first person you cannot lie to is yourself, because you are the best person to lie to; Darwin Even more ruthlessly, he wrote down any facts that contradicted his theory on the spot, because he found that his memory deleted "inconvenient evidence" faster than "convenient evidence".

I particularly recognize this last one. That's what your memory does with failed experiments - it quietly helps you embellish them. So he suggested leaving a log with five fields:

|Field|What to remember|
| --- | --- |
|hypothesis|I bet on what will happen this time and why?|
|set up|What specific changes were made, what are the parameters, data, and versions?|
|expected|The result (number or direction) I guessed before running|
|result|What actually happened, including failures and exceptions|
|Updated judgment|What changes did I make to the real model this time?|

Re-reading last month's record will give you a sense of shame that no reviewer can give you - you will clearly see where you made a mistake in your bet.

Then he said, put some of it in the public place. He quoted Olah and Carter’s article on research debt, which means that a field will be choked by undigested ideas, and an explanation that explains difficult things clearly is a real contribution in itself, not a chore. What's even more heartbreaking is this sentence: A batch of public writing is the strongest evidence you can get, because it's an unfakeable sample of how you think - because it's an unfakeable sample of how you think.

I maintain this blog with this intention in mind. It's not for traffic, it's to force yourself to write vague judgments into sentences that can be tested by others. Every time I thought I had figured out a certain point, I found that there was a missing link as soon as I came to Markdown. This article itself is an example - I thought I understood what Vivek was talking about, but when I really wanted to write it to you, I was forced to explain how and where the two things "research" and "engineering" merge, sentence by sentence. **The real use of writing is to test whether an idea is tenable or not. Writing it down is just a matter of course. **

## Pick your own questions and train your taste as a muscle

The previous ones are all about "how to do the job well", but this one is about "which job to do", which is the most important thing for independent developers.

He started by talking about Richard Hamming's habit of making people hate him at lunch at Bell Labs: He would catch the person next to him and ask, "What are the important issues in your field?" Then ask, why don’t you do it? When asked, everyone changed tables. The reason why this question is prickly is that most people can't answer it - we don't choose the question, we absorb the question: from the instructor, from what a big laboratory announced last quarter, from the paper that everyone is turning to this week.

There is a problem with absorbed questions: you get the conclusion, but not the reasoning. You know that a famous laboratory cares about a certain direction, but you don’t know why, you don’t know what they expect to find, and you don’t know under what circumstances they will give up on it. When they turn, you don’t realize it until a year later. And an already popular question is that you are racing against a thousand people who started earlier and have more computing power.

He quoted John Schulman's research guide, saying that there are two modes of research: one is to read the literature and find areas that can be improved; the other is to choose a result that you really hope will exist, and then work backwards to the experiments that need to be done. Schulman argues for the second, quiet reason—it creates originality. A goal you really care about will drag you into places that no review can cover.

For someone like me who has no mentor and no one to assign questions to me, "picking questions" is almost all the work. No one puts a worthwhile problem on my desk in the morning, and I have to decide for myself what this site is going to solve and what the next agent is going to be. What Vivek reminds me is: Don’t keep looking at what X is hot on this week. That is absorption and racing. The only way to truly grow something of your own is to work backwards from “what kind of result do I want to have?”

He also dispelled a superstition: taste is not a talent, but a muscle. The practice method is so simple that it's a bit funny - **predict the results of each experiment before running it**; cover the results of the paper and only look at the methods to guess the numbers; pick out this month's releases, mark which ones will be important two years later, and go back to check the answers after a while. One prediction plus one correction, repeated hundreds of times, is how any good model is trained, including the one in your head. After reading it, I silently added an action to myself: before I change my agent and run the review in the future, I will first write "I bet this version will be good/bad because...", and then come back after the run to see if I was right.

## Upgrade your input

There is another paragraph worth mentioning separately, which is about "what to read." He said that shared reading lists will only grow shared ideas - if your information recipe is the trending page of arxiv plus the rest of the group chat filter, you will reliably reach the same conclusion with everyone at the same time, and this conclusion is therefore almost worthless.

The antidote he gave was to dig through old material that was grossly undervalued. The field has been replaying its past in a delayed manner: the mixture of experts can be traced back to 1991, LSTM in 1997, and backpropagation only entered the mainstream in 1986. Sutton's "Bitter Lessons", written in about a thousand words in 2019, is more accurate in predicting the direction of this field than a review ten times longer. The first trick at the beginning of Shannon's 1952 lecture on creative thinking was: reduce a problem to an almost trivial size, solve the mini version first, and then increase the difficulty back piece by piece - this little trick alone can help you solve more problems than any modern efficiency method.

My experience with this article is: when everyone is chasing the same new SDK and new framework, what really allows you to make something different is often an old concept that is ignored. Shannon's trick of "first reducing the problem to trivial and then increasing the difficulty" is actually the same soul as Karpathy's previous trick of "first overfitting a batch", but they are separated by seventy years.

## When it comes to compound interest, the sooner you start, the better.

At the end of the article, he did not get any higher and fell back to a very simple word: compound interest. Pasteur said that opportunity favors the prepared mind, and Hamming built a whole career philosophy on it - knowledge and productivity compound like interest. The marginal advantage every day is insignificant if you look at it alone: ​​what you read, what you memorize, how fast your loop runs, who you argue with. Give it a few years and what grows out of them is the kind of career that looks like luck from the outside. So he said: Start compounding earlier than you feel necessary.

When I closed this article, I didn’t have the urge of “I want to be a researcher”, but instead felt more at ease. Because it talks about things that I don’t need to change my identity to start—tighten the feedback loop, keep an eye on the output, write it down, pick my own questions, and read primary sources—I am now writing an agent, maintaining this website, reading papers, and writing this blog, and I am practicing one of these in each of them. The only difference is that I used to do it piecemeal and intuitively, but now I know that this is a set of skills that can be deliberately trained, and each one can be learned deeply.

There are three specific things I want to change next: write down the predictions before running the evaluation, and then come back to verify the results; when adjusting any agent, you are forced to manually read dozens of failed transcripts, not just the aggregate scores; and, when you encounter something you really want to understand, always return to the original text. These three things are not difficult, what is difficult is persisting for a few years. But according to Hamming, that’s the cheapest part — something my future self already knows.

---

**References and Sources**

- Vivek Nair (@itsreallyvivek, Anthropic researcher), “how to be good at research,” X, June 10, 2026. The original English sentences cited in this article are all from the text of the original post.
- Sources of secondary opinions mentioned in this article: Richard Hamming "You and Your Research"; John Schulman's ML research advice; Andrej Karpathy "A Recipe for Training Neural Networks"; Andrew Ng's error analysis method; Richard Sutton "The Bitter Lesson" (2019); Claude Shannon's 1952 lecture on creative thinking; Chris Olah & Shan Carter "Research Debt". The above people and documents are all quoted from Vivek's original post, and attribution is based on the original text.
