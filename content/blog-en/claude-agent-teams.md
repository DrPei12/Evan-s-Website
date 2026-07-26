# Using Agent Teams to Run Frontend, Backend, and Testing in Parallel

The first time I seriously used Agent Teams, it was not to experience the novelty of "multiple AIs chatting together", but because the front-end, back-end and testing were stuck at the same time in a project, and single-threaded Q&A was obviously not enough.

What really makes me feel useful is that it breaks complex tasks into several relatively independent contexts: one member writes the front-end, one member handles the back-end, one member specializes in finding bugs, and finally the team lead summarizes the results. Efficiency gains are not magic, they come primarily from parallelism, isolation, and clearer acceptance.

---

## What does Agent Teams solve?

Let’s talk about people first.

**Agent Teams**, simply put: **allows an AI session to organize multiple dedicated members to handle the same complex task together. **

When you used an AI assistant before, it was like hiring an all-purpose secretary:
- You have to go to him for everything
- He switches context back and forth alone
- After doing one thing, do the next one

But with Agent Teams, it’s like forming a temporary small project team:
- 👔 **A project manager (Team Lead)** coordinates the overall situation
- 👨‍💻 **Members of each specialty** are each responsible for a piece of work
- 🚀 **Can be promoted at the same time and then unified for acceptance**

Imagine this scenario:

> You are a project manager, and you usually have to queue up and handle many things by yourself. But now you can call in a group of temporary members at any time:
> - 👨‍💻 **A dedicated front-end writer**
> - 👩‍💻 **A person specializing in backend**
> - 🧑‍🔬 **A person who specializes in finding bugs**
>
> They each do their own thing without disturbing each other, and finally the work is summarized for you.

This is Agent Teams.

### How is it different from Subagents?

Before Agent Teams, Claude Code had a function called **Subagents** (sub-agents). Many people are easily confused, let me make it clear:

What do **Subagents** look like?
- It's like you send a member out to handle a task
- He will report to you when he finishes his work.
- After the report, he left
- You **have no communication with each other**

What does **Agent Teams** look like?
- It’s like you started a WeChat group
- There are project managers and various experts in the group
- Experts can discuss with each other in the group
- You can always @ someone and ask a question
- They can also communicate with each other and criticize each other

|characteristic| Subagents | Agent Teams |
|------|-----------|------------|
|communication method|I'll report back to you after I finish my work.|Members can also communicate with each other|
|independence|Like a tool, throw it away after use|Like a colleague, we can discuss in depth|
|Suitable for the scene|Simple research and verification tasks|Complex tasks that require collaboration, debate, and validation|
|cost|Low (just one AI running)|Higher (multiple AIs running at the same time)|

> **Human version:** Subagents are independent agents you send out to report back after finishing their work. Agent Teams is a temporary project team that you pull together. Team members can cooperate with each other and question each other.

![Comparison of collaboration methods between Agent Teams and Subagents](/images/blog/claude-agent-teams/architecture-labeled-en.svg)

*The focus of Agent Teams is not “a few more assistants”, but shared task boards, parallel conversations, direct communication and final convergence; this is different from the subagent model of being sent out once and then reporting back. *

---

## What can we ordinary people do with it?

Don't think this is just for programmers. In fact, as long as you have the need to "do a lot of things at the same time", you can use it.

### 🎯 Scenario 1: Write a complete small project

Suppose you want to build a personal website:

**before:**
- AI helps you write front-end
- You have to do the backend yourself, or ask the AI ​​again
- test? Do it yourself
- One person queues up all contexts

**Now:**
- 👨‍💻 **Front-end expert**: Specialized in interface
- 👩‍💻 **Backend Engineer**: Specializes in data
- 🧑‍🔬 **Test Engineer**: Specialized in finding problems

Three people enter the scene at the same time, each doing his or her own thing, and you just have to accept it in the end.

**Real case:**
> Last week I wanted to make a small program for reading and taking notes. It was originally expected to take three days. As a result, I called three AIs:
> - The front end is responsible for making the page
> - The backend is responsible for the interface
> - Testers are responsible for finding bugs
>
> When I came back from lunch, I had finished writing the front-end and back-end, and ran the tests. It can go online with a little modification.
>
> **It was originally estimated to take three days, but in the last half day, an acceptable version was achieved. **

