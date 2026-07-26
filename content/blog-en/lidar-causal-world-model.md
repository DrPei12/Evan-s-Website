# The Next Step for LiDAR World Models: Temporal, Causal, and Intervenable Prediction

I am writing this because many discussions of LiDAR world models still stop at "can point clouds be completed?" This issue is of course important, but if you put it into autonomous driving and robots, I am more concerned about another thing: whether the system can understand why future observations are generated in this way.

This is a bit similar to my usual feeling when looking at agent systems: it is not enough to just look at the current input. The real difficulty is how the state evolves, how actions change the next step, and how the system knows that what it sees is only part of the world. LiDAR has a similar problem. Point cloud is not the world itself, but the observation traces left by sensors, occlusion, motion and time.

So I would like to think of this more as a set of research questions rather than a paper review: how LiDAR prediction can move from "completing the current missing point cloud" to a world model where continuous time series, causal intervention, sensor physics and counterfactual evaluation are connected.

## I will remember these questions first

- What this article discusses is not "completing the missing point cloud in a single frame", but **LiDAR-native causal world model**: the model needs to understand how the world evolves, how sensors observe, and how actions change future visibility.
- The keywords that deserve more attention are **temporal forecasting, occupation/scene flow, intervention, counterfactual evaluation, sensor physics**, not just masked point modeling.
- For autonomous driving and robots, a truly valuable world model should be able to answer "how future observations and risks will change if occlusion is released, weather changes, hardware is replaced, or the vehicle's actions change."
- The entry point that can be implemented in the short term is not to build a general causal large model at a time, but to first do occlusion risk prediction, action condition prediction, sensor mechanism modeling and paired counterfactual benchmarks.

## Quote: The future is not the occluded current frame

When discussing LiDAR prediction, the most common misunderstanding is to understand it as "filling in the missing points." This understanding is not completely wrong, because the point cloud is indeed sparse, and occlusion does cause local incompleteness. Self-supervised methods such as Point-BERT, Point-MAE, and BEV-MAE often learn three-dimensional representations through occlusion reconstruction, local completion, or token prediction. They address an important problem: how models learn spatial structure from incomplete current observations.

But that's not the main thread I'm most concerned with here.

LiDAR causal prediction, which I care about, is closer to the "world model" problem. It does not restore one or several incomplete objects at a single moment, nor does it only complete the occluded surface based on the current frame. Instead, it is based on LiDAR native observations over a period of time, combined with the vehicle's own motion, the interaction of surrounding agents, road structure, occlusion changes, and sensor mechanisms, to predict the possible three-dimensional world state in the next period.

In other words, the key question is not “what points are missing from this object right now?” but “how will the world change next, and why LiDAR will or won’t see certain things in the future?”

This distinction is very important. Single frame completion mainly cares about spatial integrity; temporal causal prediction cares about world evolution. The former can infer missing geometry in a static fragment, while the latter must deal with dynamic scenes, temporal dependencies, action consequences, occlusion release, sensor changes and counterfactual problems. For example:

- If the vehicle in front drives away, will pedestrians appear in the originally blocked area?
- If the self-vehicle shifts a little to the left, how will the LiDAR visible area change in the future?
- Should the model uncertainty increase if the weather changes from sunny to foggy?
- Should the predictions remain stable if a vehicle that seems relevant but does not affect the target behavior is removed?
- If you switch to LiDAR with a different number of lines or scanning modes, will the scene understanding still be consistent?

These questions cannot be fully answered by single-moment occlusion completion. They require models that simultaneously understand how the world changes and how sensors observe the world. This is why the LiDAR causal temporal world model is worth revisiting.

## Problem background: What is this direction really trying to solve?

LiDAR, or laser radar, obtains three-dimensional geometric information of the surrounding environment by emitting laser beams and receiving echoes. In autonomous driving and robotic systems, the value of LiDAR lies in providing relatively accurate cues of distance, shape, and spatial structure. But LiDAR data is not a complete replica of the real world. It's just the result of the world being viewed in a certain scanning way.

