AWS & Azure Architecture: Resilience, Cost and Migration|Cloud Architect|Intermediate|Knowledge of one cloud. AWS in Practice or Azure in Practice is a good start|Compare both clouds, design for failure, control cost and plan a migration that you can explain and defend.|210
# Compare AWS and Azure|Azure • Azure for AWS professionals|https://learn.microsoft.com/en-us/azure/architecture/aws-professional/
## Translate services without assuming they are equal
A company runs its shop on AWS and buys a firm that uses Azure. You are asked to compare the two. A table of matching names is a useful start. Amazon EC2 matches Azure Virtual Machines. Amazon S3 matches Azure Blob Storage. AWS Lambda matches Azure Functions. Amazon RDS matches Azure SQL Database and the Azure databases for PostgreSQL and MySQL.

The names match better than the behaviour. An AWS subnet belongs to one Availability Zone, and an Azure subnet covers all zones in the region. A security group in AWS has only allow rules. A network security group in Azure has allow and deny rules with an order. An AWS account and an Azure subscription both limit billing and access, but an Azure subscription trusts one Microsoft Entra tenant for sign-in.

These differences break designs that are copied one to one. If you copy AWS security groups into Azure and forget the default rule that allows traffic inside the network, the result is more open than the original.

Compare what the system needs instead of product names. Write “survive the loss of one zone”, “deny by default between tiers” and “restore to any point in the last seven days”. Then show how each cloud meets each need, and how you would test it. This table stays useful when a product gets a new name.
> Need → AWS way → Azure way → test that proves it
## Compare identity and access
Both clouds answer the same question: may this caller do this action on this thing? They reach the answer in different ways.

In AWS, you write policies in JSON. A policy lists actions, resources and conditions. An explicit deny always wins. Organisations can set limits for whole accounts with service control policies. A program gets an IAM role and receives temporary credentials.

In Azure, you choose a role, a person or program, and a scope. The assignment flows down from the scope to everything below it. Assignments add up. For general limits, Azure Policy controls how resources may be set up, for example which regions are allowed. A program gets a managed identity.

A program in one cloud sometimes needs something in the other. Do not store a long-lived key for this. Both clouds can trust short-lived tokens from an outside identity provider. This is called workload identity federation. The program proves who it is with a token that expires soon, and the other cloud exchanges it for its own short-lived access.

For people, use one sign-in system for both clouds. Then a person who leaves the company loses access everywhere at the same time. If you have two separate lists of users, one of them will be forgotten.
> Workload token → trusted by the other cloud → short-lived access → expires
## Decide if you need two clouds
Using two clouds sounds safe. If one fails, the other takes over. In practice this is one of the most expensive designs you can choose, so ask for the reason first.

Good reasons exist. A law or a customer may require it. A bought company may already use the other cloud. One cloud may have a service you really need. In these cases, different systems usually run in different clouds, and each system lives in one place.

Running the same system in both clouds is much harder. You need data in both places, two sets of skills, two security models and tools that work with both. Often you can use only the features that both offer. You also pay for data that leaves each cloud. And the part that directs customers to one cloud or the other can itself fail.

Before you accept that, compare it with several zones, or with a second region of the same cloud. These protect against most failures at a lower cost.

Record the decision in one page: the reason, the options you compared, the cost, what would change your mind and who decided. Architects call this an architecture decision record. In two years, someone will ask why. The page answers better than anyone’s memory.
> One zone → several zones → second region → second cloud     cost and work grow with each step
* You copy AWS security groups to Azure one to one. What risk is easy to miss?|A default Azure rule allows traffic inside the network|Azure has no network rules|Azure ignores port numbers|Azure needs your own deny rule to limit traffic inside the virtual network.
* A program in AWS must read data in Azure. What is the best way to give it access?|Workload identity federation with short-lived tokens|An account key in the program’s settings|A shared administrator account|Federation avoids a long-lived secret in either cloud.
* The board wants two clouds “to be safe”. What is a good first question?|Which failure must we survive, and do zones or a second region cover it?|Which cloud has more services?|Can we start this week?|The need decides the design. Cheaper options often meet it.
# Design for failure|AWS • Disaster recovery options in the cloud|https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html
## Turn wishes into numbers
“The system must always work” cannot be designed or tested. Turn it into numbers. An availability target of 99.9 percent allows about 43 minutes of downtime in a month of 30 days. A target of 99.99 percent allows a little more than 4 minutes. In 4 minutes, a person can hardly open a laptop, so recovery must be automatic.