### 🔍 Scenario 2: Studying a complex problem

For example, if you want to learn more about "how AI works":

**before:**
- AI gives you a long article
- You have to digest and organize yourself
- It's possible to only see one angle

**Now:**
- 🤓 **Technical Researcher**: Check the technical principles
- 📚 **Historical Researcher**: Check the development context
- 😈 **Questioners**: specializing in finding loopholes

After the three AIs have checked and summarized it, it is more complete than you can read by yourself in half a year.

**More importantly:** They can debate each other!

> Technical researcher said "This is how Transformer works"
> The doubters jumped out and said, "No, there is something wrong with your statement."
> Then they start fighting
> Finally draw a more comprehensive conclusion

Isn't this just three cobblers taking on Zhuge Liang's side?

### 🐛 Scenario 3: When debugging

The code doesn't work, and the error message makes me confused.

**before:**
- Throw error messages to AI
- It may give you a solution, but it may not be correct
- If you try it and it doesn’t work, you have to ask again.
- Back and forth, an hour passed

**Now:**
- 🕵️ **Assumption Expert A**: "I think the variable name is spelled wrong"
- 🔍 **Assumption Expert B**: "I think the version is incompatible"
- 🛡️ **Assumption Expert C**: "80% of it is a network problem"
- Let the three of them **debate** with each other to find out the real culprit

> I have to brag about this scene: **Last week I used this method to solve a problem that used to take a whole day in 10 minutes. **
>
> The three AIs criticized each other more harshly than any expert diagnosis. They would say to each other "Your hypothesis is wrong because..." and then the other would say "But what if...".
>
> In the end, there is only one truth: **It is a version problem of a third-party library**.
>
> In the past, I might have had to try them one by one until I collapsed.

### 📝 Scenario 4: Writing documents/doing research

Want to write a long article of 10,000 words? Want to do a competitive product analysis? Want to put together a technical plan?

**before:**
- Make your own outline
- Write part by part
- Write to the end and forget the beginning
- Extremely inefficient

**Now:**
- 📖 **Information Collector**: Check various information
- ✍️ **Writer**: Responsible for writing drafts
- 🔎 **Auditor**: Responsible for finding problems

Doing it at the same time triples the efficiency.

### 🎨 Scenario 5: Thinking from multiple perspectives when designing products

If you want to make a new product, you need to consider:

- Is the user experience good?
- Is it technically possible?
- Are there any issues with security?
- Is the cost high?

**Previously:** If you try to figure it out all by yourself, you might miss an angle.

**Now:**
- 🎨 **UX Designer**: User experience perspective
- 🏗️ **Architect**: Technical implementation perspective
- 🛡️ **Security Expert**: Security Risk Perspective
- 💰 **Product Manager**: Cost-benefit perspective

If the four AIs think together, one of them will always come up with something you haven't thought of.

---

## How to do it? Here comes the step-by-step tutorial

Well, after talking about so many benefits, you must want to ask: How to use it? **

Don't worry, this section will teach you step by step.

### 🔧 Step 1: Turn on this function

By default, this feature is turned off. You need to open it first.

**Method 1: Temporarily enable (Mac/Linux)**
```bash
# 在终端里运行
export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1
# 然后在这个终端里启动Claude
```

**Method 2: Temporarily enable (Windows)**
```powershell
# 在PowerShell里运行
$env:CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS="1"
# 然后在这个终端里启动Claude
```

**Method 3: Once and for all - change the configuration file**