![Austin Texas LiDAR point cloud of Highway 183](/images/blog/lidar-causal-world-model/austin-texas-lidar-point-cloud-highway-183.png)

*Point cloud is not the "world itself", but the observation traces caused by the joint action of sensors, viewing angles, occlusions and sampling mechanisms. Image source: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Austin_Texas_LiDAR_Point_Cloud_(Highway_183).png), Rebecca equator, CC BY-SA 4.0. *

The same real scene will produce different point clouds under different LiDAR hardware, different weather, different vehicle postures, and different occlusion relationships. The absence of points in an area does not necessarily mean that there are no objects there; it may be blocked by the vehicle in front, the scanning beam may not be covered, the echo may be attenuated by rain and fog, or the long-distance sampling density may be too low. If a model only learns "what point clouds looked like in the past and what point clouds usually look like in the future," it is possible to mix these mechanisms together.

Therefore, LiDAR causal time series prediction really needs to solve three levels of problems.

First, how the state of the world evolves over time. The intentions of vehicles, pedestrians, bicycles, road boundaries, traffic rules, map constraints, and other agents collectively determine future scenarios. The prediction object here is not the missing surface of a single object, but the dynamic three-dimensional environment of the next period.

Second, how LiDAR observations are generated by world states. The number of sensor lines, scanning order, installation location, echo intensity, noise, weather medium, and occlusion relationship will all affect the final point cloud. Models must not only predict the world, but also understand why certain world states are observed and others are not.

Third, how actions change future observations. Self-driving vehicles are not fixed cameras, but moving subjects. The vehicle's acceleration, deceleration, lane change, and steering will all change the visible area in the future and also change the potential risk exposure. A truly useful world model cannot just passively extrapolate to the next frame, but should also be able to answer "what would you see if you took another action and how would the risks change?"

This is what this article calls "causal time series prediction": it does not attach the concept of causality to the point cloud completion task, but advances the LiDAR prediction task from "observing the future" to "understanding the generation mechanism behind future observations."

![LiDAR causal sequential world model architecture diagram](/images/blog/lidar-causal-world-model/causal-lidar-world-model-architecture-labeled-en.svg)

*A more useful LiDAR world model requires separate modeling of observational inputs, intervening variables, world dynamics, sensor observation mechanisms, and counterfactual safety verification. *

## Why it’s worth revisiting now

This direction is worth discussing now, not because “causality” has suddenly become a new word, but because several technical and practical conditions are converging.

First, LiDAR representation learning has moved from early point cloud encoding to large-scale models. PointNet solves the problem of point set disorder, VoxelNet and PointPillars make 3D detection engineering efficient, and methods such as Point Transformer V3 further illustrate the importance of scale and efficient serialization for point cloud learning. These efforts make it possible to process large-scale LiDAR data.

Secondly, self-supervised pre-training reduces labeling dependence. Studies such as Point-BERT, Point-MAE, MAELi, BEV-MAE, LidarCLIP, LargeAD, AD-L-JEPA, etc. have shown that models can learn general capabilities from large amounts of unlabeled point clouds, cross-modal data, or predictive representations. This provides a basis for building longer-term, more dynamic LiDAR models.

Third, autonomous driving research is shifting from detection and segmentation to world models. OCF, UnO, DIO, TREND, ViDAR and other work have pushed the research focus from "what is there now" to "how three-dimensional space will change in the future." This is closer to the actual needs of autonomous driving, because the vehicle needs to plan for the future instead of just describing the current frame.

Fourth, generative simulation and industrial world models are maturing. Methods such as RangeLDM and LidarDM try to generate more realistic and continuous LiDAR sequences; industry data such as Waymo World Model and NVIDIA Cosmos also show that multi-modal world models are entering the simulation and verification context. While these industry claims need to be separated from reproducible evidence, they at least illustrate that models of the world are no longer purely academic assumptions.

Fifth, security verification puts forward higher requirements for "average performance". Autonomous driving systems cannot rely solely on test set average metrics. Safety frameworks such as SOTIF, UL 4600, etc. emphasize demonstrable evidence of safety. Just because a model performs well in common scenarios, doesn't mean it will remain reliable through occlusions, severe weather, sensor replacement, and long-tail events.