Parts in a chain multiply. If a request needs a gateway, an application and a database, and each is available 99.9 percent of the time, the chain is available about 99.7 percent. That is around 130 minutes a month and not 43. Every part you add to the chain makes the result lower. This simple calculation assumes that the parts fail independently.

Copies work the other way. If one server is available 99 percent of the time, two independent servers are both down only 0.01 percent of the time. But “independent” is a strong word. Two servers with the same faulty release fail together. Copies protect you from broken machines, and careful releases protect you from your own mistakes.

Set the target per customer journey. Paying may need 99.95 percent, while a monthly report can wait until tomorrow. Agree on these numbers with the people who pay for them. Each extra nine costs more than the one before.
> 0.999 × 0.999 × 0.999 = 0.997 → about 130 minutes a month
## Choose a recovery strategy
Zones protect you from local failures. For the loss of a whole region, there are four common strategies. They differ in cost and speed.

With backup and restore, you keep copies of the data in another region and build the system there when you need it. It is cheap and takes hours. With pilot light, the data is copied all the time and the core parts exist, but the application servers are off. You start them when you need them. With warm standby, a small working version runs all the time and you make it larger. With active-active, both regions serve customers. It is fast and expensive, and your data must handle changes in two places.

Two numbers select the strategy. The recovery time objective, RTO, is how long you may be offline. The recovery point objective, RPO, is how much recent data you may lose. If the RPO is five minutes, a nightly backup cannot meet it, however quickly you restore.

Do not forget what sits around the system. Can people sign in if the main region is down? Are certificates, secrets and quotas ready in the second region? Is the address change quick enough? Many recovery plans fail on one of these and not on the database.

Choose the cheapest strategy that meets both numbers, and then prove it in a test.
> Backup and restore → pilot light → warm standby → active-active     faster, but more expensive
## Practise the failure
A recovery plan that nobody has tested is a guess. Practise it while nothing is wrong, in working hours, with the people who will do it in a real incident.

Start small. Stop one server in the test environment and watch. Did the load balancer notice? Did a new server start? Did a customer see an error? Then block the connection to the database for one minute. Does the application wait forever, or does it give a clear message and recover?

Good programs expect short failures. They set a time limit for each call. They try again a small number of times, with a growing and slightly random pause between attempts. Without the pause, thousands of clients try again together and push a recovering service down again. If a service keeps failing, a circuit breaker stops the calls for a while.

For a full recovery test, use a clock. Write down when the failure began, when someone noticed, when the decision was made and when a customer could order again. The time to notice and to decide is often longer than the technical work.

Finish with three lists: what worked, what did not, and who will fix what by when. Then plan the next test. A system changes every week, so last year’s test says little about today.
> Fail → notice → decide → recover → check with a real order
* A chain has three parts, and each is available 99.9 percent of the time. What is the result for the chain?|About 99.7 percent|99.9 percent|About 99.99 percent|Availability of parts in a chain is multiplied, so it gets lower.
* The business may lose at most five minutes of data. Which plan cannot meet this?|A nightly backup|Continuous copying to a second region|Active-active in two regions|A nightly backup can lose almost a full day.
* Thousands of clients try again at the same moment after a failure. What is missing?|A growing and slightly random pause|A larger log file|A second user account|Without the pause, the retries can push the service down again.
# Control the cost|AWS • Managing costs with AWS Budgets|https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html
## Understand what you pay for
A cloud bill has a few big parts in both AWS and Azure. You pay for compute by time and size. You pay for storage by amount, by type and by the number of requests. You pay for data that leaves the cloud, and often for data that moves between zones or regions. You also pay for managed parts by the hour, such as gateways and databases, even when nobody uses them.