In your `~/.claude/settings.json` file (create one if you don’t have one) add:
```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

> ⚠️ **Emphasis added:** This feature is currently still **experimental** and its stability is not guaranteed. Don’t mess around with it in a production environment. It's okay to develop and test it. If you really want to put the code online, it's better to take it easy.

### 🚀 Step 2: Create your first team

Open Claude and say directly in **Vernacular**:

**Example 1 (making a website):**
```
我要做一个个人博客网站，给我搞三个帮手：
一个负责写前端页面，一个负责后端接口，一个负责测试
```

**Example 2 (doing research):**
```
帮我研究一下AI编程这个领域，
叫三个AI：一个查技术原理，一个查市场现状，一个查竞品分析
```

**Example 3 (debug):**
```
我的代码报错了，错误是xxx，
叫三个AI来猜猜可能的原因，让它们互相辩论一下
```

With just such a sentence, Claude will:
1. Create a **Project Manager** (Team Lead)
2. Call the corresponding **AI member**
3. Assign them tasks
4. start working

> **Say it three times:** Just speak human language in natural language. There is no need to learn any specific grammar or remember any command format.

### 🎨 Step 3: Specify specific roles

If you want more precise control, you can explicitly specify the role of each member:

**Specify number and type of roles:**
```
创建一个团队，包含：
- 一个UX设计师，专门思考用户怎么使用
- 一个架构师，专门设计技术方案
- 一个安全专家，专门检查有没有漏洞
```

**Specify model (if you have a preference):**
```
创建一个4人团队来重构这些模块。
每个人都用Sonnet模型。
```

**Specified focus:**
```
创建一个代码审查团队，三个人：
- 一个专门看安全问题
- 一个专门看性能问题
- 一个专门看代码规范
```

### 📋 Step 4: View progress and commands

After the team starts working, you will see a **Task List**.

**In terminal (In-process mode):**
- Press `Shift+↓` to **switch to view different members**
- You can **give instructions** to a member by typing directly.
- Press `Ctrl+T` to bring up the **task list**
- Press `Enter` to view the details of a member
- Press `Escape` to interrupt the current operation

**If you use split panes:**
- The output of each member will be in a separate window
- You can **see everyone's output at the same time**
- Suitable for when you need to keep an eye on several people at the same time

> 💡 **Tips:** It is recommended to use the default in-process mode at the beginning, which is relatively simple. Wait until you are familiar with it before playing around with split screen.

### 🛡️ Step 5: Complex tasks require approval first

Some jobs are more **dangerous**, such as:
- Change the code for production environment
- Delete important files
- Modify database structure

You can ask team members to write a plan first, and then take action after you agree:

```
创建一个架构师成员，让它重构认证模块。
在动手之前必须把计划给我看，我同意了才能开始。
```

In this way, it will hold back a plan first, and then it will dare to take action after you nod.

**The approval process is as follows:**
1. Members write plans
2. Send approval request to you
3. Read it again
4. Either **approve** or **return** (with modification comments attached)
5. Members revise based on their opinions and submit again
6. After approval, members start to actually work

> ⚠️ **Recommendation:** For operations such as deleting files and modifying production codes, this approval process must be enabled. Don't ask me how I know.

### 🛑 Step 6: Call it a day

When the work is done, ask the project manager to disband the team:

```
清理一下团队
```

The project manager will check:
- Are there any members still working?
- Is everything on the to-do list completed?

After confirming that there are no problems, release all resources.

**You can also ask a member to quit individually:**
```
让那个研究安全的成员 shutdown
```

It will finish its current work first and then exit gracefully.

---

## Two display modes, which one should I choose?

Agent Teams has two display modes, you can choose according to your habits.

### Method 1: In-process (default)

**Features:**
- All AI is in the same terminal
- Press `Shift+↓` to switch between different AIs
- Can be used on any terminal, no additional configuration is required

**Suitable for:** When you first start using it, or when the task is not too complex

### Method 2: Split panes (split screen)

**Features:**
- Each AI occupies an independent window/panel
- You can **see everyone's output at the same time**
- Suitable for when you need to keep an eye on several people at the same time

**shortcoming:**
- Requires tmux or iTerm2 to be installed
- VS Code’s own terminal, Windows Terminal, and Ghostty do not support split-screen mode.

**How ​​to turn on:**
```json
// 在settings.json里
{
  "teammateMode": "tmux"
}
```

Or add parameters when starting:
```bash
claude --teammate-mode split-panes
```

---

## It is not a panacea and is not suitable for these scenarios

After saying so many good things, I have to tell the truth.

**Scenarios it is not suitable for:**

### ❌ Scenario 1: Simple work that can be done by one person

```
例子：帮我写一个hello world
     帮我翻译这段话
     帮我检查这个拼写