Together, these trends are driving a new question: Now that LiDAR world models can predict future occupancy or generate temporal point clouds, should the next step be to equip them with intervention and counterfactual capabilities? That is, it must answer not only "what will happen in the future generally" but also "what will happen in the future if a certain factor changes".

## Where has existing research gone?

![Autonomous shuttle equipped with LiDAR sensors](/images/blog/lidar-causal-world-model/velodyne-lidar-autonomous-shuttle.jpg)

*LiDAR in autonomous driving systems is not an isolated sensor but part of a closed loop of planning, prediction and safety verification. Image source: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Velodyne_Lidar_Autonomous_Shuttle.jpg), Velodyne Lidar Inc., CC BY-SA 4.0. *

The development of LiDAR research can be roughly seen as the convergence of four clues.

The first clue is native three-dimensional representation. Early research mainly solved the problem of point cloud itself being difficult to process. Point clouds are sparse, non-uniform, irregular grids, and have no natural order. PointNet uses symmetric functions to process unordered point sets, VoxelNet uses voxelization to introduce regular structures, PointPillars uses columnar representation to balance speed and detection performance, and Point Transformer V3 emphasizes more efficient point cloud serialization and large-scale modeling. These methods improve the model's ability to handle LiDAR, but the main goal is still encoding and task performance.

The second clue is self-supervision and base models. Methods such as Point-BERT, Point-MAE, BEV-MAE, and MAELi improve transfer capabilities through occlusion modeling, reconstruction, or pre-training. Works such as LidarCLIP and LargeAD further introduce cross-modal alignment, migrating information from image, language or vision-based models to the point cloud domain. AD-L-JEPA uses predictive representation learning to avoid directly reconstructing the input. These methods lay the foundation for the LiDAR foundation model, but most of them are still learning the statistical patterns in observations and do not directly guarantee that tokens or latent states have causal meaning.

The third thread is LiDAR time series prediction and world model. The self-supervised point cloud prediction work of Mersch et al. has used historical range image sequences for future point cloud prediction. OCF unifies occupancy completion and forecasting. UnO learns continuous four-dimensional spatiotemporal occupancy fields from unlabeled LiDAR. DIO introduces a decomposable implicit occupancy-flow world model. TREND uses neural field temporal rendering for LiDAR temporal forecasting. ViDAR predicts future point clouds from visual history, using point cloud forecasting as a pre-training task for the autonomous driving world model. The research object here has obviously shifted from single frame completion to future state prediction.

The fourth clue is causal representation and counterfactual evaluation. Scholkopf et al.’s discussion on causal representation learning pointed out that recovering causal variables from high-dimensional observations is the key to achieving robust generalization in machine learning. IRM attempts to learn invariant predictors from multiple environments. CausalAgents introduces causal agents annotation in motion prediction, tests the model robustness by deleting non-causal agents, and finds that non-causal perturbations can also significantly change prediction indicators. This result reminds us that the model may rely on correlations that it should not rely on.

But there are still obvious gaps. LiDAR world models mostly focus on predicting future observations or occupancy, but have not systematically dealt with intervention issues; causal research is mostly on the trajectory and agent levels, and has not yet penetrated into the LiDAR native observation layer; generative LiDAR focuses more on realism and timing consistency, and has not yet fully evaluated counterfactual consistency. In other words, existing research already has the components of "time series prediction", "world model", "generative simulation" and "causal evaluation" respectively, but they have not yet formed a complete LiDAR native causal time series prediction framework.

## Key differences between single-frame completion and temporal causal prediction

In order to avoid confusion among the main lines, it is necessary to clearly distinguish between the two types of problems.

The first category is single frame or partial completion problems. It usually faces an incomplete point cloud at the current moment, and the goal is to fill in the missing parts or let the model learn a better representation through occlusion reconstruction. Methods such as Point-BERT and Point-MAE are representatives of this category. They can help models understand local geometric structures and can also serve as pre-training tasks for downstream detection and segmentation.