People often forget the last two. A design can look cheap in a server price list and still be expensive because servers in different zones talk to each other all day, or because each test environment has its own gateway.

Work out a cost per result. “4,000 dollars a month” says little. “4 cents per order” tells you if growth is healthy. If orders double and the cost per order falls, the design works well. If the cost per order grows, look for the reason.

Give each cost an owner. Use tags, and separate accounts or subscriptions, so that every cost belongs to a team. Show each team its own cost every week. Teams that see the number usually find the waste themselves.

Prices change, and they differ by region. Always use the official calculators for a real decision, and write the date beside the result.
> Compute + storage + data transfer + managed parts by the hour = the bill
## Pay less without breaking the system
Work in this order. First stop what nobody uses: old disks, forgotten test servers, idle gateways. This has no risk for customers. Second, switch things off when nobody needs them. A test environment that runs 50 hours a week instead of 168 costs about 70 percent less in compute.

Third, choose the right size. Look at two weeks or more of measurements, including the busiest day. Reduce in small steps and watch the speed. Do not remove the spare servers that protect you from the loss of a zone. They look idle until the day you need them.

Fourth, use discounts for the part that always runs. Both clouds offer lower prices when you commit to a certain use for one or three years. Cover only the steady base. If you need 4 servers at night and 10 in the day, commit to 4. A commitment for 10 is paid even when 6 are off.

Fifth, use spare capacity for work that can stop and continue, such as video processing. AWS and Azure both sell it as Spot at a large discount, but they can take it back at short notice.

Change one thing at a time and compare the bill with your prediction. If you change five things at once, you will not know which one helped.
> Remove → switch off → resize → commit to the base → use spare capacity
## Set limits before the bill arrives
A yearly cost review finds problems eleven months too late. Build the control into daily work.

Set budgets with alerts on actual and forecast cost for each team. In both clouds, a budget alert tells people and does not stop resources by itself. Use anomaly detection as well. It finds a sudden change that is still below the monthly limit, such as a new job that runs all night.

Add rules that prevent waste. Allow only certain server sizes in test environments. Block regions that you do not use. Require an owner tag on each new resource. In AWS you can use service control policies and tag policies, and in Azure you can use Azure Policy.

Show the cost during design review. If a colleague adds a gateway per environment, the review should say what this costs in a year. A small comment before the change is cheaper than a project after it.

Be fair about trade-offs. The cheapest design is not always the right one. A single server without backup is cheap until it fails on the busiest day. Put the cost beside the risk: “This saves 200 dollars a month and adds up to four hours of downtime if the zone fails.” Then the owner of the business can decide with open eyes.
> Budget + anomaly alert + rules + cost in review → fewer surprises
* You need 4 servers all the time and 10 during the day. How many should a long commitment cover?|4|10|0, because the number changes|Commit to the steady base. Unused commitment is still paid.
* Which saving has the least risk for customers?|Remove disks that nothing uses|Remove the servers kept for a zone failure|Turn off backups|Unused resources do not serve anyone. The other two remove protection.
* The number of orders doubles and the bill grows by half. What happened to the cost per order?|It fell|It stayed the same|It doubled|One and a half times the cost for twice the orders is 75 percent per order.
# Migrate and run|AWS • SQS visibility timeout|https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html
## Choose a path for each system
A company with 60 systems asks for “everything in the cloud by December”. Do not start with servers. Start with a list: what each system does, who owns it, what it talks to and what happens if it stops.

Then choose a path for each one. Some can be switched off because nobody uses them. Some should stay where they are for now, for example because of a special machine in the factory. Some can move without changes. This is quick, but the old problems move as well. Some need small changes, such as using a managed database. Some should be replaced by a product you buy. Only a few are worth rewriting, because a rewrite is slow and risky.

Find the connections before you move anything. Two systems that exchange thousands of small messages will become slow if one moves and the other stays. Measure the traffic and move them together.

Begin with a system that is useful but not critical. The first move teaches you about access, network, backup and support. After it, improve your method, and then move groups of systems.

