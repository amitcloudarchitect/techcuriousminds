AI & Machine Learning Foundations|AI Engineer|Beginner|Percentages and basic division|Evaluate a ticket triage model against the cost of missed emergencies and unnecessary escalations.
# When accuracy hides risk|Google • Classification metrics|https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall
## Count decisions before choosing a metric
A support team receives 100 tickets. Five are genuine emergencies. A classifier labels every ticket routine. It gets 95 decisions right yet misses every emergency. Accuracy divides correct predictions by all predictions. When one label dominates, the majority can hide a failure on the class people care about.

Define an emergency as positive. A true positive is an emergency flagged by the system. A false positive is a routine ticket flagged in error. A false negative is a missed emergency. A true negative is a routine ticket left alone. True and false describe correctness. Positive and negative describe the predicted label.

A replacement model raises ten alerts. Human reviewers confirm four emergencies among them. Fill in the counts. Four true positives leave six false positives. Five real emergencies minus four found leaves one false negative. Of the 95 routine cases six are escalated, leaving 89 true negatives. Add the four cells to recover 100.

Accuracy has fallen to 93 percent. The team now catches four emergencies that the earlier system missed. Before rejecting the lower score, ask how much an unnecessary review costs compared with a delayed emergency. Keep a record of how labels were confirmed. A model evaluated only on tickets it escalated would leave its own misses invisible.
> Actual urgent: 4 flagged + 1 missed     Routine: 6 flagged + 89 clear
## Precision and recall — choose the denominator
An incident manager asks what fraction of emergencies the system finds. Start from all confirmed emergencies. Four of five were flagged, giving recall of 80 percent. A reviewer asks how many alerts are worth investigating. Start from the ten alerts. Four are genuine, giving precision of 40 percent. Both answers describe the same predictions.

Test the distinction with a policy that flags everything. It recovers all five emergencies, so recall reaches 100 percent. Precision drops to five percent and reviewers face 100 alerts. A policy that raises no alerts has zero recall here. Its precision is undefined because there are no predicted positives. Document how reporting software handles that denominator.

Translate rates into staffing. Ten alerts at six minutes each use one hour of reviewer time per batch. If only half an hour is available, the queue grows. Reporting recall without the queue delay can exaggerate operational benefit. Track time to action alongside the model metrics.
## Test a threshold change
A threshold converts a score into a decision. Suppose lowering it adds five alerts and finds the final missed emergency. The revised system has five true positives and ten false positives. Precision becomes one third. Recall reaches one. The extra four unnecessary reviews buy one recovered emergency in this batch.

Assign twenty cost units to a missed emergency and one to a false alert. The original policy costs 26 units. The revised policy costs ten. Reverse the decision if a false alert consumes scarce specialist time worth ten units and the miss still costs twenty. Now the original costs 80 and the revision costs 100. State the assumptions beside your recommendation.

Choose the threshold on validation data. Once fixed, evaluate on a separate labelled sample that reflects expected traffic. Five emergencies provide weak evidence about future performance. In a pilot, review some unflagged tickets and track how the label mix changes across shifts. A single batch cannot establish long-term safety.
? How many emergency tickets does the always-routine policy catch?|Zero|Five|It never raises an alert.
? Ten alerts contain four emergencies. Precision?|40%|80%|Divide four by ten alerts.
? Five emergencies include one miss. Recall?|80%|20%|Four of five were caught.
? What is precision with no predicted positives?|Undefined|Always 100%|The denominator is zero.
? Which data should provide the final evaluation?|Untouched test data|Repeated threshold tuning data|Tuning to the evaluation set biases the estimate.
! Reviewers cannot clear the alert queue.|Measure time per review|Report only model accuracy|Staffing requires workload information.|The team has labels only for alerts.|Sample unflagged tickets too|Assume all remaining tickets are routine|Otherwise misses stay hidden.
~ Prepare an evaluation|Define urgent|Label a representative batch|Count the four outcomes|Compare policy costs|Define the decision before estimating trade-offs.
$ Write a triage decision memo|200 tickets, 12 urgent, 20 alerts and 9 true alerts. A review takes four minutes.|Calculate precision, recall and queue cost. Propose a pilot with a stop rule.|Three emergencies went unflagged.|Precision 45%, recall 75%, 80 minutes of reviews. Pause if the agreed staffing limit is exceeded and audit unflagged cases.|Correct denominators|Explicit time budget|Pilot with independent labels
: Precision|Fraction of predicted positives that are true positives.
: Recall|Fraction of actual positives detected.