The second category is temporal causal prediction problems. It faces a period of continuous observation, and the goal is to predict the state of the world in the next period and future LiDAR observations. It cares about object motion, agent interaction, occlusion release, perspective changes, sensor mechanisms and self-vehicle actions. It doesn’t just ask “where are the missing points” but “why do these points appear or don’t appear in the future?”

The differences between the two are reflected in at least five aspects.

First, the time dimension is different. Single frame completion mainly deals with the spatial incompleteness of the current moment; temporal prediction must model the dynamic relationship between the past, present and future.

Second, the prediction objects are different. Single-frame completion predicts local geometry; temporal world models predict future occupancy, scene flow, object interactions, visibility changes, and sensor observations.

Third, the issue of causation is different. Single-frame completion does not need to answer the intervention question; causal timing prediction must consider "what would happen if vehicle motion changes, occlusions are removed, weather changes, or sensors are replaced."

Fourth, the evaluation standards are different. Completion tasks can be evaluated with reconstruction error, Chamfer distance, or local geometric quality; causal temporal models require interventional consistency, counterfactual fidelity, uncertainty coverage under intervention, and safety-related metrics.

Fifth, the actual uses are different. The completion method mainly improves the performance of representation and perception tasks; causal timing prediction more directly serves planning, safety verification, closed-loop simulation and long-tail risk assessment.

Therefore, this article does not deny the importance of Point-BERT/MAE-style research. They are part of basic representation learning. However, if the research goal is the LiDAR causal world model for the next period, then single-frame occlusion completion can only be used as an auxiliary, but not as the main line.

## The basic logic of mainstream technology paths

The current technical paths related to LiDAR causal temporal world models can be roughly divided into five categories.

The first category is efficient LiDAR encoding. Points, voxels, cylinders, range-view, BEV and Transformer all solve the problem of how to represent sparse three-dimensional data. They are a necessary foundation because without reliable encoding, there is no time series prediction. But such methods themselves typically do not distinguish between world states and sensor mechanisms.

The second category is self-supervised temporal pre-training. Temporal pre-training is closer to the world model than single-frame reconstruction because it requires the model to predict future structures using historical observations. The importance of directions such as AD-L-JEPA, TREND, and ViDAR is that they no longer only restore the current missing patch, but allow the model to learn the spatial evolution rules across time. However, if the training goal is still to predict the observation distribution, the model may still learn non-causal correlations.

The third category is the four-dimensional occupancy and scene flow world model. They extend space occupation from three dimensions to the time dimension, trying to represent which places will be occupied in the future, which areas will move, and which structures will remain stable. This route is closest to the main line of LiDAR timing predictions. Its limitation is that most current methods do not yet take intervening variables as the core of the model.

The fourth category is controlled generation and simulation. Generative LiDAR models can produce future sequences, rare scenarios, or observations under a variety of conditions. They have great potential for counterfactual evaluation because it is difficult to repeat the same scenario and change only one factor in the real world. However, the generative model must move from "looking real" to "consistent mechanism after intervention", otherwise it can only be used as a data enhancement tool and will be difficult to undertake security verification tasks.

The fifth category is causal representation and counterfactual evaluation. It focuses on whether the model learns stabilizing mechanisms, rather than just exploiting incidental correlation patterns in the data set. It requires multi-environment data, explicit intervention, structural priors, or paired counterfactual benchmarks. For LiDAR, this route is the most difficult, but it is also the most able to push the world model in the direction of safe and trustworthy predictions.

## Why is this direction still difficult?

The difficulty in LiDAR causal time series prediction is not a simple problem of model capacity.

First, world state and observation state are difficult to separate. Real-world vehicles, pedestrians, and road structures are one thing; the points LiDAR ultimately picks up are another. The model sees the latter, but needs to infer the former. If we do not distinguish between the two, we may regard sensor defects as world properties.