Before the first move, prepare the ground: accounts or subscriptions, sign-in, network, logs and cost rules. This is called a landing zone. Without it, every team builds its own, and you will spend a year making them match.
> List → owner → connections → path → first small move → improve → next group
## Connect systems with a queue
During a migration, one system may be in the cloud while another is still in the office. If they call each other directly, both must work at the same time. A queue removes this need. The sender puts a message in the queue and continues. The receiver takes it when it is ready.

AWS offers Amazon SQS, and Azure offers Service Bus and Queue Storage. Most of these deliver a message at least once. This means that a message can arrive twice. In SQS, a message is hidden after someone receives it, for 30 seconds by default. If the receiver does not delete it in time, it becomes visible and another receiver can take it. In Service Bus, the receiver holds a lock with a time limit, and the idea is similar.

So the receiver must be safe when it sees the same message again. This is called idempotent processing. Give each order a unique number. Before you charge the customer, save that number in the same transaction as the result. If the number is already there, return the first result and do not charge again.

Some messages will never work, for example because a field is missing. After several attempts, move them to a dead-letter queue. Watch that queue. A message there is a customer whose order did not finish.
> Receive → is this order number already done? → no: process and save → delete the message
## Switch over and keep a way back
The switch is the moment when customers begin to use the new system. Prepare it as a list with times, names and checks, and practise it at least once.

Move the data first. Copy most of it while the old system still runs, and then copy the changes continuously. Compare the two sides. Count the records, add up the order values and check a sample by hand. Equal counts alone are not enough, because wrong values can hide behind a correct number of rows.

Move customers in small groups where you can. Send five percent to the new system, watch for a day and then send more. If you use DNS for this, lower the lifetime of the record several days before. Some clients keep old addresses longer than they should, so keep the old system ready.

Decide the point of no return. After customers write new data in the new system, going back means bringing that data back too. Either copy changes in both directions for a while, or say clearly until what time you can go back and who decides.

