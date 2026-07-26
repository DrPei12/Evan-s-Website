# Why AI Keeps Missing the Last Hop, and How SAG Connects the Dots Without Building a Graph

I have used the system several times to connect AI to a bunch of data and let it check it for you. The most frustrating thing is often not that it answers wrongly, but that it answers "by a breath": you ask a slightly convoluted question, it pulls out several paragraphs of information that sound similar but cannot be connected together, and then gives a specious answer in a serious manner.

I recently read a paper called **SAG** (Zleap-AI team, June 2026). It targets exactly this "one breath" problem, and the solution is quite counter-intuitive: there is no need to build a large picture in advance, and then temporarily connect the required pieces when the user actually asks the question. In this article, I want to completely abandon the code and only explain its logic clearly - because the real cleverness lies in the idea itself and has little to do with the specific implementation.

## Let’s make it clear first: How does AI “check your information”?

It is now very popular to assign a "data manager" to AI. You ask a question, and the administrator first selects a few most relevant paragraphs from a large number of documents and hands them to the AI ​​along with the question, and the AI ​​answers accordingly. There is a term for this approach called RAG (Retrieval Enhanced Generation), but the name is not important. The key is to remember this picture: **AI does not remember your information, but relies on an administrator to retrieve it immediately. **

So how do administrators "select relevant paragraphs"? The mainstream method is to look at "similarity" - convert the question and each piece of data into a mathematical fingerprint, and select the one whose fingerprint is closest to the question. In essence, it is to see which piece "looks most like" the question. This trick is very useful for dealing with the "straight ball problem": if you ask "What is the company's upper limit of reimbursement?" it can accurately find the paragraph where the upper limit of reimbursement is written.

The problem lies in the "turning problem".

## The really difficult thing is the "relay question"

There is a type of question for which the answer does not lie in any one paragraph, but requires several paragraphs to be joined together to spell it out. The example given in the paper is roughly like this: "Which project did the technical director of a certain company work on? Who was the company to which this project belonged later acquired?"

Breaking down the structure of this problem: you must first find "who is the technical person in charge", then this person will find "the project he is working on", the project will find the "owning company", and then the company will find the "acquirer". The answer is scattered among several documents, like a line that requires three or four changes.

The administrator who "doesn't look like it" can't do anything about this kind of problem. Because it only does one thing at a time - to find the paragraph that is "literally and semantically most similar" to the question, and does not relay on its own: after finding the first stop, there is no way to take another step forward along the line. So it handed over several pieces of information that seemed related but were not connected together to AI, and the rest could only be pieced together by AI. This is exactly the kind of "lack of breath" mentioned earlier.

## The old way: first connect everything into one big picture

The industry has long known this problem, and the most mainstream solution before was called **Knowledge Graph**. The idea is very straightforward: Since the problem is to be relayed, I simply extract all the people, companies, projects, and time in all the information in advance, and connect the relationships between them to form a huge relationship network. With this net, the relay becomes just following the line.

It sounds beautiful, but if you really want to do it, the cost is not small. It mainly depends on two things.

First, building this network is very tiring in itself. The same person may be called "Li Ming", "Manager Li", or "Xiao Li" in different documents. You must first attribute these names to the same person, and then sort out the relationship, so that they can be connected correctly. This set of preprocessing is slow and error-prone.

Second, and more crucially, **this network is difficult to maintain**. Data will change - a batch of new documents come in today, and a certain relationship changes tomorrow, and this carefully woven web often has to be rewoven in large areas. This is an almost bottomless pit for a database that is growing larger every day. The paper also points out a rather ironic phenomenon: many systems have worked hard to build graphs offline, but when it comes to querying, they go back and piece together the answer based on "does it look like it?" - the previous structure is almost in vain.

## SAG’s counter-intuitive approach: don’t build a map first, then connect it temporarily when asked

The starting point of SAG is to reverse the entire sequence above. Its core judgment is: **Every time you ask a question, what is really useful is only a very small piece of the big picture. So why should we spend a lot of effort to build the entire map and continue to maintain it? Which piece is needed? Just tell it immediately when asked. **

In order to enable "instant connection", it usually only does two very low-cost things, marking each piece of data with two types of information:

- **One thing**: What is the core of this passage, such as "Company A acquired Company B". Only remember one complete thing in one paragraph, without breaking it into pieces.
- **A string of tags**: This paragraph involves who, which companies, when, where, what products, there are dozens of categories. These labels will be the "transfer points" during future relays.

The cost of these two steps is very low, and there is no need to straighten out all the relationships in advance. Data just comes in, is tagged and stored—new documents are added as they come, without changing any existing structures.

The "connection" hasn't happened yet. The real connection happens the moment you ask.

![The three-step logic of SAG query: identify the key tags from the question to find the first batch of relevant events (seeds), follow the new tags led by the events to find the next event, and then sort this small batch of candidates to select the paragraphs that should be handed over to AI. ](/images/blog/sag-sql-rag-multi-hop-explained/sag-query-flow-en.svg)

*At the moment when the question is asked, SAG relays according to the tag: first recognize the tag to find the seed event, then follow the new tag relay one step (more jumps if necessary), and finally sort and select the paragraphs that should be handed over to the AI ​​- this relationship is temporarily spelled out and discarded after use. *

## What happened at that moment?

Taking it apart, SAG performs three steps after you press Enter. The logic is very simple:

**The first step is to find the starting point. ** It first identifies several key tags from your question (such as "Company B"), and then extracts all events "with this tag" from the data as the first stop of the relay.

**The second step is to follow the label relay. ** The events at the first stop have other tags themselves (for example, the event "Company B" is also connected to "Acquirer C"). SAG takes these new tags and searches again to find the events at the next stop. In this way, by taking one step in succession, and taking one or two more steps if necessary, the small piece of relationship required for the answer can be temporarily pieced together. Dispose of it after use, leaving no big picture to maintain.

**The third step is to pick out the paragraphs that should be delivered the most. ** The relay will bring back a small batch of candidates. SAG will first rough-select them, then let AI carefully select them, and finally select the most relevant ones for delivery. It will also use the old method at the same time (looks like it) to directly extract several paragraphs and merge the two ways to remove duplicates - it will not miss straight questions, but it can also catch round questions.

The whole process has a very real benefit: **Every step is visible**. Which tags it recognized, which events it connected to, and why it selected these paragraphs in the end can all be played back. If we really want to use it in a production environment, this kind of transparency that can be audited is sometimes more valuable than a few percentage points more accuracy.

## Why is it enough to use an "ordinary database"?

There is an easily overlooked but critical point here: SAG's "retrieving events by tags and then connecting them" is actually the work that ordinary databases do every day - filtering based on conditions, and then matching the two tables. There is a term for this kind of table operation called SQL join. Mature databases are already very handy and there is no need for a specialized graph database.

This choice easily solves all the pain points of the old method:

- **No need to build a map in advance**, naturally there is no maintenance nightmare of "reweaving every day";
- **New data can be added as it comes**, because it is only added to the table and the old structure is not touched;
- **Matching by tag is "accurate"**, not as vague as "does it look like", so every step is certain and trackable;
- **Natural ability to scale**, because mature databases are born for massive data and high concurrency. The paper states that even if the amount of data reaches hundreds of millions, it can provide results within a few seconds when faced with a question.

## The grade given by the paper

Just saying that the idea is beautiful does not count, it also depends on its performance in several public tests dedicated to "relay questions".

On a multi-hop question and answer data set (MuSiQue) that is recognized as difficult, the paper reports: Looking only at the top 5 results, SAG's ratio of finding all the information needed to answer the question can reach **80%**, while the previous generation representative method of "building a graph first" only has about **65%** - a difference of more than ten percentage points, and the more difficult the problem that requires multiple relays, the more obvious the gap. There are a total of nine comparison items in the three tests, and SAG won the first place in eight of them.

There is another detail that is very telling: they deliberately replaced the "does it look like" part with a weaker tool. SAG was almost unaffected, but its opponents fell by about ten percentage points. The reason is as mentioned before - SAG's relay relies on certain label matching, and does not rely much on the strength of the "look-alike" part.

Of course, these are test results reported by the author of the paper. How much they can be reproduced on your own messy real data still needs to be verified by yourself. Fortunately, it is open source: Zleap-AI has made it an out-of-the-box document retrieval workbench (more than a thousand stars). You can try it directly with your own documents to see how you answer the relay questions.

## Prices, Weaknesses, and What Can Be Better