Second, occlusion is a dynamic causal mechanism rather than a static absence. Whether the occluded area is dangerous depends on the movement of the occluder, changes in the vehicle's perspective, historical trajectories and environmental structure. A local completion model may be able to complement part of the geometry of the blocked object, but it cannot answer whether the occlusion will be lifted next second, whether the hidden object will enter the road, or whether the model should improve the risk estimate.

Third, agent interactions are causally selective. Not all vehicles in the scene will affect the target behavior. Some vehicles are merely background dependencies, and some truly change the target agent's decision-making. CausalAgents already account for this problem at the trajectory layer, but at the raw LiDAR layer the model must also handle both perceptual uncertainty and interactive judgment.

Fourth, changes in sensor mechanism can create spurious correlations. Different hardware, weather, reflective materials, and scanning beam modes may change the point cloud distribution. If a model binds a certain hardware mode to a certain scene structure in the training set, it will fail across devices or in bad weather.

Fifth, counterfactual data are difficult to obtain. Real logs only record one path that actually occurred. We know what the vehicle will see if it takes one action, but not what it will see if it takes another action. Constructing counterfactuals requires simulation, digital twins, multi-sensor comparisons, or special acquisition designs, and these methods all have cost and authenticity issues.

Sixth, the evaluation indicators are insufficient. Traditional point cloud prediction, occupation, detection, segmentation, and generation indicators each have value, but they are difficult to determine whether the model is causally correct. A model may be good at average mIoU but overconfident in sensor replacement or occlusion release scenarios. For safety systems, this error is of greater concern than the ordinary average error.

## Which research paths might simply duplicate existing work?

A common risk of duplication in this direction is to package single-frame completion research into world models. Occlusion reconstruction, masked point modeling, and local geometry recovery are certainly valuable, but without temporal relationships, action conditions, interaction relationships, and future predictions, it is still primarily a representation learning task rather than a causal temporal world model.

The second risk is to package ordinary future point cloud predictions into causal predictions. Predicting the next frame of point cloud or the next segment of occupancy only shows that the model has learned the temporal correlation. Only if the model can maintain mechanistic consistency under explicit intervention, or can explain which factors lead to predicted changes, will it get closer to the question of causation.

The third risk is to regard enhanced robustness as causal invariance. Weather enhancement, noise disturbance, and cross-domain training may improve the OOD index, but if the scene causal characteristics and sensor mechanism characteristics are not distinguished, it cannot mean that the model truly understands the source of the change.

The fourth risk is to regard generating a sense of reality as counterfactual correctness. A LiDAR generative model can generate sequences that look reasonable, but are wrong about how the hidden area should change when an occlusion is removed. Causal assessment requires pairs of scenarios, explicit interventions, and mechanistic consistency, not just photorealism scores.

The fifth risk is to only discuss cause and effect at the trajectory level but ignore the original observation level. Trajectory data has typically been detected, tracked, and cleaned, whereas raw LiDAR contains more uncertainty. True LiDAR-native causal prediction must handle the entire link from raw observations to world states to future predictions.

To judge whether a direction has new knowledge, we should not only look at whether the model architecture has been changed or the indicators have been improved, but whether it answers new questions: whether it links future predictions and interventions, whether it explains the sensor mechanism, whether it can be verified under counterfactual conditions, and whether it reveals failure modes that cannot be exposed by average indicators.

## Directions worthy of more attention

### 1. Interventionable LiDAR causal world model

This is the direction closest to the main line. Its goal is not to complete the current frame, but to learn a temporal model that simultaneously describes the evolution of the world and the LiDAR observation mechanism. The model needs to predict the occupancy, scene flow, visibility and future point clouds in the next period based on historical LiDAR sequences, and can maintain a reasonable response when the agent is deleted, the weather changes, the sensor is replaced, or the self-vehicle action changes.

Its relationship to work such as UnO, DIO, TREND, AD-L-JEPA, etc. is that it inherits its temporal world model capabilities, but further introduces intervening variables and counterfactual evaluation. Its theoretical value lies in distinguishing between "world causal dynamics" and "sensor observation causal mechanisms". Its application value lies in service closed-loop planning, simulation verification and safety analysis.