When the new system is stable, finish the job. Switch off the old servers, end the licences, remove the old access and update the documents. A migration without this last step pays for two systems, and it leaves an old door open.
> Copy → compare → 5 percent → watch → 100 percent → switch off the old system
* Two systems exchange thousands of small messages. How should you plan their move?|Move them together|Move the larger one a year earlier|Rewrite both first|Distance makes many small calls slow, so keep them close to each other.
* A receiver takes an SQS message but crashes before deleting it. What happens?|The message becomes visible again after the timeout|The message is lost|The sender gets an error|Another receiver can take it, so processing must be safe to repeat.
* The number of records is the same on both sides. Is the data copy correct?|Not proven. Compare values and samples as well|Yes, equal counts prove it|Yes, if the copy was fast|Wrong values can hide behind a correct number of rows.
@ See a message come back|Create a queue with a dead-letter queue, receive a message without deleting it and watch it return.|25|Very small. The few requests in this lab normally cost less than one cent. Clean up at the end.|An AWS practice account and AWS CloudShell. Azure Service Bus has the same ideas with other names: lock duration and maximum delivery count.
+ Create two queues|The second queue collects messages that failed. The first one hides a message for only 15 seconds, so that you do not have to wait long.|The last command shows the visibility timeout of 15 and a redrive policy with a maximum receive count of 2.
> DLQ=$(aws sqs create-queue --queue-name tcm-lab-failed --query QueueUrl --output text)
> DLQARN=$(aws sqs get-queue-attributes --queue-url $DLQ --attribute-names QueueArn --query Attributes.QueueArn --output text)
> echo "{\"VisibilityTimeout\":\"15\",\"RedrivePolicy\":\"{\\\"deadLetterTargetArn\\\":\\\"$DLQARN\\\",\\\"maxReceiveCount\\\":\\\"2\\\"}\"}" > queue.json
> QUEUE=$(aws sqs create-queue --queue-name tcm-lab-orders --attributes file://queue.json --query QueueUrl --output text)
> aws sqs get-queue-attributes --queue-url $QUEUE --attribute-names VisibilityTimeout RedrivePolicy
+ Send one order|The order number is what a careful receiver would check before it charges a customer.|The command prints a message ID.
> aws sqs send-message --queue-url $QUEUE --message-body "order=1042 amount=25"
+ Receive it and do not delete it|You are playing a receiver that crashes. Run the command, then run it again at once. After 20 seconds, run it a third time.|The first run shows the order. The second run shows nothing, because the message is hidden. The third run shows the same order with a receive count of 2.
> aws sqs receive-message --queue-url $QUEUE --attribute-names ApproximateReceiveCount
+ Find the failed message|Wait 20 seconds and receive once more from the first queue. The message has reached its limit, so it moves to the second queue.|The first queue shows nothing. The second queue shows order 1042.
> aws sqs receive-message --queue-url $QUEUE
> aws sqs receive-message --queue-url $DLQ
+ Explain it|Answer in your notes. The receiver charged the customer and then crashed. How many times would a simple receiver charge in this lab? What must it save to charge only once?|Your answer uses the order number and says that it is saved together with the result.
+ Clean up|Delete both practice queues. This also deletes the messages in them.|The queue list is empty, or shows only queues that you had before. It can take up to a minute.
> aws sqs delete-queue --queue-url $QUEUE
> aws sqs delete-queue --queue-url $DLQ
> aws sqs list-queues --queue-name-prefix tcm-lab
@ Price the same system in two clouds|Estimate one small system with both official calculators and explain the difference.|40|None. You need only a browser. You do not need an account and you do not create resources.|Open the AWS Pricing Calculator at calculator.aws and the Azure pricing calculator on azure.microsoft.com. Use your notes for the results.
+ Write down the system first|Use two web servers with 2 virtual processors and 8 GB of memory, all day. Add one managed PostgreSQL database with a standby in another zone and 100 GB of storage. Add 200 GB of files and 300 GB of data sent to customers each month.|Your notes hold the same list for both clouds. Choose one region in the same part of the world for each.
+ Price it in AWS|Enter the parts one by one. Write down the server type, the database type and the region.|You have a monthly price for each part and the date of your estimate.
+ Price it in Azure|Choose the nearest matching parts. When there is no exact match, write down the difference, for example more memory or another disk speed.|You have the same list with Azure prices and at least one written difference.
+ Compare the parts and not only the total|Which part is the largest in each cloud? Which part changes most if the number of customers doubles?|You can name the largest part and the fastest growing part.
+ Test one saving|Change the servers to a one-year commitment in both calculators. Do not change anything else.|You have the saving as a percentage, and you can say what happens if you no longer need the servers after six months.
+ Write a recommendation|Use five sentences for a manager: the result, the largest cost, the main difference, one risk and what you did not include, such as support or the time of the team.|A person without cloud knowledge can understand your text and make a decision.
% recovery|Meet the recovery targets|Choose a strategy, a copy interval and a test plan that meet both recovery numbers within the budget.
% cost|Cut the cost, keep the service|Lower the monthly cost under the budget and still serve the busiest hour.
! A director reads about a large cloud failure and wants the shop to run in AWS and Azure at the same time. The shop runs in one zone today.|Propose several zones first and compare the cost of a second region|Start building the shop in both clouds|The largest weakness is the single zone. Fixing it is cheaper and faster than running two clouds.|The shop now runs in three zones. The director asks if it would survive the loss of a region.|Say that it would not, and show recovery options with time and cost|Say that three zones are enough for everything|Zones are in the same region. An honest answer with options lets the business decide.
! During a migration, the queue sends some orders twice. Eleven customers were charged two times.|Stop the receiver and make processing safe to repeat|Make the hidden time in the queue longer|A longer time makes repeats less likely but does not prevent them. The receiver must recognise an order number.|The receiver is fixed and running again.|List the eleven customers, pay them back and record it|Close the incident, because no new repeats appear|The fix protects new orders. The eleven customers still need their money back.
~ Choose a recovery strategy|Agree on the time and data loss that the business accepts|List strategies that meet both numbers|Compare their monthly cost|Test the chosen one with a clock|The numbers come first, and the test proves that the choice works.
~ Lower a cloud bill safely|Remove resources that nobody uses|Switch off test systems at night|Resize servers after two weeks of measurements|Commit to the base that always runs|You commit last, so that you do not pay for years for something you should have removed.
~ Move a database with little downtime|Copy the existing data while the old system runs|Copy new changes continuously|Compare counts, totals and samples|Switch customers and keep the old system ready|You compare before you switch and keep a way back afterwards.
$ Architecture decision for a growing shop|A shop runs on old servers in its own building. It has 2,000 orders a day, and this number doubles in November. It wants to move within nine months. It may be offline for at most one hour and may lose at most ten minutes of orders. The monthly budget is 5,000 dollars. The team knows PostgreSQL and Linux and has some AWS experience. A new partner uses Azure and wants order data every day.|Write a decision record of two pages with a diagram. Compare one design in AWS and one in Azure for the same needs. Choose one and explain why. Include the recovery strategy with its test, a cost estimate with date and source, the migration steps with a way back, and the daily exchange with the partner.|The partner’s cloud is not a reason to move the whole shop there. Look at how data can be exchanged safely.|One good answer chooses AWS because the team knows it, and says that Azure would also meet the needs. The shop runs in three zones with a managed PostgreSQL database, a standby and point-in-time restore. For the loss of a region, a pilot light with continuous copying fits one hour and ten minutes and should be tested. Orders go through a queue, and the receiver checks the order number. The partner receives a daily file through a short-lived, federated identity and not through a stored key. The migration copies data, compares counts and values, moves five percent of customers first and avoids November. The cost estimate names its source and date and what is missing. A well-explained choice of Azure is equally good.|Both designs are compared against the same needs|The recovery plan meets one hour and ten minutes for the failures you name|The cost estimate has a source, a date and a list of what is missing|Repeated messages cannot create a second charge|The way back has a time limit and a person who decides
? What is the best basis for comparing AWS and Azure?|What the system needs and a test for each need|The number of services|A table of matching product names|Names match better than behaviour. Needs and tests show real differences.
? A target of 99.99 percent allows about four minutes of downtime a month. What follows from this?|Recovery must be automatic|One person on call is enough|Backups are not needed|A person can hardly start to act in four minutes.
? Two servers run the same faulty release. Do two copies protect you?|No, they fail for the same reason|Yes, two servers never fail together|Yes, if they are in different zones|Copies protect against independent failures, and this one is shared.
? The RTO is one hour and the RPO is ten minutes. The budget is limited. Which strategy should you study first?|Pilot light with continuous data copying|A weekly backup|Active-active in two clouds|It can meet both numbers at a lower cost than running everything twice.
? What is the main difference between pilot light and warm standby?|A warm standby can already serve some traffic|A pilot light has no copy of the data|They are the same|In a pilot light, the application servers must first be started.
? A test environment runs 50 of 168 hours in a week. About how much compute time do you save?|70 percent|30 percent|50 percent|118 of 168 hours are switched off, and that is about 70 percent.
? Why should you not remove servers that look idle without asking?|They may protect you from the loss of a zone|Idle servers are free|Servers cannot be added again|Spare capacity has a job on the day when something fails.
? Which system is a good first one to migrate?|A useful system that is not critical|The payment system in the busiest month|A system without an owner|You learn from the first move, so a mistake must be affordable.
? What makes a receiver safe when a message arrives twice?|It saves the order number together with the result|It reads messages faster|It uses a longer queue name|A number that is already saved shows that the work is done.
? Customers have written new data in the new system. What does going back now require?|Bringing the new data back as well|Only a change of address|Nothing, the old system is up to date|The old system does not know the new records unless you copy them.
: Availability|The share of time in which a system works for its users.
: RTO|Recovery time objective. How long a system may be offline after a failure.
: RPO|Recovery point objective. How much recent data may be lost, measured in time.
: Pilot light|A recovery strategy with live data copies and core parts, while the application servers stay off.
: Idempotent|Safe to repeat. Doing it twice has the same result as doing it once.
: Dead-letter queue|A queue for messages that could not be processed after several attempts.
: Landing zone|The prepared base of accounts, sign-in, network, logs and rules that systems move into.
: Decision record|A short document with a decision, its reasons, the other options and the person who decided.
