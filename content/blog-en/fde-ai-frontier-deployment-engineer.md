# FDEs Are Booming: AI Commercialization Is Moving From Model Competition to Deployment Competition

In May 2026, Silicon Valley suddenly became very lively around a position: FDE, Forward Deployed Engineer, which can usually be translated as forward deployment engineer, front-line deployment engineer or front-line delivery engineer.

It's not an entirely new concept. Palantir has sent engineers to customer sites very early on, letting them work with government agencies, financial companies, and manufacturing companies to run complex data systems. But the background of this round of FDE craze has changed: it no longer belongs only to data platform companies, but has begun to enter the core commercialization narrative of large model companies.

Simply put, the popularity of FDE answers a slightly embarrassing question: As the models become more and more powerful, why is it still difficult for companies to actually use them?

I prefer to understand FDE as a "field engineering role with a closed loop of product feedback": it must not only be able to write prototypes, but also understand the resistance in the customer organization.

When enterprise AI fails to be implemented, it is often not because the model cannot answer, but because customer data is scattered in CRM, Feishu documents, Excel, permission systems and a bunch of old processes that no one dares to touch. The value of FDE lies in this gap: translating model capabilities into a system that can be put online, audited, and continuously used by business departments.

## The three changes I care about most

- On the surface, the FDE craze is about job demand, wages and the expansion of large factory recruitment; deep down, the last mile of enterprise AI has become the first priority.
- Citing Indeed data, Business Insider reported that the FDE job demand index rose 729% in April 2026 compared with April 2025. This shows a sharp increase in popularity, but it is an exponential measure and should not be misinterpreted as a 729% increase in the absolute number of jobs.
- The actions of OpenAI, Anthropic, and Google Cloud collectively point to a change: AI companies no longer just hand over models to customers, but begin to establish "deployment organizations" to help customers embed models into actual businesses.
- The core value of FDE is not to "understand the model", but to understand the model, software engineering, enterprise systems, user processes, security constraints and business indicators at the same time.
- This career will grow, but it won’t just take one shape. In the future, it will be divided into multiple adjacent roles such as AI FDE, LLM operation and maintenance engineer, evaluation engineer, AI platform engineer, and AI solution architect.

```mermaid
flowchart LR
  A["模型能力提升"] --> B["企业试点增加"]
  B --> C["上下文、数据、权限、流程缺口"]
  C --> D["ROI 不清或生产落地失败"]
  D --> E["FDE / 部署团队进入现场"]
  E --> F["集成、评估、安全、变更管理"]
  F --> G["可计量业务影响"]
  G --> H["可复用模式回流产品"]
  H --> E
```

## 1. Why does a job suddenly become popular?

The popularity of FDE is first reflected in the recruitment market.