The main risk is identifiability. From ordinary logs alone, it is difficult to know whether the model has learned a stable causal mechanism or a common correlation in the data set. This route therefore requires multi-environmental data, high-fidelity simulations, clear intervention protocols, and strong baseline comparisons.

### 2. LiDAR future prediction under action conditions

Self-driving vehicles are not passive observers. Its movements will change what can be seen in the future. Action condition LiDAR models are concerned with how future LiDAR observations and risk exposures might change if the vehicle takes different actions.

This route connects LiDAR world models with active perception and closed-loop planning. It is suitable for handling blocked intersections, merging, low-speed interactions and complex urban roads. The key is not only to predict external agent movements, but also to predict visibility changes caused by self-vehicle actions.

The main limitation is that offline logs can only provide actual execution actions. The results of actions not taken require simulation or off-policy evaluation, which introduces bias. A more feasible approach in the short term is to first verify action ranking in simulation or data-driven simulator, and then gradually enter real log verification.

### 3. Occlusion as a temporal causality missing mechanism

Occlusions should not be viewed only as a single-frame completion problem. More importantly, it is a causal missing mechanism that changes over time. Why an area is invisible, whether it will become visible in the future, and what may happen after it becomes visible, these are the concerns of security prediction.

This route can start from ray-level visibility, free-space evidence, multi-frame accumulation, occlusion boundaries and self-vehicle motion to predict hidden occupancy and future emergence probability. It is suitable for autonomous driving safety scenarios because many long-tail risks come from objects that are "unseen now, but will appear soon".

Its advantage is that the boundaries are relatively clear, and data and tasks can be constructed in stages. The risk is that the true value of the real hidden object is difficult to obtain, and the accumulation of multiple frames is not always reliable. But it may be a more realistic entry point than a grand causal world model.

### 4. Sensor physical invariance across hardware and weather

One of the practical problems faced by mass production systems is that sensors and environments always change. LiDAR with different line numbers, different installation positions, rain, fog and snow scattering, range noise, intensity changes, and multi-echo mechanisms will all affect point clouds. The model must distinguish which changes come from the world and which changes come from the sensor.

Rather than simply doing corruption robustness, this route treats sensor mechanisms as intervenable factors. An ideal model should be stable on scene causal variables while remaining sensitive to weather and hardware changes in observation uncertainties.

It has high value for industrial implementation because sensor replacement, cross-city deployment and severe weather verification all require this capability. Limitations are that public datasets often lack complete hardware metadata and weather tags, and simulated sensor physics is not easily accurate.

### 5. Pairwise Counterfactual LiDAR Benchmarks

Without public comment, causal temporal LiDAR models can easily turn into conceptual discussions. A valuable benchmark should construct factual and multiple do-intervention versions of the same real scene, such as deleting vehicles, moving occlusions, changing weather, replacing beam patterns, changing self-vehicle actions, and provide intervention labels and evaluation indicators.

The goal of such benchmarks is not to generate more samples, but to allow the counterfactual capabilities of models to be compared. It can reveal which models perform well on common predictors but fail with interventions.

Difficulties are cost, simulation fidelity, data permissions, and security claim boundaries. A safer path is to first release a small-scale, high-quality, real residual calibration benchmark, rather than pursuing a large scale at the beginning.

### 6. Uncertainty and safety calibration under intervention

A time series prediction model not only predicts the future, but also knows when not to be confident. Especially under occlusions, long tails, bad weather, sensor changes, and non-causal perturbations, ordinary confidence may fail.

Causal uncertainty research can split uncertainty into observation noise, world multi-modality, sensor mechanism uncertainty and causal structure uncertainty, and evaluate whether coverage still holds under intervention. This route is suitable in conjunction with SOTIF and safety cases because it provides evidence of risk management that is closer than average performance.

The limitation is that the uncertainty decomposition itself may not be identifiable and the conservative intervals under strong distribution shifts may be too wide. It is more suitable as a safety auxiliary indicator rather than solely responsible for safety assurance.

## From scientific research to practical application: Implementation is not just an engineering issue