```

Calling a room full of people to have a meeting to solve the problem of "what to eat for lunch" is like using a cannon to kill mosquitoes.

**Just use ordinary AI to talk to simple tasks**, there is no need to engage in such a big battle.

### ❌ Scenario 2: Need to change the same file frequently

```
例子：前后端都在改同一个接口文件
     测试和开发都在改同一个函数
```

If two AIs modify the same file, they will overwrite each other. In the end, it is not known who made the correct modification.

**Solution:** When dividing work, separate the documents clearly.

**What can be said:**
```
前端负责 src/frontend/ 目录
后端负责 src/backend/ 目录
测试负责 tests/ 目录
```

**What cannot be said:**
```
你们把整个项目优化一下
```

### ❌ Scenario 3: Repetitive work with little technical content

```
例子：帮我把100个文件都加个注释
     帮我把日志里的错误信息都提取出来
```

This kind of work can be done very well by an AI. Letting three AIs do this is a waste.

**Solution:** Don't think about a Prompt thing too complicated.

---

## Frequently Asked Questions and Pitfall Guidelines

> Below are a few pitfalls I've stepped into.

### ❌ Pitfall 1: Tasks are divided too finely

**Symptoms:** Five members were called, but it took them an hour just to coordinate with each other, and the actual output was not much.

**Solution:** Each task must be able to produce at least one small result.

**Good task division:**
- "Design the UI of the login module"
- "Write user authentication API"
- "Test login functionality"

**Bad task division:**
- "Do a good job logging in"
- "Get the registration done"
- "Get your exit right"

The latter is too general, and the AI ​​doesn't know what to do specifically.

### ❌ Pitfall 2: Let two members change the same file

**Symptoms:** Member A has just finished changing, member B has overwritten it, and then A has overwritten B. In the end, I don’t know who made the correct change.

**Solution:** When dividing work, separate the documents clearly.

**What can be said:**
```
前端负责 src/frontend/ 目录
后端负责 src/backend/ 目录
测试负责 tests/ 目录
```

**What cannot be said:**
```
你们把整个项目优化一下
```

### ❌ Pitfall 3: Write code yourself and leave the team idle

**Symptoms:** When you see that the team is too slow, you start writing code yourself. As a result, parallel work becomes repetitive work.

**Solution:** Said to Claude:

```
等一下，先让它们干完
```

It will listen to you and wait.

> 💡 **True story:** I just saw the slow progress of AI before, so I started writing it by myself for half an hour. As a result, the three members also advanced for half an hour in the background, and the final output was repeated. Now I have learned: since it is split to teams, let them complete one round first, and then do manual acceptance and merge.

### ❌ Pitfall 4: Let them dry for too long without checking

**Symptoms:** I went on a business trip for three days and came back to find three AIs running wildly in the wrong direction for three days.

**Solution:** Come back and take a look occasionally.

- Take a look at the task list, how is the progress?
- Take a look at the output. Are there any deviations?
- If something is wrong, correct it promptly

**Suggestion:** Check back every hour. AI works quickly, and the probability of deviation is not low.

### ❌ Pitfall 5: Let it change dangerous operations without approval

**Symptoms:** You ask AI to refactor the code, and it directly deletes the database in the production environment.

**Solution:** For dangerous operations, approval must be enabled:

```
创建一个架构师来重构认证模块。
在动手之前必须把计划给我看，我同意了才能开始。
```

**What to look for during approval:**
- What files does it need to change?
- What data does it delete?
- Is there a backup plan?

If something goes wrong, call back.

---

## My real usage experience

After using it for a week, here are my thoughts:

### useful place

**1. Really fast**
- A project that used to take two days can now have an acceptable version in one afternoon.
- After having a meal at noon, the team has advanced the main branch for one round.

**2. Multiple viewing angles**
- Three members look at a question
- There is always an angle that can reveal something you didn’t expect
- I often find boundaries that I would have missed on my own.

**3. Not tiring the brain**
- It used to take a long time to think about a complex problem
- Teams can now make assumptions and refutations first
- You can focus on acceptance and choice

**4. High quality**
- Security experts identify 3 potential vulnerabilities
- UX designers suggest 5 improvements
- These are things that I can't even think of by myself.

### Things to note ⚠️

**1. Fee token**
- Three members working at the same time
- The consumption is more than three times that of working alone
- Costs need to be anticipated in advance

**2. Need to coordinate**
- You have to take a look from time to time
- Don't let them let themselves go
- You can’t just be a hands-off shopkeeper

**3. Suitable for complex tasks**
- A simple task is to use this cannon to kill mosquitoes.
- Don't ask a group of people to do something that can be done by one person.

### My experience using it

|Task type|Do you want to use Agent Teams?|reason|
|---------|------------------|------|
|Write the complete project|✅ Use|Requires front-end and back-end + testing|
|Check information and do research|✅ Use|Check from multiple angles simultaneously|
|debug complex issues|✅ Use|Multiple hypothesis testing|
|write an article|❌ No need|Just write it with an AI|
|Fix a small bug|❌ No need|Done in minutes|
|Write a simple script|❌ No need|No need|

---

## Compare it with other similar functions

### vs Subagents

|characteristic| Subagents | Agent Teams |
|------|-----------|------------|
|communication method|Report back after finishing the work|Members can also communicate with each other|
|independence|like a tool|like a colleague|
|Applicable scenarios|Simple research|complex collaboration|
|cost|lower|higher|

### vs multiple independent Claude windows

|characteristic|multiple windows| Agent Teams |
|------|---------|------------|
|coordination|You coordinate|System automatic coordination|
|shared|No shared context|Share task list|
|efficiency|You have to switch back and forth|simultaneously|

**Simply put:** Agent Teams solves the problem of "opening a few more windows and getting busy".

---

## To sum up

Agent Teams, to put it bluntly, is: **break down a complex task to multiple AI members to advance in parallel, and then you make the final acceptance. **

### ✅Suitable scenarios:
- Complex projects (requiring multiple modules in parallel)
- Multi-directional research (requires multiple perspectives)
- Parallel development (front-end and back-end development at the same time)
- Multiple hypothesis verification (when debugging)

### ❌ Unsuitable scenarios:
- Simple tasks (can be done by one person)
- Single file modification (easy to conflict)
- Duplicate work (unnecessary)

### ⚠️ Notes:
1. Tasks should be divided well, neither too detailed nor too broad.
2. Don’t let multiple AIs change the same file
3. Come back often and don’t let it go completely
4. Remember to get approval for dangerous operations

> **Finally, let me be honest:** This is not for you to be a hands-off shopkeeper. You are still the project manager, but now you can split the exploration, implementation, and verification among multiple members. It’s still up to you how to break down tasks, how to control risks, and how to perform acceptance checks.

---

## Questions you may want to ask

**Q: Do I need to pay? **
A: The function itself is free, but multiple AIs working at the same time will consume more tokens. See Claude's billing documentation for details.

**Q: How many AIs can be called at most? **
A: There is no clear limit, but it is recommended to limit it to 3-5. Too much coordination can be costly.

**Q: Can members see each other’s work? **
A: You can see the task list, but the context will not be automatically synchronized. They need to actively communicate.

**Q: Can I cancel my order? **
A: You can shut down a member or disband the entire team at any time.

---

**Reference Document:**
- [Claude Agent Teams official document](https://code.claude.com/docs/en/agent-teams)
- [Subagents Documentation](https://code.claude.com/docs/en/sub-agents)

---

I will now think of Agent Teams as a parallel tool suitable for complex tasks, rather than the catch-all mode that is turned on by default. When the task is large enough, the division of labor is clear enough, and the acceptance criteria can be clearly stated, it is valuable; when the task is small or the files are highly overlapping, a single session is more stable.

**Release date:** 2026-02-19
**Tags:** #Claude #AIASSISTANT #Agent Teams #EFFICIENCY TOOL #TUTORIAL #Multi-threadedAI