[Business Insider](https://www.businessinsider.com/forward-deployed-engineer-jobs-in-demand-2026-5) quoted Indeed data as saying that in April 2026, the job demand index for Forward Deployed Engineers increased by 729% year-on-year. This type of report is easily redistributed as "the number of positions has increased by 729%", but a more accurate reading is: in the visible demand of the recruitment platform, the frequency and popularity of the FDE title have experienced an abnormal jump.

Salaries are also rising. Public positions and recruitment information show that the common salary range for FDEs is not low. OpenAI's [FDE Careers Page](https://openai.com/careers/forward-deployed-engineer-%28fde%29-nyc-new-york-city/) describes this team as one that bridges customer delivery with core platform development, emphasizing end-to-end deployment, production adoption, measurable workflow impact, and eval-driven feedback. Anthropic's [Forward Deployed AI Engineer](https://www.anthropic.com/careers/jobs/4985877008) position also places responsibilities between customer scenarios, product feedback, rapid prototyping, and production systems.

What is more critical is the organizational actions of large companies.

OpenAI announced the establishment of [The OpenAI Deployment Company](https://openai.com/index/openai-launches-the-deployment-company/) in May 2026, saying it has received more than $4 billion in funding support with the goal of helping companies redesign workflows, integrate systems, and push AI into production environments. At almost the same time, Anthropic announced the establishment of an [enterprise AI services company](https://www.anthropic.com/news/enterprise-ai-services-company) in cooperation with Blackstone, Hellman & Friedman, and Goldman Sachs, and Blackstone also issued a corresponding [press release](https://www.blackstone.com/news/press/anthropic-partners-with-blackstone-hellman-friedman-and-goldman-sachs-to-launch-enterprise-ai-services-firm/). In terms of Google Cloud, [Channel Dive](https://www.channeldive.com/news/google-cloud-forward-deployed-engineering-jobs/820176/) reported that it is expanding its forward-deployed engineering team and sending engineers directly to customer sites to promote generative AI delivery.

Taken together, the meaning of these actions is clear: AI companies are beginning to admit that selling APIs, models, and platforms to enterprises is not enough. What can really be converted into revenue and retention is not "the customer owns AI", but "a certain business process of the customer is really rewritten by AI."

## 2. What is FDE?

FDE is most easily misunderstood as one of four roles: pre-sales engineer, solution architect, implementation consultant, and full-stack engineer. It does overlap with these characters, but it's not exactly the same.

A more accurate definition is:

> FDEs are product engineers who are sent to the scene of customer problems. They translate cutting-edge technologies into business systems that can be launched online, and translate on-site feedback back into products, models, and platform roadmaps.

In AI companies, FDE jobs typically include:

- Work with customers to identify AI scenarios that are truly worth doing, rather than just chasing demos that look good.
- Sort out the customer's data sources, permissions, approval flows, legacy systems and business constraints.
- Design end-to-end architecture: model calling, RAG, tool calling, workflow orchestration, logging, monitoring, evaluation, security boundaries.
- Make prototypes quickly, but the goal is not to show off your skills, but to verify whether it can enter production as soon as possible.
- Work with customer engineering, legal, security, and business teams to promote go-live.
- Measure impact with metrics such as adoption, time saved, error rate, conversion rate, cost, responsiveness, and more.
- Feedback failure modes, demand patterns and evaluation data emerging from customer sites to the product and research teams.

This is why the words discovery, technical scoping, system design, production rollout, measurable workflow impact, and eval-driven feedback appear simultaneously in OpenAI’s job description. FDE’s job is not to “write code next to the customer” but to turn AI systems into business results within the customer’s real organizational structure.

|Role|main goal|Typical output|Differences from FDE|
| --- | --- | --- | --- |
|Pre-sales engineer|Help close the deal|Demo, technical Q&A, POC support|Usually involved before and after the contract, does not necessarily own the production results in the long term|
|Solutions Architect|Design technical solutions|Architecture diagrams, integration recommendations, migration paths|May not be directly responsible for end-to-end build and launch|
|Implementation consultant|complete delivery|Project planning, configuration, training, delivery documentation|Technical depth and product feedback closed loop are not necessarily core responsibilities|
| FDE |Turn technology into customer production value|Production system, evaluation closed loop, reusable model|Simultaneously undertake engineering, product, deployment, field feedback and business results|

To put it more bluntly: FDE is "a person who can turn an AI demo into an enterprise production system."

## 3. Why Enterprise AI Needs FDE

In the past two years, there has been a huge contrast in the AI ​​industry.

On the one hand, model capabilities are improving rapidly. Contextual windows are getting larger, multimodal capabilities are increasing, and tool invocation, code generation, agent workflows, enterprise search, and data analysis are all advancing. On the other hand, internal AI projects within enterprises often stop at pilots, demonstrations, and internal promotional materials.

[MIT NANDA’s 2025 Enterprise AI Report](https://mlq.ai/media/quarterly_decks/v0.1_State_of_AI_in_Business_2025_Report.pdf) calls this gap the “GenAI Divide.” The report examines business executives, employees and AI project cases, and one of the conclusions is that a large number of enterprise AI pilots have not produced measurable profit impact. This 95% figure is widely spread, but it needs to be viewed with caution: it is not a comprehensive statistics of all companies in the world, but a trend judgment made by MIT NANDA based on its samples and cases.

Even so, the bottleneck it points out is very real: the problem is often not in the model itself, but in the reality of the enterprise.

Difficulties in implementing enterprise AI usually include six categories:

- Missing context: The model does not know the company’s products, customers, processes, historical decisions, and implicit rules.
- Data is not available: Data is scattered in CRM, ERP, work orders, documents, emails, permission systems and local tables.
- Workflow rigidity: Instead of working in a clean interface, employees switch between multiple sets of tools.
- Unclear risk responsibilities: After AI gives recommendations, it is not clear who approves, reviews, and bears the consequences.
- Lack of metrics: The team can prove “AI is cool” but cannot prove how much it reduces costs or increases revenue.
- Organizational Resistance: When it comes to truly changing processes, departmental boundaries, job habits, and managers’ sense of control are touched upon.

Model companies are good at improving general capabilities, but what customers need is to embed general capabilities into specific organizations. Herein lies the value of FDE: they do not explain capabilities for the model, but reorganize capabilities for the customer.

This is why solutions from professional manufacturers are often more likely to succeed than those built in-house. It’s not because the customer’s internal engineers are not good, but because the implementation of AI needs to span multiple boundaries of models, data, applications, business processes and organizational changes. If a team only starts from one of the boundaries, it is easy to see the problem narrowly.

## 4. From PLG to service-driven growth

The FDE craze also shows that PLG, once the norm in Silicon Valley, is being recalibrated.

PLG is Product-Led Growth. Its ideal state is: the product is good enough, users can self-register, get started, and expand by themselves, and sales and implementation are no longer the core friction. Many successful companies in the SaaS era are built on this logic.

However, it is difficult for enterprise AI products to completely copy PLG.

The reason is not just that AI is complex, but that the value of AI often occurs in the most confusing, customized, and difficult-to-standardize places in the enterprise: customer service upgrade paths, compliance approvals, sales lead follow-up, medical documentation, financial risk control, manufacturing scheduling, internal knowledge retrieval, code reviews, IT work orders, and legal contracts. There isn't an "out of the box" button here. For AI to truly work, it must understand context, access data, transform processes, set assessments, handle failures, and build trust.

a16z also pointed out when discussing [services-led growth](https://a16z.com/services-led-growth/) that AI-native companies often need to use services to push products into customers' real workflows. Services are no longer just low-margin implementation costs, but may also become an important mechanism for product learning, market entry, and corporate contract renewal.

Therefore, the resurgence of FDE is not a simple return to traditional consulting, but a new hybrid model:

- Access customer sites with services.
- Use engineering to bring the AI ​​system online.
- Demonstrate business impact with assessments.
- Use on-site mode to feed back products.
- Reduce the cost of your next delivery with productization.

The key to the success of this path lies in whether FDE can refine "customized delivery" into reusable platform capabilities. If every customer has to do it manually from scratch, FDE will become an expensive consulting bottleneck; if on-site experience can be continuously transformed into templates, tools, evaluation sets, integrated components and product default processes, FDE will become the most important commercial learning engine for AI companies.

## 5. Why not all companies are suitable for FDE

FDE sounds cool, but it's not a panacea.

It is best suited for three types of companies.

The first category is AI companies with strong product capabilities but hugely different customer scenarios. For example, model platforms, agent platforms, enterprise knowledge systems, coding tools, and data analysis tools. They need to know how customers use AI into their processes, rather than just looking at the number of API calls.

The second category is enterprise-level software companies whose customers are willing to pay for business results. FDE is suitable for scenarios with high customer unit price, high complexity, and high trust threshold; if the product is targeted at individual users or lightweight SMBs, it may not be cost-effective to send highly paid engineers into the market.

The third category is startup companies that are in the early stages of product-market matching and require intensive learning. FDE can help the team directly contact real customer problems and upgrade "sales feedback" to "production system feedback".

But FDE also has risks.

The biggest risk is that the organization will be fragmented by customer customization. Problems at customer sites are always specific, urgent, and political. If the company doesn't have clear product boundaries, FDE can easily be forced to do a lot of one-time requirements, eventually turning the engineering team into a consulting outsourcing team.

The second risk is cost structure. Excellent FDEs are not cheap. They need to write production code, understand system architecture, be able to communicate with senior executives, handle ambiguous requirements, and be responsible for business results. If each customer requires a large number of FDEs to be stationed for a long time, the company's gross profit and expansion speed will be under pressure.

The third risk is character tearing. FDE must not only serve customers, but also protect the long-term direction of the product; it must deliver quickly while avoiding technical debt; it must help promote sales without sacrificing system quality for signing orders. Without strong product discipline and engineering culture, FDE can become a cushion for organizational conflicts rather than an amplifier of organizational capabilities.

## 6. Ng Enda’s judgment: FDE will grow, but the boundaries will change

Andrew Ng's judgment on FDE in [The Batch](https://www.deeplearning.ai/the-batch/forward-deployed-engineers-and-the-future-of-ai-engineering/) is worth referring to. He believes that FDE will be one of the important professions in the AI ​​era, but also reminds: after the model context window is expanded, tool calls are enhanced, and code generation matures, many software engineers can take on part of the deployment work.

This means that the future of FDE is not "one position eating all positions" but "the frontline capabilities of AI engineering spreading to more positions."

In the coming years, we are likely to see these roles gradually diverge:

- AI FDE: Responsible for end-to-end deployment and on-site feedback for strategic customers.
- LLM Operations Engineer: Responsible for model monitoring, cost, latency, availability, drift and version management.
- Evaluation Engineer: Responsible for building evals, red team testing, regression testing, and business metric mapping.
- AI platform engineer: Responsible for the model gateway, permissions, logs, tool invocation and deployment platform within the enterprise.
- AI Solution Architect: Responsible for cross-system architecture, data access, security design and migration path.
- AI Product Engineer: Responsible for converting live model products into reusable functions.

Therefore, FDE career prospects are strong for individuals, but it does not necessarily manifest as the same title forever. What is really valuable is that set of abilities: understanding the business in a fuzzy environment, being able to write code, designing systems, understanding model limitations, being able to go online with customers, and being able to abstract experience back into products.

## 7. To engineers: FDE is not “a chattier programmer”

If an engineer wants to move to FDE, it's not enough to just take a big model API course.

FDE's capability stack is more like a T-shaped structure. It should be broad enough horizontally to understand customers, products, sales, security, compliance, data, and business indicators; it should be deep enough vertically to be able to actually write, run, test, and repair the system.

The more important abilities include:

- Full stack engineering capabilities: Python, TypeScript, data pipeline, API, identity permissions, cloud services, log monitoring.
- LLM system capabilities: RAG, tool calling, agent workflow, structured output, prompt engineering, model selection, cost and delay optimization.
- Evaluation capabilities: offline eval, online A/B, manual review, failure case attribution, business indicator alignment.
- Enterprise integration capabilities: CRM, ERP, knowledge base, work orders, data warehouse, permission system, audit log.
- On-site communication skills: Able to break down processes with users, and communicate risks with CTO, security team, legal affairs, and business leaders.
- Product abstraction ability: Seeing reusable patterns from a customer's problem instead of just completing a demand order.

A truly excellent FDE is not "just do what the customer says", but can judge what is worth doing, what should not be done, what should be verified with manual solutions first, and what must be productized.

## 8. To businesses: Don’t treat FDE as a universal fire brigade

For enterprise customers, FDE can improve the success rate of AI projects, but only if the enterprise itself also undertakes organizational changes.

A common misunderstanding is that since the AI ​​company sends FDE, we can just throw the problem over. The reality is just the opposite. FDE can speed up implementation, but it cannot determine business priorities for enterprises, open data permissions for enterprises, and cannot bear the political costs of internal process changes for enterprises.

Before starting an FDE project, companies should ask at least five questions:

- Which business process does this AI project correspond to, rather than which flashy feature?
- What are the success indicators and can they be observed in 30 to 90 days?
- What data, permissions, systems and people must have access?
- Who is responsible for review, accountability, maintenance and changes after going online?
- After this solution is launched, will it be able to accumulate into organizational capabilities instead of being a one-time outsourcing achievement?

If these issues are not clear, no matter how strong the FDE is, it will be dragged into endless requirements meetings. The effects of FDE come from customers and suppliers working together to reimagine processes, rather than unilaterally delivering magic.

## 9. The trends of the times hidden behind the popularity of FDE

FDE is important because it exposes a larger trend in the AI ​​era: technological leadership no longer automatically equals business leadership.

In the era of mobile Internet and SaaS, a good product can expand rapidly through self-service use. In the era of enterprise AI, products are still important, but commercialization begins to rely again on people, processes, and organizational understanding. Not because technology has regressed, but because AI wants to go deeper.

Software in the past often replaced a tool. Today’s AI is more about entering into people’s judgment process, collaboration process and management process. It needs to read company documents, call internal systems, recommend sales actions, generate compliance materials, participate in code releases, and influence customer service. The deeper you go, the more inseparable it becomes from context, trust and responsibility.

This is where the FDE craze is really noteworthy. It is not that "Silicon Valley has created a new title", but that AI companies have discovered that there is a whole set of organizational engineering between cutting-edge models and corporate value.

In the next few years, the strongest AI companies may not only be the ones with the strongest models, but also the ones that are best at deploying them. They will have an on-site learning mechanism: engineers enter customer problems, find high-value workflows, build production systems, establish evaluation closed loops, and then turn reusable patterns into product capabilities.

From this perspective, the popularity of FDE is not evidence that AI automation is not strong enough, but a signal that AI automation has truly begun to enter complex reality. The closer we get to real business, the more we need someone to bridge the gap between models, systems, processes and organizations.

## 10. Final judgment

Will FDE be a career that continues to grow in the coming years? My judgment is: yes, but it will diverge.

In the short term, the demand for FDE will continue to rise because the pressure to implement enterprise AI projects is increasing, and large model companies also need to convert capabilities into revenue, retention, and cases. In the medium term, FDE will spread from a few high-end customer projects to the enterprise delivery systems of more AI-native companies. In the long run, some of FDE's capabilities will be platform-based and tool-based, and will also be absorbed by ordinary software engineers.

So a more accurate statement is not "the FDE position will always be popular", but rather:

> The AI ​​era will long-term need a type of people who can deploy cutting-edge models into real organizations and transform field experience into reusable products.

Such people may be called FDEs, or they may be called AI product engineers, AI platform engineers, solutions engineers, deployment architects, or evaluation engineers. The title will change, but the core capabilities will not.

When the industry shifts from "whose model is stronger" to "who can actually use it for customers," FDE is not just a popular profession, but an early signal of the maturity of AI commercialization.

## Sources and further reading

- Business Insider: [This AI role is in high demand as companies rush to integrate the technology into their business](https://www.businessinsider.com/forward-deployed-engineer-jobs-in-demand-2026-5)
- OpenAI: [OpenAI launches the OpenAI Deployment Company](https://openai.com/index/openai-launches-the-deployment-company/)
- OpenAI Careers: [Forward Deployed Engineer (FDE) - NYC](https://openai.com/careers/forward-deployed-engineer-%28fde%29-nyc-new-york-city/)
- Anthropic: [Anthropic partners with Blackstone, Hellman & Friedman, and Goldman Sachs to launch new enterprise AI services company](https://www.anthropic.com/news/enterprise-ai-services-company)
- Blackstone: [Anthropic Partners with Blackstone, Hellman & Friedman and Goldman Sachs to Launch Enterprise AI Services Firm](https://www.blackstone.com/news/press/anthropic-partners-with-blackstone-hellman-friedman-and-goldman-sachs-to-launch-enterprise-ai-services-firm/)
- Google Cloud coverage: [Google Cloud accelerates gen AI push with forward-deployed engineer hiring spree](https://www.channeldive.com/news/google-cloud-forward-deployed-engineering-jobs/820176/)
- MIT NANDA: [The GenAI Divide: State of AI in Business 2025](https://mlq.ai/media/quarterly_decks/v0.1_State_of_AI_in_Business_2025_Report.pdf)
- DeepLearning.AI / Andrew Ng: [Forward Deployed Engineers and the Future of AI Engineering](https://www.deeplearning.ai/the-batch/forward-deployed-engineers-and-the-future-of-ai-engineering/)
- a16z: [Services-Led Growth](https://a16z.com/services-led-growth/)
- Palantir: [A day in the life of a Palantir Forward Deployed Software Engineer](https://blog.palantir.com/a-day-in-the-life-of-a-palantir-forward-deployed-software-engineer-45ef2de257b1)

## Data caliber

|statement|This article deals with|
| --- | --- |
|“FDE demand increased 729% year-on-year”|It is quoted from the Business Insider/Indeed caliber, but it is clearly expressed as a job demand index, not as an absolute growth in the number of jobs.|
|“OpenAI launches deployment company and receives over $4 billion in support”|Quoting the official announcement from OpenAI.|
|“Anthropic joins forces with Blackstone, H&F, and Goldman Sachs to form enterprise AI services company”|Citing official announcements from Anthropic and Blackstone; capital market statements such as valuation are not included as core facts in the text.|
|“MIT NANDA says 95% of enterprise AI pilots have no measurable profit impact”|Cite the report and explain the sample boundaries, and avoid writing it as a definitive conclusion for all companies worldwide.|
|“Google Cloud interview process compressed to 2 days”|Not enough citable evidence was found, and the facts were not included in the text.|