The most direct application of the LiDAR causal temporal world model is autonomous driving and mobile robots. It helps the system handle occlusion risk, cross-sensor deployment, severe weather, long-tail scenarios, closed-loop simulation and action selection. Scenarios such as ports, mining areas, warehousing, unmanned distribution, and road inspections will also encounter incomplete observations and environmental changes.

But there is still a long way to go from research results to practical applications. Technical feasibility does not mean that the product is feasible, and experimental effectiveness does not mean that it is reliable in the real world.

First, data conditions are the limiting factor. Real intervention data are scarce, and beam id, intensity, multiple echoes, accurate timestamps, weather, and installation parameters in public datasets are often incomplete. Without these fields, sensor mechanism modeling tends to remain at the level of assumptions.

Secondly, simulation verification has a dual nature. Simulation can provide counterfactual and long-tail scenarios, but the simulation itself can also deviate from real sensors. It is risky to directly regard simulation results as safety evidence. A more credible path is to combine virtual and real and calibrate with real residuals.

Third, system integration is not simple. Autonomous driving systems are typically maintained by perception, prediction, planning, simulation, and safety teams. If a causal model cannot provide clear interfaces, auditable metrics, and stable reasoning costs, it will be difficult to enter production systems.

Fourth, safety claims must be made with caution. Even if a model performs well in some intervention tests, it cannot claim to cover all long-tail risks. Causal models can help uncover failure modes and enhance evidence for justification, but are not a substitute for complete system safety engineering.

Therefore, what is more likely to be implemented in the short term is not a complete general causal world model, but several modules with clear boundaries: occlusion risk prediction, sensor mechanism invariance, uncertainty calibration under intervention, small-scale counterfactual evaluation and action condition prediction for closed-loop simulation.

## Issues worth observing in the next 3-5 years

First, whether the LiDAR world model will truly move from observation prediction to intervention prediction. Key metrics going forward should not be just prediction error, but should include intervention consistency and counterfactual fidelity.

Second, whether the temporal occlusion mechanism can form a standard task. Occlusions are not local deletions in the current frame, but a significant source of future risk. If reproducible visibility and hidden occupancy evaluations can be established, it will push the field closer to security requirements.

Third, the action conditions predict whether it can enter closed-loop planning. If a model can predict future visibility and risk changes caused by different self-vehicle actions, it will move closer from the perception model to the decision-making model.

Fourth, whether sensor physics will become part of the foundation model. If the future LiDAR basic model ignores beam pattern, intensity, multi-echo and weather mechanisms, it may be difficult to achieve cross-hardware generalization.

Fifth, whether the public benchmark will incorporate paired counterfactual design. Without paired counterfactual data, causal capabilities are difficult to seriously compare. Small-scale but high-quality benchmarks may be more valuable for research than large-scale general data.

Sixth, whether security verification will absorb causal uncertainty indicators. Average metrics are insufficient to support safety arguments for complex systems, and coverage, unsafe overconfidence rate, and risk-coverage curve under intervention may become important supplements.

## Conclusion: The main line should be the sequential world model, not single-frame completion

The core of LiDAR causal prediction is not to let the model fill in the missing parts at a single moment like Point-BERT or MAE. Those methods are valuable, but they mainly serve representation learning and spatial completion. The main line worth discussing is the LiDAR-native causal world model for the next period: the model is based on historical observations to understand how the world evolves, how sensors observe, how occlusion changes, and how actions change the future, and can be tested under intervention and counterfactual conditions.

The difficulty in this direction is not to simply increase the size of the model, nor to add "causality" as a new loss term to the existing network. The real challenge is to redefine the prediction task and evaluation system: from "whether the future point cloud resembles the real point cloud" to "whether the model understands the mechanism behind future observations."

In the short term, the lack of occlusion temporal causality, action condition LiDAR prediction, sensor physical invariance, paired counterfactual benchmarks and uncertainty calibration under intervention are more realistic and research-worthy entry points. In the long term, if these issues can be gradually connected, it is possible for the LiDAR world model to move from a high-performance prediction tool to a causal time series model that can support safety demonstrations and real deployment.