Even with so much praise, I have to say a few reservations, otherwise it would be close to flattery. The more I think about it, the more I realize that what SAG is really doing is not making costs disappear, but moving costs from one place to another.

The old method is expensive in "building and maintaining maps", but this SAG really saves time. But what it didn't save, or even added, were two other accounts.

**First, the labeling itself costs money. ** Every time a new document comes in, it has to be read by a large model to extract "one thing + a string of tags". The more data there are, the higher the cost of extraction will be; as long as the data is growing, it will continue to be spent. In other words, it replaces the manpower of "maintaining a large picture offline" with the computing power of "continuously calling a large model for each document" - saving worry, but it does not mean saving money.

**Second, every time you ask a question, a large model must be used in the middle. ** First, you need to understand who you are asking about, and finally, you need to help with the selection. So every time I ask a question, I spend money and I am betting that these two steps will not go wrong - once the key words in the question are wrong, the entire relay will go astray from the first step.

What is more worthy of consideration than the cost is its weakness, and the weakness is precisely hidden in its most clever "trick". It intentionally skips the most troublesome process of "identifying people" - it does not delve into whether "Li Ming", "Manager Li" and "Xiao Li" are the same person, and directly uses the name and label as the transfer point. Strictly speaking, it does not rely solely on literal words: in the step of finding the starting point, a batch of aliases will be included together using "similar writing methods" to provide a layer of coverage. But this is just "they look the same", which is far from truly "recognizing people" - the same person's official full name and a nickname may not be similar, and they still cannot be connected; two people with the same name will be regarded as the same person. On a clean test set like Wikipedia, the names are all regular, so there is no problem with this connection method; but in real documents, it is very common for one person to have multiple names and multiple people with the same name. Its advantages (certainty, traceability) and disadvantages (things that should be connected are not connected, and things that should not be connected are connected instead) will appear at the same time. Don’t forget that 80% is based on clean data, real data is never clean.

There are two more places that I will continue to pay attention to. First, "just remember one thing in a paragraph" sounds refreshing, but in reality, a paragraph often contains several things. If you press it into one, information will inevitably be lost. Whether it is segmented well or not will almost directly determine its performance. Second, by default, it only takes one step outward, and if it goes deeper, it needs to be manually adjusted. However, methods such as "real-time splicing" have a common problem: the deeper the relay, the number of temporary candidates quickly becomes more and more complicated, which is both slow and easy to mix with noise. It becomes increasingly difficult to balance between "finding everything" and "not being too complicated". (The paper does not provide in-depth actual measurement data on this point. I just inferred it based on the common faults of this type of approach, and it is not a confirmed shortcoming.)

So in what directions can improvements be made? A few preliminary ideas: Let it judge the steps of the relay based on the problem, and it does not need to be fixed in one step; between "completely denying people" and "completely constructing a map", add a light recognition step to first sort out the most confusing names and aliases without returning the big picture that needs maintenance; and then expose "which documents are not labeled with confidence" - mislabeling is silent and is not exposed. You will never know which paragraph led to the wrong answer.

## Why do I think this direction is right?

With all these costs and weaknesses on the table, why am I still optimistic about this direction? Because what impressed me most about SAG was the change in thinking: **Instead of maintaining a "global structure" that is getting bigger and harder to manage, it is better to admit that you only need a small piece of it at a time, and then assemble it on the fly as needed. **

This is almost a tried and true rule in engineering. It sounds thoughtful to have everything calculated, stored, and connected up front, but real-world data is changing all the time, and that perfect big picture is always out of date. SAG's choice is to give up the obsession of "having a perfect world map" and change it to "where you want to go, I will draw the transfer for you on the spot." It saves worry, resists changes, and is easier to expand.

None of the above problems are dead ends, but more room for "can be better". As far as "which direction should I go?", I agree with the answer given in this article.

---

**References and Sources**

- Paper: "SAG: SQL-Retrieval Augmented Generation with Query-Time Dynamic Hyperedges", Zleap-AI team, arXiv:2606.15971, June 14, 2026. The multi-hop examples, three-step search logic, comparison with knowledge graphs, and MuSiQue test numbers in the article are all from the paper and are the results reported by the author.
- Open source project: `github.com/Zleap-AI/SAG`, an out-of-the-box SAG-based document retrieval workbench (MIT license).