## Summary of core ideas

1. The main line of this article is not Point-BERT/MAE-style single-frame occlusion completion, but LiDAR world state prediction in the next period based on temporal relationships and causal relationships.
2. Single-frame completion focuses on whether the current spatial structure is complete; causal timing prediction focuses on how the future world will evolve and why future observations are generated.
3. The LiDAR world model needs to distinguish world states, sensor mechanisms, occlusion mechanisms and vehicle actions, otherwise it is easy to mistake observation correlation for causality.
4. Existing work such as UnO, DIO, TREND, AD-L-JEPA, etc. have promoted temporal world models, but most of them have not yet taken intervention and counterfactual evaluation as core goals.
5. Occlusion should be understood as a dynamic causal missing mechanism, not just a completion problem of missing point clouds in the current frame.
6. If generative LiDAR and simulation models are to serve security verification, they need to move from photorealistic evaluation to paired counterfactual and mechanism consistency evaluation.
7. Deployment across hardware, weather, and cities requires models to understand sensor physics rather than relying on data augmentation alone to achieve superficial robustness.
8. More important metrics in the future include intervention consistency, counterfactual fidelity, sensor mechanism invariance, and uncertainty coverage under intervention.

## Questions for further discussion

1. How to define the minimum verifiable task of LiDAR causal world model instead of pursuing an overly ambitious general model at the beginning?
2. After occlusion changes from "single frame completion problem" to "timing causality missing problem", how should the evaluation index be designed?
3. How can LiDAR world models make reliable counterfactual predictions when self-vehicle actions change future visibility?
4. Which representations are truly stable scene factors under different LiDAR hardware, weather, and installation methods?
5. Which intervention types should the paired counterfactual LiDAR benchmark prioritize covering: agent deletion, occlusion movement, weather changes, sensor replacement, or ego action?
6. How can generative LiDAR simulations be combined with real residual calibration to become a trusted assessment rather than a new source of bias?
7. Can uncertainty calibration under intervention become part of the safety case for autonomous driving?
8. Is it possible that the tokens of the LiDAR foundation model have causal semantics, or will they simply become more efficient statistical compression units?

## Information and further reading

- [Waymo Open Dataset: Perception Dataset](https://waymo.com/open/data/perception/): Representative public data for understanding autonomous driving LiDAR, range image, object assets, and multi-sensor data structures.
- [Point-BERT: Pre-training 3D Point Cloud Transformers with Masked Point Modeling](https://arxiv.org/abs/2111.14819): Representative work on point cloud masked point modeling.
- [Masked Autoencoders for Point Cloud Self-supervised Learning](https://arxiv.org/abs/2203.06604): Basic paper on the Point-MAE route.
- [UnO: Unsupervised Occupancy Fields for Perception and Forecasting](https://arxiv.org/abs/2406.08691): Self-supervised learning of world model orientations for continuous 4D occupancy fields from LiDAR.
- [TREND: Unsupervised 3D Representation Learning via Temporal Forecasting for LiDAR Perception](https://arxiv.org/abs/2412.03054): Using temporal forecasting as a recent route for LiDAR representation learning.
- [ViDAR: Visual Point Cloud Forecasting](https://arxiv.org/abs/2312.17655): Use future point cloud prediction as a pre-training task for the autonomous driving world model.
- [DIO: Decomposable Implicit 4D Occupancy-Flow World Model](https://waabi.ai/research/dio): Decomposable world model for 4D occupancy-flow.
- [CausalAgents: A Robustness Benchmark for Motion Forecasting Using Causal Relationships](https://openreview.net/forum?id=9WdB5yVICCA): A benchmark that examines the robustness of motion prediction from the perspective of causal agents.

## Image source and license

Two images used in this article are from Wikimedia Commons: Austin Texas LiDAR Point Cloud (Highway 183) and Velodyne Lidar Autonomous Shuttle. The images only use the public preview size and have not been edited for content; the original images are licensed under CC BY-SA 4.0. For specific author and license information, please see the text caption link.
