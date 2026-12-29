AWS in Practice: Build and Run a Web Application|Cloud Engineer|Intermediate|Cloud Foundations, or the same knowledge. You should know what a server, a subnet and a role are|Build and run a small online shop on AWS with slides, clear explanations and real commands. Go from an empty account to a secure, observed and automated system.|600
# Set up the account safely|AWS • Security best practices in IAM|https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html
## Choose a Region and use its zones
= flow|The system you will build|Customer: opens the shop|Load balancer: in two or three zones|Application: private servers or containers|Database: with a standby in another zone
In this course you build one system from start to finish. A shop in Germany sells mugs online. It expects 300 requests per second at its busiest time. One server handles 100 of them.
Each module adds one part. You will see the decision, the reason and often the real command. Cloud Foundations explained the words. Here you use them.
= steps|Four questions choose the Region|Law and contracts: must the data stay in a country?|Customers: where are they?|Services: does the Region offer what we need?|Price: which of the remaining Regions costs less?
Regions are isolated from each other. AWS does not copy your resources to another Region unless you ask for it. The shop chooses Frankfurt, eu-central-1, because its customer records must stay in Germany.
Write the choice down with its reason. “Because it was the default” is not a reason that a colleague can check later.
= nest|Zones inside the Region|Region: eu-central-1, Frankfurt|Availability Zones: eu-central-1a, 1b, 1c|Subnet: always in exactly one zone|Server: in one subnet
A zone is an isolated location with fast links to the others. Two servers in one zone protect you from a broken server. Two servers in two zones also protect you from a problem with a whole zone. Most of this course relies on this idea.
= code|See the zones of your Region
> aws ec2 describe-availability-zones \
>   --region eu-central-1 \
>   --query "AvailabilityZones[].[ZoneName,ZoneId]" \
>   --output table
This command lists the name and the ID of each zone. The name eu-central-1a in your account may be a different physical place than eu-central-1a in a partner’s account. The ID, such as euc1-az2, means the same place for everyone. Use the ID when two accounts must agree on a location.
= ask|Two companies want to put servers in the same physical zone. What should they compare?|The zone ID|The zone name|The name of the VPC|In many accounts, zone names are assigned differently. The ID is the same for all accounts.
The place is decided. Next, decide who may build there.
## Give people and programs temporary access
= table|Three kinds of identity|Who;Uses;Lasts|Root user;Only rare account tasks;For ever, so protect it|Person;A role through IAM Identity Center;Some hours|Program;A role attached to the server, function or container;Renewed automatically
The root user can do everything, even close the account. Turn on multi-factor authentication, create no access keys for it and keep it for rare tasks.
People sign in through one central place and receive a role with credentials that expire. A stolen credential that ends tonight is a much smaller problem than a key that works for years.
= flow|How a program gets a role|Server starts: with an instance profile|AWS checks the trust policy|Program receives temporary credentials|Program reads the photos in S3
A role has two sides. The trust policy says who may use the role. The permissions policy says what the role can do. If the first one is wrong, the program gets no role at all. If the second one is wrong, it gets the role but sees “AccessDenied” when it works.
This difference tells you where to look when something fails.
= code|A permissions policy for the shop
> {
>   "Version": "2012-10-17",
>   "Statement": [{
>     "Effect": "Allow",
>     "Action": "s3:GetObject",
>     "Resource": "arn:aws:s3:::shop-photos/*"
>   }]
> }
Read it as a sentence. Allow reading objects in the bucket shop-photos, and nothing else. The star at the end stands for every object in this bucket. If you wrote a star for the whole resource, the program could read every bucket that this account can reach.
The version date is the version of the policy language. It is not the date of your policy, so do not change it.
= steps|Find the reason for “AccessDenied”|Who am I? Run aws sts get-caller-identity|Which action and resource does the message name?|Is there an Allow for exactly this?|Is there a Deny anywhere: policy, organisation, bucket?|Change the smallest thing, then test again
Start with the first step, even if it feels silly. Many hours are lost because a command runs with a different role than people think. Never solve the problem by giving administrator rights “just for a test”. Tests like this are forgotten and stay.
= ask|A new role exists, but the server cannot use it at all. Which policy do you check first?|The trust policy|The permissions policy|The bucket policy|The trust policy decides who may use the role.
People and programs have safe access. Now protect the wallet.
## Set a budget before you build
= table|Three tools for money|Tool;Answers|AWS Budgets;Will we pass our limit?|Cost Explorer;What did we spend, and on what?|AWS Pricing Calculator;What will the plan cost?
Set the budget before you create the first server. The shop starts with a small monthly amount and sends alerts at 50%, 80% and 100%. Add an alert for the forecast too. It warns you when AWS expects that you will pass the limit later in the month.
= say|A budget reports. It does not stop anything.|The data is updated up to three times a day, so an alert can come many hours after the cost.
Budget actions can add a restriction or stop certain instances, but you must set them up yourself. Do not rely on them as an emergency brake. For learning, delete what you do not need on the same day.
= code|Tag everything from the first day
> aws ec2 create-tags \
>   --resources $INSTANCE_ID \
>   --tags Key=project,Value=shop \
>          Key=owner,Value=web-team \
>          Key=environment,Value=test
With tags, the bill can answer “what did the test system cost?”. Choose three tags and use the same spelling everywhere. Tags must be activated as cost allocation tags in the billing settings before they appear in cost reports, and they do not work for the past. So do this early.
= cards|Costs that surprise beginners|NAT gateway: per hour and per gigabyte|Public IPv4 address: per hour, even in use|Load balancer: per hour, even without visitors|Old snapshots and unused disks
None of these is a mistake of AWS. They are parts that run while nobody looks at them. Make a list for the end of each practice day and go through it.
= ask|The bill shows costs for a project, but nobody knows for which one. What should have been done earlier?|Tag resources and activate the tags for cost reports|Create a second root user|Use more zones|Tags divide the bill, but only from the time you activate them.
One account is enough to learn. A company needs more than one.
## Many accounts, one organisation
= nest|The accounts of the shop|Organization: one bill|Organizational unit “Workloads”|Account “production” and account “test”|Resources of each system
An AWS account is a strong wall. A person with full rights in the test account can do nothing in production unless you allow it. AWS Organizations joins the accounts, collects one bill and lets you set common rules.
Even a small shop should have at least a management account, a test account and a production account.
= cards|Keep these accounts separate|Management: only billing and rules, no systems|Security: receives logs, few people|Production: careful changes|Test: more freedom, small budget
Nothing else should run in the management account, because its owner can influence all others. Store the logs of all accounts in the security account. If an attacker controls production, the records of the attack are still safe.
= code|A rule for all accounts: only Europe
> {
>   "Effect": "Deny",
>   "NotAction": ["iam:*", "sts:*", "organizations:*",
>                 "support:*", "cloudfront:*", "route53:*"],
>   "Resource": "*",
>   "Condition": {"StringNotEquals": {
>     "aws:RequestedRegion": ["eu-central-1", "eu-west-1"]
>   }}
> }
This is a part of a service control policy, or SCP. It blocks work in other Regions. Some services are global and need an exception, which is why the list NotAction is there. A real list is longer, so use the current example in the AWS documentation.
An SCP never gives rights. It only sets the upper limit. A role still needs its own Allow.
= flow|How the limits work together|SCP: what is possible in the account?|Permissions policy: what is this role allowed to do?|Result: only what both allow
If the SCP allows everything and the role allows only reading, the result is reading. If the role allows everything but the SCP denies other Regions, the role cannot work there. An explicit Deny always wins.
AWS Control Tower can create accounts with useful rules from the start.
= ask|An SCP allows S3. A role in the account has no policy about S3. Can the role read a bucket?|No, the role has no Allow of its own|Yes, the SCP gives the right|Only in the management account|An SCP sets a limit. It does not grant anything.
The foundation is ready. Now build the network.
* Customer records must stay in Germany. Which fact decides the Region first?|The legal requirement for data location|The Region with the newest services|The Region closest to the development team|A legal limit removes options before cost or speed are compared.
* A program on a server needs to read files in S3. What should it use?|An IAM role attached to the server|An access key saved in its settings file|The root user credentials|A role gives temporary credentials and leaves no long-lived secret on the server.
* A budget alert arrives. What has happened to your running servers?|Nothing, unless you set up a budget action|They were stopped automatically|They were moved to a cheaper size|A budget reports spending. Stopping resources needs a separate action.
* What does the trust policy of a role decide?|Who may use the role|What the role may do|How much the role costs|The permissions policy decides what the role may do.
* Where should the logs of all accounts be stored?|In a separate security account|In the account that creates them only|On the laptop of the administrator|An attacker in one account then cannot delete the evidence.
# Build a private network|AWS • Subnet sizing and VPC basics|https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html
## Plan addresses and subnets
= table|The address plan of the shop|Tier;Zone A;Zone B;Zone C|Public;10.20.1.0/24;10.20.2.0/24;10.20.3.0/24|Application;10.20.11.0/24;10.20.12.0/24;10.20.13.0/24|Data;10.20.21.0/24;10.20.22.0/24;10.20.23.0/24
The VPC gets 10.20.0.0/16, which is large enough for years. Each tier has one subnet in each zone, because on AWS a subnet lives in exactly one zone. The numbers follow a pattern. If you see 10.20.12.x in a log, you know at once that it is the application tier in zone B.
= table|Five addresses are not yours|Address in 10.20.1.0/24;Used for|10.20.1.0;Name of the network|10.20.1.1;The router of the VPC|10.20.1.2;Reserved for DNS|10.20.1.3;Kept for later|10.20.1.255;Broadcast, which a VPC does not support
A /24 therefore gives you 251 addresses. This matters in small subnets. A /28 has 16 addresses and leaves only 11. Load balancers, containers and interface endpoints take addresses as well. A subnet that is too small stops your scaling on the busiest day.
= code|Create the VPC and one subnet
> VPC=$(aws ec2 create-vpc \
>   --cidr-block 10.20.0.0/16 \
>   --query Vpc.VpcId --output text)
> aws ec2 create-subnet --vpc-id $VPC \
>   --cidr-block 10.20.11.0/24 \
>   --availability-zone eu-central-1a
The first command stores the ID of the new network in the name VPC. The second one uses it. You will practise this in the lab. In real projects you write the same thing as code in a template, so that the test network and the production network are equal.
= cards|Mistakes that are hard to repair|Same range as the office: they can never be connected directly|Subnets too small: cannot be made larger later|Only one zone: a new subnet and a move are needed
You cannot change the range of an existing subnet. You would have to create a new one and move everything. You can add another range to a VPC, but this makes the plan harder to understand. Ten minutes of planning save weeks.
= ask|The application needs up to 20 addresses in each zone. Which is the smallest subnet that fits on AWS?|/27, with 27 free addresses|/28, with 11 free addresses|/29|A /27 has 32 addresses. AWS keeps 5, so 27 are left.
The rooms exist. Now add the doors.
## Make a subnet public or private
= table|The route table makes the difference|Destination;Public subnet;Private subnet|10.20.0.0/16;local;local|0.0.0.0/0;internet gateway;NAT gateway
There is no switch called “public”. A subnet is public when its route table sends internet traffic to an internet gateway. The names you give to subnets mean nothing to AWS.
The line “local” is always there. It lets all subnets of the VPC reach each other. Routes do not separate the tiers. Security groups do that.
= flow|Three things for a visit from outside|Route: to the internet gateway|Address: a public IP or a load balancer|Rule: the security group allows the port
If one of the three is missing, nobody can come in. This is good news for safety and a common reason for confusion. A server in a public subnet without a public address cannot be reached from the internet, and it cannot reach the internet either.
= cards|Ways out for private servers|NAT gateway in one zone: cheap, but that zone is a risk|NAT gateway in each zone: more cost, no shared risk|Regional NAT gateway: one resource that covers the zones|No way out: safest, if it is possible
If the only NAT gateway is in zone A and zone A fails, servers in zone B lose their way out as well. Traffic to another zone also costs money. AWS now offers a regional NAT gateway that spreads over zones by itself. Compare the options for your case.
= flow|Which systems need the internet at all?|Database: no|Application: payment service and updates|Load balancer: customers
Ask this question for each tier. The database needs no route to the internet. The application needs to reach a payment company, so it uses the NAT gateway. For S3 and other AWS services there is a private way, which you will see in lesson 4.
= ask|A server is in a subnet with a route to an internet gateway. It has only a private address. Can it download updates directly?|No, it needs a public address or another way out|Yes, the route is enough|Only at night|The internet gateway needs a public address for the server. Without one, the server needs NAT.
Doors are open where they should be. Now place the guards.
## Control traffic with groups and lists
= table|Security group and network ACL|Question;Security group;Network ACL|Protects;Each network interface;A whole subnet|Rules;Allow only;Allow and deny|Order;All rules count;Lowest number first|Remembers a conversation?;Yes;No
Use security groups for daily work. They are precise and remember conversations, so a reply needs no rule of its own. Network ACLs are a second fence. They are useful when you must block one address range for a complete subnet.
= table|A chain of groups|Group;Port;Source|sg-load-balancer;443;0.0.0.0/0|sg-application;8080;sg-load-balancer|sg-database;5432;sg-application
The source of the second and third rule is another group, not an address. When Auto Scaling starts a new application server, the server gets the group sg-application and can use the database at once. You never have to update a list of addresses.
= code|A rule with a group as its source
> aws ec2 authorize-security-group-ingress \
>   --group-id $APP_GROUP \
>   --protocol tcp --port 8080 \
>   --source-group $LB_GROUP
If several groups are attached to one server, their rules are added together. A strict group cannot take away what a generous group allows. So when a server is more open than expected, look at all of its groups.
= table|Network ACLs must allow the reply|Direction;Port;Why|Inbound;443;The request of the customer|Outbound;1024 to 65535;The reply goes to the random port of the customer
A network ACL looks at each packet alone. If you allow only inbound 443, the request arrives and the reply is lost. The customer sees a timeout. The default ACL allows everything in both directions, and many teams leave it like that.
= ask|A server has two security groups. One allows port 22 from everywhere, the other does not mention port 22. Is the port open?|Yes, the rules of all groups are added together|No, the stricter group wins|Only from the same VPC|A security group cannot deny. Remove the generous rule.
The network works. The next lesson keeps traffic away from the internet.
## Private ways to other services and networks
= table|Two kinds of VPC endpoints|Kind;For;Price|Gateway endpoint;Amazon S3 and DynamoDB;No charge for the endpoint|Interface endpoint;Many other AWS services;Per hour and per gigabyte
Without an endpoint, a private server reaches S3 through the NAT gateway, and you pay for each gigabyte. A gateway endpoint adds a route that leads directly to S3. The shop reads thousands of photos every hour, so this one change makes its bill smaller.
= flow|An interface endpoint|Application: private subnet|Endpoint: 10.20.11.50 in your subnet|AWS service: for example Secrets Manager
An interface endpoint is a network interface with a private address in your subnet. With private DNS turned on, the normal name of the service leads to this address. Your program needs no change. Remember that the endpoint has a security group too, and it must allow port 443 from your servers.
= table|Connect networks|Need;Tool|Two VPCs;VPC peering|Many VPCs and offices;Transit Gateway|Office over the internet;Site-to-Site VPN|Office over a private line;Direct Connect|Offer one service to another company;AWS PrivateLink
Peering is simple but does not pass traffic on. If A is joined to B and B to C, A cannot reach C. When you have more than a few networks, use a Transit Gateway as a hub. In all cases except PrivateLink, the address ranges must not overlap.
= steps|Connect a second VPC with peering|Check that the ranges do not overlap|Create the request and accept it|Add routes on both sides|Allow the traffic in the security groups|Test in both directions
The third step is forgotten most often. An accepted peering connection does nothing until the route tables know about it. Both sides need a route, because the reply must find its way back.
= ask|The peering connection is active, but a request from A to B gets no answer. What do you check first?|Routes to the other range on both sides|The version of the operating system|The number of zones|Without a route on each side, either the request or the reply has no way.
You can build a network now. The last lesson helps when it does not work.
## Find a network fault step by step
= steps|From the name to the program|Name: does DNS give the expected address?|Route: is there a way there and back?|Security group: is the port allowed?|Network ACL: both directions?|Program: does it listen on this port?
Work from top to bottom and write down each result. If you jump between the points, you will check some twice and miss one. The most common mistake is to open a security group for everyone “to test”, and then to forget it.
= table|What the error tells you|You see;Likely meaning|Name not found;DNS|Timeout;Dropped by a rule, or no route|Connection refused;The server answers, but no program listens|Certificate error;The name or date does not fit|HTTP 502 or 504;The load balancer cannot get an answer from the application
These messages save a lot of time. A timeout points to the network. “Refused” means that the network is fine and that you should look at the program. A 504 from the load balancer often means that the application is too slow.
= cards|Tools that AWS gives you|Reachability Analyzer: checks a path without sending traffic|VPC Flow Logs: show accepted and rejected traffic|Session Manager: test from inside the server
Reachability Analyzer reads your settings and names the part that blocks the path. Flow Logs do not contain the content of the traffic. They show addresses, ports and the word ACCEPT or REJECT. You must turn them on before you need them.
= code|Read one line of a flow log
> 2 123456789012 eni-0a1b 10.20.1.15 10.20.11.8
> 51422 8080 6 5 300 1767000000 1767000060
> REJECT OK
Read it slowly. The address 10.20.1.15 tried to reach 10.20.11.8 on port 8080. The number 6 stands for TCP. The traffic was rejected. The first address belongs to a public subnet, so probably the load balancer is not allowed in the application group.
= ask|You see REJECT for port 5432 from the application subnet. What is the best next step?|Check whether the database group allows the application group|Open port 5432 for everyone|Restart the database|The log shows that a rule blocks the traffic. Fix the source in this one rule.
You have a network you can explain. Next, put something in it.
* How many addresses can you use in a /28 subnet in AWS?|11|16|14|Sixteen addresses minus the five that AWS reserves leaves eleven.
* What makes a subnet public?|A route to an internet gateway|The word public in its name|An open security group|The route table decides whether traffic can reach the internet directly.
* Requests arrive but replies are lost. A network ACL allows only inbound 443. What is missing?|An outbound rule for the reply ports|A second security group|A larger subnet|Network ACLs are stateless, so replies need their own rule.
* Which endpoint has no charge of its own and serves Amazon S3?|A gateway endpoint|An interface endpoint|A NAT gateway|Gateway endpoints exist for S3 and DynamoDB.
* You see “connection refused”. What does this tell you?|The server was reached, but no program accepts the connection|A route is missing|The name could not be found|An answer came back, so the way there and back works.
# Choose compute, storage and data|AWS • Multi-AZ database deployments|https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html
## Choose how the code runs
= table|Three good options for the shop|Option;You manage;Good for|Amazon EC2;The operating system and all above;Old or special programs|Amazon ECS on Fargate;The container image;Steady web applications|AWS Lambda;Only the code;Short work after an event
All three can run a website. The question is how much of the system you want to look after. Two people run the shop, so fewer servers to update means more time for customers.
= cards|Match the work, not the fashion|Website, steady traffic all day: containers on Fargate|New photo uploaded, one second of work: Lambda|Old accounting program for Windows: EC2|Report over two hours: a container task or EC2
One system can use several options. A single normal Lambda run can last at most 30 minutes, so a report over two hours needs another place. Before you choose, write down how long the work takes, how often it runs and what it needs.
= table|Compare the way you pay|Option;You pay for|EC2;Each second the server runs, busy or not|Fargate;The processor and memory you asked for, while the task runs|Lambda;Requests and running time multiplied by memory
A server that is busy all day is cheap per request. A server that waits most of the time is expensive. Lambda is the other way round. It costs nothing while it waits, but constant heavy traffic can cost more than a container.
= steps|Make the decision and write it down|Name the work and its numbers|Remove options that cannot do it|Choose the one with the least care|Write: we chose this because …|Write: we would change it if …
The last line is important. “We would move to containers if the function runs for more than 20 minutes” tells the next person when to think again. Without it, people defend old choices for no reason.
= ask|A partner sends about 20 files a day at random times. Each needs 10 seconds of work. What fits best?|Lambda, started by the upload|An EC2 server that always runs|A cluster with three nodes|The work is short and rare, so paying only for the running time is best.
The code has a home. Now store the files.
## Store files in Amazon S3
= cards|How S3 thinks|Bucket: has a name that is unique, in one Region|Object: a file with a key, such as mugs/blue.jpg|Private: new buckets block public access|Classes: price depends on how often you read
By default, a bucket name must be unique across all AWS customers. New buckets are private, and AWS encrypts new objects by default. Keep both settings. The shop uses two buckets, one for product photos and one for invoices, so that a mistake with photos can never open the invoices.
= flow|Versioning keeps the past|Put: price list v1|Put: price list v2|Delete: adds a marker|Remove the marker: v2 is back
With versioning, a new upload does not replace the old one. A delete only adds a delete marker on top. The data is still there, and you can bring it back. You will do this in the first lab.
Old versions cost money as well. Add a lifecycle rule that removes versions after a time that suits you.
= code|Let old versions expire after 30 days
> {
>   "Rules": [{
>     "ID": "old-versions",
>     "Status": "Enabled",
>     "Filter": {},
>     "NoncurrentVersionExpiration": {"NoncurrentDays": 30}
>   }]
> }
You save this text in a file and pass it to aws s3api put-bucket-lifecycle-configuration. The empty filter means that the rule applies to all objects. A version is noncurrent when a newer one exists. The current version is never touched by this rule.
= table|What protects from what?|Danger;Protection|A disk breaks;S3 itself, several zones in most classes|Someone deletes a file;Versioning|Someone deletes the versions too;Object Lock, or a copy in another account|A Region is lost;Replication to another Region
Versioning alone does not stop a person with full rights from deleting all versions. For important records, use Object Lock, which blocks deletion for a set time, or keep a copy in an account that this person cannot reach.
= ask|Versioning is on. Somebody deletes invoice.pdf in the normal way. What happened to the data?|It is still there under a delete marker|It is gone for ever|It moved to another Region|Remove the marker, and the last version is visible again.
Files are safe. Orders belong in a database.
## Keep the database available and recoverable
= table|Three copies, three jobs|Copy;Job;Can you read from it?|Multi-AZ standby;Take over when the main one fails;No, in the design with one standby|Read replica;Answer more questions;Yes, with a small delay|Backup;Undo a mistake;Only after a restore
Many designs fail because people mix these up. The shop needs all three ideas, but not all at once. It starts with a standby and backups. A read replica comes later, when reports become slow.
= flow|What happens when the main database fails|Write: copied to the standby before it is confirmed|Failure: the main one stops|DNS name: now leads to the standby|Application: connects again
The address of the database does not change, but existing connections break. The application must notice this and connect again. This usually takes one or two minutes. Test it with a reboot and failover in the test account, before a real failure tests it for you.
= flow|Point-in-time restore|09:59: orders are fine|10:00: a wrong command deletes them|Restore to 09:59: a NEW database appears|Check, then move the data or the application
The standby cannot help here, because it copied the deletion at once. A backup can. Amazon RDS lets you go back to a point in time within your retention period, which is at most 35 days for automatic backups.
The restore creates a new database with a new address. It does not turn back the old one. Practise this, because it takes longer than most people expect.
= table|From needs to settings|The business says;You choose|“At most 5 minutes of orders may be lost”;Automated backups with point-in-time restore|“At most 30 minutes offline”;Multi-AZ, plus a practised restore|“Keep yearly data for 10 years”;Snapshots or an export to S3
Write the needs on the left before you open the console. Then each setting has a reason, and you can explain its price. If someone wants to save money by removing the standby, you can say what the shop would lose.
= ask|The report team makes the shop slow. The shop also needs protection from a zone failure. What do you use?|A read replica for reports and Multi-AZ for failures|Only a standby, also for reports|Only daily backups|They are two different problems, so they need two different copies.
All parts exist. The next lesson gives them one entrance.
## Put a load balancer in front
= flow|The parts of an Application Load Balancer|Listener: port 443 with a certificate|Rule: path /api or everything else|Target group: servers or containers|Health check: /health every few seconds
The Application Load Balancer understands web requests. It needs subnets in at least two zones. The listener receives the request, a rule chooses the target group, and the load balancer picks a healthy target.
AWS Certificate Manager provides the certificate and renews it when it was checked through DNS and is still in use.
= table|A good health check|Question;Answer for the shop|Which page?;/health, answers quickly|What does it test?;The application itself is ready|What does it not test?;The payment company|How often?;Every 15 seconds, two failures in a row
If the health page also calls the payment company, then a problem there marks all your servers as unhealthy at the same time. Auto Scaling would then try to replace all of them at once, and the shop would be gone. Check only what a new server could repair.
= cards|Leave politely: deregistration delay|A server will be removed|No new requests arrive|Open requests may finish|Then the server stops
The default waiting time is 300 seconds. For a shop with short requests, 30 or 60 seconds are enough and make releases faster. Without this time, customers would see errors with each release.
= table|Read the code of the error|Code;Where to look|502;The application closed the connection or sent nonsense|503;No target is registered|504;The application did not answer in time
Look at the target group first. It shows which targets are healthy and why others are not. In a typical first setup, the reason is a security group that does not allow the load balancer to reach port 8080.
= ask|Why should the health check not call the payment company?|A problem there would remove all of your servers|It would cost a payment each time|Load balancers cannot use HTTPS|A shared outside problem cannot be repaired by replacing your servers.
The shop is online. Next, keep it online.
* A nightly report runs for two hours. Which option cannot run it as one job?|AWS Lambda|An EC2 server|A container task on Fargate|One Lambda run can last at most 30 minutes.
* A bad command deleted every order. What helps you recover?|A point-in-time restore to a new instance|A failover to the standby|A read from the replica|The standby and replica copy the deletion. A backup holds the earlier state.
* Which copy can answer report queries in the RDS designs in this lesson?|A read replica|The Multi-AZ instance standby|A stopped snapshot|The standby in a Multi-AZ instance deployment does not serve reads.
* How long can a single normal Lambda run last at most?|30 minutes|24 hours|60 seconds|AWS raised the limit from 15 to 30 minutes, so older texts show the lower number.
* A load balancer shows code 504. What does it mean?|The application did not answer in time|The certificate is out of date|The customer is not signed in|Look for slow queries or a blocked connection behind the load balancer.
# Run, scale and release|AWS • Health checks for Auto Scaling|https://docs.aws.amazon.com/autoscaling/ec2/userguide/health-checks-overview.html
## Scale out and replace broken servers
= table|Count for the bad day|Servers;Zones;Left after losing one zone;Enough for 300?|3;3;2;No, 200|4;3;2;No, 200|5;3;3;Yes, exactly 300|6;3;4;Yes, 400
The shop needs three servers to handle 300 requests per second. With five servers in three zones, the zones hold two, two and one. In the worst case two are lost and three are left. Six gives some room to breathe.
New servers need several minutes to start, so they do not help in the first moments. The capacity must already be there.
= flow|An Auto Scaling group|Template: how a server looks|Minimum 5, maximum 12|Target: CPU at 50%|Group adds or removes servers
The launch template holds the image, the size, the security group and the role. The group spreads servers over your zones. Target tracking works like the heating in your home. You set the value, and the group does the rest.
Choose a target that leaves time. At 50% there is room for new customers while the next server starts.
= table|Two kinds of health checks|Check;Notices;Does not notice|EC2 (default);The machine is broken;The program has crashed|Load balancer;The health page fails;Problems the page does not test
The default check looks only at the machine. If the shop program crashes while Linux runs happily, the group does nothing. Turn on the load balancer health check for the group. Also set a grace period, so that a new server is not replaced while it is still starting.
= code|Use the load balancer check and a grace period
> aws autoscaling update-auto-scaling-group \
>   --auto-scaling-group-name shop-web \
>   --health-check-type ELB \
>   --health-check-grace-period 180
If the grace period is too short, the group ends up in a circle. A server starts, is still busy, fails the check, is replaced, and the next one has the same problem. If you see servers that never live longer than a few minutes, look at this value first.
= ask|New servers are replaced again and again a few minutes after they start. What is a likely cause?|The grace period is shorter than the start time|The maximum is too high|The Region is wrong|The health check fails while the program is still starting.
The group repairs itself. But how do you know that customers are happy?
## See problems before customers call
= table|Start with the customer|Number;Question;Alarm|Orders per minute;Does the shop earn money?;Much lower than usual|Error rate;Do requests fail?;Above 1% for 5 minutes|p95 response time;Do customers wait?;Above 1 second for 10 minutes|Healthy targets;Is there spare capacity?;Fewer than 4
The order matters. A processor at 80% is interesting only if customers feel it. “No orders in the last 15 minutes” at midday finds many problems that no server metric shows.
= cards|What CloudWatch knows without your help|EC2: processor, network, disk operations|Not without the agent: memory and free disk space|Load balancer: requests, errors, response time|RDS: connections, processor, free storage
Many people search for the memory metric of a server and do not find it. AWS cannot look inside your operating system. Install the CloudWatch agent to send memory and disk space. Basic monitoring for EC2 sends data every five minutes. Detailed monitoring sends it every minute.
= code|Search the logs with Logs Insights
> fields @timestamp, orderId, message
> | filter level = "ERROR"
> | sort @timestamp desc
> | limit 20
This search shows the 20 newest errors. It works well if your application writes each log line as JSON with named fields. Write the order number into every line that belongs to an order. Then you can follow one customer through all parts. Never write passwords, card numbers or full addresses into logs.
= steps|Set up logs that help|Write JSON with time, level, order number|Set a retention time, for example 90 days|Turn a pattern into a metric, such as payment errors|Connect the metric to an alarm|Write the first three steps for the person on call
Without a retention time, CloudWatch Logs keeps data for ever, and you pay for ever. An alarm without instructions only wakes people up. The best instruction is short: look here, compare this, go back with this command.
= ask|You want an alarm for low memory on an EC2 server. What do you need?|The CloudWatch agent|Nothing, memory is included|A second load balancer|Memory is inside the operating system, so an agent must report it.
You see problems early. Most problems come from changes, so make changes safe.
## Release with code, not with clicks
= flow|A safe change|Edit the template|Colleague reviews it|Change set: shows what will happen|Apply|Check and compare
Infrastructure as code means that the text file is the truth. If you change something by hand, the file and reality no longer agree. This is called drift. CloudFormation can detect it. The next release may undo your manual repair, usually at the worst time.
= table|Read a change set carefully|Word;Meaning;Your reaction|Add;A new resource;Normal|Modify;Change in place;Check for a short break|Remove;The resource is deleted;Is this intended?|Replacement: True;New one, then the old one is deleted;Stop if it holds data
The dangerous word is “Replacement”. For a server without data it is harmless. For a database it can mean an empty new one. Set a deletion policy of Retain or Snapshot for each resource that holds data.
= flow|Give the new version to a few customers first|5% new, 95% old|Compare errors and orders|All good: 25%, then 100%|Problem: back to 0%
An Application Load Balancer can divide traffic by weight between two target groups. Decide the limit before the release, for example “stop when errors are above 1%”. In the middle of a release, people like to explain bad numbers away.
= cards|Database changes need two releases|Release 1: add the new column, old code ignores it|Release 2: the code uses the new column|Later: remove the old column
If one release changes the code and removes a column, you cannot go back. The old version would look for a column that no longer exists. Make the database fit both the old and the new version, at every moment.
= ask|A change set shows “Replacement: True” for the orders database. What do you do?|Stop and find out why, and whether data would be lost|Apply it quickly at night|Delete the change set and click in the console|A replacement can create a new, empty resource and remove the old one.
One thing is left before you go deeper. Practise a bad day.
## Practise the recovery
= table|Failures you should have seen before|Failure;What should happen|One server stops;The group replaces it, customers notice nothing|One zone is lost;Remaining servers carry the load|The main database fails;Standby takes over in one or two minutes|Orders are deleted;Restore to a new database
A plan on paper is an opinion. A plan that you have tried is knowledge. Do it in the test account first. Choose a quiet hour, tell everyone, and agree on when you will stop.
= steps|A small exercise: end one server|Write down what you expect|Look at the number of healthy targets|Terminate one server of the group|Measure errors and time|Compare with your expectation
In a good system, customers see nothing, and after some minutes the number of servers is the same as before. If it is not, you have found a problem on a calm afternoon and not on the evening before a holiday. AWS Fault Injection Service can do such tests in a controlled way.
= table|Measure the restore|Step;Time in the last test|Decide and find the right moment;12 minutes|Restore the database;25 minutes|Check the data;10 minutes|Switch the application;5 minutes|Total;52 minutes
These are example numbers. The shop may be offline for 30 minutes at most, so this result is not good enough. Now the team can improve the largest step. Without the test, they would have believed that it takes 25 minutes.
= cards|After each exercise|What surprised us?|Which instruction was wrong or missing?|What do we change, who does it, until when?|When is the next exercise?
Three small improvements that are really done are better than twenty on a list. Change the instructions on the same day, while you still remember what was unclear.
= ask|What is the most important result of a recovery exercise?|The measured time and the gaps you found|A certificate|A longer document|You can compare the real time with the need and improve the largest step.
The basic system is complete. From here on, each module looks deeper into one part.
* You need three servers after losing a zone. You use three zones. What is the smallest number?|Five|Four|Three|Five servers spread as 2, 2 and 1. Losing two still leaves three.
* The program crashes but the machine is healthy. What makes Auto Scaling replace the server?|Load balancer health checks on the group|The default EC2 check|A larger maximum size|The default check looks at the machine. The load balancer check looks at the program.
* A change set says “replacement” for the database. What should you do?|Stop and find out if data would be lost|Continue, because it is only a preview|Delete the change set and use the console|Replacement can create a new resource and delete the old one.
* What does drift mean in infrastructure as code?|The real resource no longer matches the template|The server moves to another zone|The clock of the server is wrong|Drift usually comes from manual changes.
* An RDS restore takes 25 minutes, but the whole recovery took 52. Which number do you report?|52 minutes|25 minutes|The average of both|Customers wait until everything works again.
# Servers in depth|AWS • Launch an instance from a launch template|https://docs.aws.amazon.com/autoscaling/ec2/userguide/launch-templates.html
## Start servers that are ready
= table|Two ways to prepare a server|Way;How;Start|User data;A script installs everything at the first start;Slower|Own image (AMI);Everything is already installed;Faster
Most teams use both. The image contains the system, updates and the runtime. The script at the start only sets the few values that differ, such as the environment name. The faster a server starts, the less spare capacity you need.
= flow|A factory for images|Base image from AWS|Install updates and the runtime|Test|New image every week
EC2 Image Builder can do this automatically. Do not repair running servers by hand. Build a new image, then let the Auto Scaling group replace the servers one by one. This is called an instance refresh. All servers stay equal, and you can go back to the last image.
= code|Look up the newest Amazon Linux image
> aws ssm get-parameter --name \
> /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 \
>   --query Parameter.Value --output text
Every image has an ID, and the ID is different in each Region. Never copy an ID from an old article. AWS publishes the newest one under a fixed name, and this command reads it. In production, test a new image before you use it, and do not simply take the newest one.
= cards|Read the name of a size: m7g.large|m: family, general purpose|7: generation|g: processor type, here AWS Graviton|large: size in the family
Newer generations usually give more work for the same money. Graviton processors use the Arm architecture and are often cheaper to run. Your program must exist for Arm. Many languages work without a change, but test it. Sizes that begin with t can work fast for short times and save credits while they are quiet.
= ask|What is the best way to install a security update on 12 equal servers of a group?|Build a new image and replace the servers step by step|Sign in to each server and install it|Wait until the servers fail|All servers stay equal, and you can return to the old image.
Servers are ready. How do you get into one if you must?
## Manage servers without open ports
= flow|Session Manager|You: signed in with your role|AWS Systems Manager: checks and records|Agent on the server: opened the connection from inside|Shell in your browser
The server calls Systems Manager, not the other way round. So you need no open port 22, no key file and no bastion server. IAM decides who may connect, and you can record the sessions.
= cards|Three conditions for Session Manager|Agent: is included in many AWS images|Role: the server needs AmazonSSMManagedInstanceCore|Way out: NAT gateway or interface endpoints
If a server does not appear in the list, one of the three is missing. Check them in this order. In private subnets without a way out, the third one is the usual reason.
= table|More tools in Systems Manager|Tool;Use|Run Command;Run one command on many servers|Patch Manager;Install updates by plan|Parameter Store;Keep settings in one place|Inventory;See which software is installed
Use Run Command with care. A mistake reaches all servers at the same time. Start with one server, then a few, then the rest. The tool can do this for you with a limit for how many work at once and how many errors are allowed.
= code|Settings outside of the code
> aws ssm put-parameter \
>   --name /shop/test/currency \
>   --type String --value EUR
> aws ssm get-parameter \
>   --name /shop/test/currency \
>   --query Parameter.Value --output text
The same program runs in test and production. Only the settings differ. The path shows the system and the environment, and a role can be allowed to read only /shop/test. For passwords use AWS Secrets Manager, which you will meet in the database module.
= ask|A private server does not appear in Session Manager. The agent runs and the role is right. What is missing?|A way to reach the Systems Manager service|An open port 22|A public address for your laptop|The agent must call the service through a NAT gateway or through endpoints.
Next, look at the disks.
## Disks that fit the work
= table|EBS volume types|Type;Good for|gp3;Most systems, 3,000 operations per second included|io2;Large databases with constant heavy work|st1;Large files read in order, such as logs|sc1;Cold data, lowest price
With gp3 you can raise speed and size separately. The older type gp2 ties the speed to the size, so people bought large disks only to make them faster. If you find gp2 in an old system, compare the price of gp3.
= cards|Facts about EBS|One volume lives in one zone|It attaches to a server in the same zone|You can make it larger while it runs|You cannot make it smaller
If you must move a disk to another zone, take a snapshot and create a new volume from it. After you make a volume larger, the file system inside must grow too. Many people forget this second step and wonder why there is still no space.
= flow|Snapshots|First snapshot: all used blocks|Next snapshot: only changed blocks|Restore: a complete volume|Copy: to another Region or account
You may delete an old snapshot without harming the newer ones. AWS keeps the blocks that others still need. Use Amazon Data Lifecycle Manager or AWS Backup to create and delete snapshots by a plan. Snapshots that people make by hand are never cleaned up.
= table|Instance store and EBS|Question;Instance store;EBS|Where is it?;Inside the host machine;In the network of the zone|After stopping the server;The data is lost;The data stays|Good for;Cache, temporary files;Everything that must survive
Some server types have very fast local disks. They are perfect for data that you can create again. Never put a database there without copies on other servers.
= ask|A server in zone A must be rebuilt in zone B with the same data. What do you do?|Take a snapshot and create a volume in zone B|Attach the volume to a server in zone B|Copy the instance store|A volume cannot be attached across zones. A snapshot belongs to the Region.
The last lesson of this module is about paying less for all this.
## Pay less for the same servers
= table|Find the right size first|You measure over two weeks;Likely action|CPU below 10%, memory low;Smaller size|CPU high, memory free;Compute optimised family|Memory full, CPU calm;Memory optimised family|Only busy at certain hours;Scale by plan
AWS Compute Optimizer looks at your measurements and suggests sizes. It needs the CloudWatch agent to see memory. Without it, the tool may suggest a server with too little memory. Check each idea with your own knowledge of the system.
= table|Three prices for one server|Way;Promise;Use for|On-Demand;None;Peaks and new systems|Savings Plans;An amount per hour for 1 or 3 years;The part that always runs|Spot;None, AWS may take it back;Work that can stop
Savings Plans are flexible. A Compute Savings Plan also covers Fargate and Lambda. You promise to spend an amount per hour, not to use a certain server. Whatever you do not use is lost, so promise less than your lowest normal use.
= flow|How the shop mixes them|5 servers always: Savings Plan|1 to 7 more at peaks: On-Demand|Monthly statistics: Spot
An Auto Scaling group can mix On-Demand and Spot and several server types. If you allow many types, AWS finds free capacity more easily, and your Spot servers are interrupted less often.
= cards|Prepare for the 2-minute notice|Listen: AWS announces the end of a Spot server|Stop taking new work|Save progress to S3 or a queue|Let another server continue
If your work cannot do this, do not use Spot for it. A good test is to end a server in the middle of the work. If the result is still correct, you are ready.
= ask|Your lowest use in a normal week is 5 servers. The highest is 12. How much should the commitment cover?|About 5 servers or a little less|12 servers|The average of 8 or 9|Everything above the lowest use would be unused at some hours, and you would still pay for it.
You know servers well now. Next, S3 in depth.
* What does a server need to appear in Session Manager?|Agent, role and a way to reach the service|A public address and port 22|A key file on your laptop|The connection starts from the server, so no inbound port is needed.
* What happens to data in an instance store when you stop the server?|It is lost|It moves to S3|It stays for 30 days|The disk belongs to the host machine, not to your server.
* You made an EBS volume larger, but the system shows the old size. What is missing?|The file system must be extended|A new zone|A restart of the VPC|The volume and the file system on it are two different things.
* Which commitment also covers Fargate and Lambda?|A Compute Savings Plan|A Spot request|A dedicated host|You promise an amount per hour, and it applies to several compute services.
* Why should you not copy image IDs from articles?|They differ by Region and become old|They are secret|They cost money|Read the current ID from the public parameter of AWS.
# S3 and shared files in depth|AWS • S3 security best practices|https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html
## Decide who can read a bucket
= table|Two places for a permission|Place;Says|Policy of the role;This role may read these buckets|Bucket policy;This bucket accepts these roles
Inside one account, an Allow in one of the two places is normally enough. For access from another account you need both. The owner of the bucket must accept the visitor, and the other account must allow its own role to go there. In both cases, one Deny ends the discussion.
= code|A bucket policy that demands encryption on the way
> {
>   "Effect": "Deny",
>   "Principal": "*",
>   "Action": "s3:*",
>   "Resource": ["arn:aws:s3:::shop-invoices",
>                "arn:aws:s3:::shop-invoices/*"],
>   "Condition": {"Bool": {"aws:SecureTransport": "false"}}
> }
This denies every request that does not use HTTPS. Look at the two lines under Resource. The first one means the bucket itself, for example to list it. The second one means the objects in it. If you forget one of them, half of the rule is missing. This is the most common mistake in bucket policies.
= cards|Block Public Access|Four switches, for a bucket or the whole account|They win over any policy that opens the bucket|Turn them on for the whole account|AWS already does this for new buckets
Think of it as the main lock of the building. Even if somebody writes a careless policy, the bucket stays closed. If a project says that it must open a bucket to the public, ask whether CloudFront can deliver the files instead. The answer is nearly always yes.
= flow|A short-lived link for an invoice|Customer signs in to the shop|Shop checks: is this your invoice?|Shop signs a link for 5 minutes|Browser downloads directly from S3
The link is called a presigned URL. It has the rights of the role that signed it. The important step is the second one. If the shop signs a link for any invoice number that somebody types, customers can read the invoices of others. S3 cannot know who owns invoice 1001.
= ask|A role may read objects, but “aws s3 ls” on the bucket fails. What is missing?|The right s3:ListBucket on the bucket itself|A public bucket|A second Region|Listing belongs to the bucket, reading belongs to the objects. They are two rights with two resources.
Next, look at the key that protects the files.
## Encryption and keys with AWS KMS
= table|Who controls the key?|Option;Key belongs to;Extra control|SSE-S3 (default);S3;None|SSE-KMS, AWS managed key;AWS, in your account;You see its use in CloudTrail|SSE-KMS, your own key;You;You decide who may use it
S3 encrypts new objects by default. For product photos this is enough. For invoices, the shop uses its own key. Now a person needs two rights, one for the file and one for the key. A mistake in the bucket policy alone does not reveal the content.
= flow|Envelope encryption|KMS key: never leaves KMS|Data key: made for the file|File: encrypted with the data key|Data key: stored encrypted next to the file
Large files are not sent to KMS. KMS creates a small data key, and the data key encrypts the file. To read it, S3 asks KMS to open the data key. If you may not use the KMS key, the file stays closed.
= cards|When a file cannot be read|“AccessDenied” although s3:GetObject is allowed|Check kms:Decrypt for the role|Check the policy of the key itself|Other account? The AWS managed key cannot be shared
A KMS key has its own policy, and this policy always matters. Unlike with other resources, IAM policies work for a key only if the key policy lets them. Many hours of searching end with this sentence.
= steps|Handle keys with care|Turn on yearly rotation for your own keys|Separate people who manage a key from people who use it|Watch every request to delete a key|Use the full waiting period
AWS makes you wait between 7 and 30 days before a key is deleted. The default is 30. During this time nobody can use the key, so programs that still need it fail, and you can stop the deletion. After it, the data is lost for good. Rotation keeps the old key material, so old files stay readable.
= ask|A role has s3:GetObject on an object that uses your own KMS key. It still gets AccessDenied. What do you check?|The right kms:Decrypt and the key policy|The storage class|The number of zones|Reading needs both the file and the key.
Next, bring files to customers quickly.
## Deliver files with CloudFront
= flow|Private bucket, fast website|Customer: shop.example|CloudFront: edge location with cache|Origin access control: signs the request|S3: accepts only this distribution
The bucket stays private. Origin access control, or OAC, lets only your CloudFront distribution read it. Customers cannot go around CloudFront, so your rules, your firewall and your logs always apply.
= table|How long may a copy live?|Content;Cache time|Photo with a version in its name, blue-v3.jpg;One year|Product page;1 to 5 minutes|Shopping basket;Never|Error page;A few seconds
Give each new version of a file a new name. Then you never need to delete old copies. An invalidation deletes copies on request, but it takes time, and many of them cost money. The best invalidation is the one you do not need.
= cards|What belongs to the cache key?|The path: /mugs/blue.jpg|Only the query values that change the answer|Not every cookie, or nothing is ever shared|For private pages: do not cache
The cache key decides which requests count as equal. If all cookies are part of it, every visitor gets a separate copy, and the cache is useless. If a cookie that matters is missing, customer B may see the page of customer A. The second mistake is much worse, so test it.
= table|Details that cost time|Problem;Reason|The certificate cannot be chosen;For CloudFront it must be in us-east-1|Old page after a release;Copies are still valid|403 for every photo;The bucket policy does not allow the distribution
The first line surprises everybody once. CloudFront is a global service and reads certificates from Virginia, even if your shop runs in Frankfurt. This concerns only the certificate, not your data.
= ask|Customers sometimes see the name of another customer on a page. What is a likely cause?|A private page is stored in the shared cache|The database is too slow|The bucket has versioning|Stop caching this page at once, then check the cache key.
Next, storage that behaves like a folder.
## Save money and share folders
= table|Lifecycle for invoices|Age;Class;Reason|0 to 90 days;Standard;Customers download them|90 days to 2 years;Standard-IA;Rare, but must open at once|2 to 10 years;Glacier Deep Archive;Only for an audit|After 10 years;Delete;The legal time is over
Classes have rules. Standard-IA charges for at least 30 days and for at least 128 KB per object. Millions of tiny files can therefore become more expensive there. For data with an unknown pattern, Intelligent-Tiering moves objects by itself for a small fee per object.
= cards|S3 Storage Lens and other helpers|Storage Lens: shows size, growth and old versions|Inventory: a list of all objects|Unfinished uploads: invisible, but you pay|Rule: delete unfinished uploads after 7 days
Large files are uploaded in parts. If an upload stops in the middle, the parts stay in the bucket, and you do not see them in the normal list. One short lifecycle rule removes them. It is one of the easiest savings in AWS.
= table|Shared folders|Service;For|Amazon EFS;Linux servers, containers and Lambda, grows by itself|Amazon FSx for Windows File Server;Windows servers and Active Directory|Amazon FSx for NetApp ONTAP, OpenZFS, Lustre;Special needs and very high speed
EFS can be used from several zones at once. Each subnet needs a mount target, and its security group must allow port 2049. If a server hangs when it opens the folder, look at this port first.
= flow|Should it be a shared folder at all?|Old program needs a folder: EFS or FSx|New program: use S3 directly|Many small changes in one file: a database
A shared folder feels familiar, but it connects your servers to each other. For new programs, S3 is cheaper and simpler. Use a folder when a program cannot be changed or when it really needs the functions of a file system.
= ask|A bucket holds 40 million files of 5 KB each. Somebody wants to move them to Standard-IA. What do you say?|It may cost more, because each is charged as 128 KB|It is always cheaper|It is not possible|The minimum size makes tiny files expensive in this class.
You know where files belong. Next, look deeper into databases.
* A role from another account must read your bucket. What is needed?|An Allow in the bucket policy and in the other account|Only an Allow in the other account|A public bucket|Both sides must agree.
* What does origin access control do?|It lets only your CloudFront distribution read the private bucket|It speeds up uploads|It deletes old versions|Customers cannot go directly to the bucket.
* In which Region must a certificate for CloudFront be?|us-east-1|The Region of the bucket|The Region of the customer|CloudFront reads its certificates from US East (N. Virginia).
* What happens to a KMS key during the waiting period before deletion?|It cannot be used, and you can cancel the deletion|It works normally|It is already destroyed|Programs that still need the key fail during this time and warn you.
* What do you pay for although you do not see it in the normal list of a bucket?|Unfinished multipart uploads|Bucket names|Folder names|A lifecycle rule can remove them after some days.
# Databases in depth|AWS • Best practices for Amazon RDS|https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_BestPractices.html
## Run a relational database well
= table|RDS or Aurora?|Question;Amazon RDS;Amazon Aurora|Engines;PostgreSQL, MySQL, MariaDB, SQL Server, Oracle, Db2;Compatible with PostgreSQL or MySQL|Storage;One volume, a second one for the standby;Copies in three zones, grows by itself|Read copies;Separate copies, small delay;Share the storage, very small delay
RDS is a well-known database, looked after by AWS. Aurora keeps the language of PostgreSQL or MySQL but uses its own storage. The shop starts with RDS for PostgreSQL. If it needs many read copies or very fast failover, it will compare the price of Aurora.
= cards|Watch these numbers|Processor and free memory|Free storage: never let it reach zero|Number of connections|Delay of the read replica
A full disk stops the database completely. Turn on storage autoscaling with an upper limit, and set an alarm for free space as well. CloudWatch Database Insights shows which queries take the most time. Often one missing index is the cause of all the trouble.
= flow|Find a slow query|Database Insights: which query uses the most time?|EXPLAIN: does it read the whole table?|Index: on the column in the condition|Measure again
A table with a million orders and no index is like a book without a table of contents. To find one order, the database reads every page. An index makes reading fast, but each write becomes a little slower. So create the ones you need, not one for each column.
= table|Changes and updates|Change;Effect|Minor version;Short break in the maintenance window|Major version;Test first, some functions may change|Larger instance;Short break, with Multi-AZ through failover|Parameter;Some work at once, others need a restart
Look for the word “pending reboot” if a setting does not seem to work. For large upgrades, RDS Blue/Green Deployments create a copy with the new version. You test it, then switch, usually within about a minute.
= ask|The database is slow, but its processor is calm. Many queries wait for one that reads a whole table. What helps first?|An index for this query|A larger server|A second VPC|A bigger machine would still read the whole table.
Next, connect the application safely.
## Connections and passwords
= flow|Where does the password live?|Secrets Manager: stores and changes it|Application: asks with its role|RDS: accepts the current password|CloudTrail: records each request
RDS can create the main password in Secrets Manager and change it regularly. No person has to know it. The application asks for the secret when it starts and again when a connection is refused, because the password may just have changed.
= table|Database user for each job|User;May|shop_app;Read and write orders|shop_report;Only read, on the replica|shop_admin;Change tables, only during releases
Do not let the application work as the main user. If somebody finds a weakness in the shop, the attacker gets only the rights of shop_app. The report user cannot change an order, not even by mistake.
= flow|Too many connections|100 Lambda copies: 100 connections|RDS Proxy: shares a small pool|Database: 20 busy connections
Each connection needs memory in the database. Servers keep a small pool and reuse it. Many short-lived functions cannot do this well. RDS Proxy keeps the pool for them. It also makes a failover faster for the application, because it holds the connections while the database changes.
= code|Test the connection from inside the network
> aws ssm start-session --target $INSTANCE_ID
> # now on the server:
> nc -zv shop-db.abc123.eu-central-1.rds.amazonaws.com 5432
The database has no public address, so you cannot test it from your laptop. Start a session on an application server and test the port there. If the port opens but the sign-in fails, the network is fine, and you look at the user, the password or the TLS setting.
= ask|Every evening the database reports “too many connections”. The application runs on Lambda. What is a good solution?|RDS Proxy|Open the database to the internet|A longer password|The proxy shares a small number of database connections between many functions.
Some data does not need a relational database. That comes next.
## DynamoDB: start with the question
= table|Design from the questions|Question of the shop;Key|Show basket of customer 17;CUSTOMER#17|Show the orders of customer 17, newest first;CUSTOMER#17 and the date|Show order 1001;An index on the order number
With a relational database you design tables first and ask later. With DynamoDB you do it the other way round. Write down all questions, then choose keys that answer each one with a single request. If the questions are not known yet, use a relational database.
= flow|Partition key and sort key|Partition key: which group? CUSTOMER#17|Sort key: which order inside? 2026-12-29#1001|Query: all items of the group in order|Scan: reads everything, avoid it
A Query goes directly to one group. A Scan reads the whole table and then throws most of it away, and you pay for everything that was read. If your program needs a Scan for a normal customer action, the key does not fit the question.
= table|Hot partitions|Key;Result|Date of today;All writes hit one place|Country;Germany is overloaded, others are idle|Customer number;Work is spread well
One partition can deliver up to 3,000 read units and 1,000 write units per second. More capacity for the table does not help if everyone wants the same key. Choose a key with many different values that are used equally.
= cards|Useful functions|On-demand mode: pay per request, no planning|Time to live: old baskets are deleted for you|Conditional write: only if stock is above zero|Streams: tell others about each change
The conditional write is important for a shop. Two customers want the last mug. Both requests say “reduce the stock, but only if it is above zero”. DynamoDB lets the first one through and refuses the second. Without the condition, you would sell a mug that you do not have.
= ask|An app reads its table with a Scan each time a customer opens the basket. The bill rises. What is the real problem?|The key does not fit the question|The table is in the wrong class|The customers have too many baskets|With the customer number as partition key, a Query reads only one basket.
Next, avoid asking the same question a thousand times.
## Cache and backup strategy
= flow|Cache-aside with ElastiCache|Ask the cache|Found: answer at once|Not found: ask the database, store for 60 seconds|Answer
Amazon ElastiCache offers Valkey, Redis OSS and Memcached. The home page of the shop asks for the same ten best-selling mugs again and again. With a cache time of 60 seconds, the database answers once per minute, not 300 times per second.
= table|Problems with caches|Problem;Answer|Old price in the cache;Short time, or delete the entry when the price changes|All entries end at the same moment;Add a random number of seconds|The cache is down;The shop must still work, only slower
The last line needs a test. If the database cannot carry the full load without the cache, then the cache is not a helper any more. It is a part that must never fail. Then it needs a second node in another zone.
= table|A backup plan for all data|Data;Backup;Kept for|Orders in RDS;Automatic, with point-in-time restore;35 days|Baskets in DynamoDB;Point-in-time recovery;Up to 35 days|Photos and invoices in S3;Versioning, copy in another account;As the law says
AWS Backup can manage many services in one place and store copies in another account. With Vault Lock, nobody can delete the backups before their time, not even an administrator. This protects you from attackers who want money for your data.
= steps|Test the restore, not the backup|Choose a random day|Restore into a test network|Count the orders and compare with a report|Measure the time|Delete the test database
A green tick beside “backup completed” proves only that something was stored. Do this test at least every three months, and after each large change of the database.
= ask|The cache fails and the whole shop stops. What did the design miss?|The database cannot carry the load without the cache, and nobody tested it|The cache was too fast|S3 versioning|Either the database must handle it, or the cache needs a second node.
Your data is in good hands. Next, connect the parts with events.
* How does Aurora store its data?|Copies in three zones, separate from the database servers|On one EBS volume|In your S3 bucket|The servers share this storage, so new read copies are quick.
* What should the application do when a database password is refused?|Ask Secrets Manager again and retry|Use the main user|Stop for ever|The secret may have been changed a moment ago.
* Which DynamoDB operation reads the complete table?|Scan|Query|GetItem|You pay for everything it reads, even for items that are thrown away.
* Two customers buy the last mug at the same moment. What prevents an error?|A conditional write|A longer cache time|A larger table|The second request fails because the condition is no longer true.
* Which feature stops an administrator from deleting backups too early?|AWS Backup Vault Lock|A read replica|Time to live|The lock enforces the time for everyone.
# Serverless and containers|AWS • Using Lambda with Amazon SQS|https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html
## Write a good Lambda function
= code|A small function in Python
> import json
>
> def handler(event, context):
>     for record in event["Records"]:
>         order = json.loads(record["body"])
>         print(json.dumps({"orderId": order["id"],
>                           "status": "email queued"}))
>     return {"ok": True}
AWS calls the function handler and gives it an event. The event is a piece of data that says what happened. This one contains messages from a queue. The function prints one line per order, and the line appears in CloudWatch Logs. There is no web server and no loop that waits.
= flow|The life of a function|Cold start: load code, connect|Handler runs: your work|Environment waits: ready for the next call|Later: AWS removes it
Code outside of the handler runs only at the cold start. Put connections and settings there, so the next calls are faster. Do not keep customer data in global variables, because the same environment serves many customers one after the other.
= table|Settings that matter|Setting;Meaning;Advice|Memory;Also gives more processor;Test some sizes, more can be cheaper|Timeout;Stops the function;A little above the normal time|Reserved concurrency;Upper limit of copies;Protects the database|Role;What the function may do;One role for each function
More memory means more processor power. A function with twice the memory often needs half the time. The cost is then the same, and customers wait less. The normal limits today are 30 minutes and 10,240 MB.
= cards|Three ways to call a function|Waiting: a web request wants an answer|Not waiting: S3 reports a new photo|From a queue: Lambda collects messages in groups
The way of calling decides what happens after an error. In the first case the caller must try again. In the second case Lambda tries two more times and can then pass the event on. In the third case the message returns to the queue.
= ask|A function opens a new database connection in each call and is slow. What do you change first?|Open the connection outside of the handler and reuse it|Increase the timeout|Add a second VPC|The environment stays alive between calls, so the connection can be used again.
Next, give the function a web address.
## Build an API
= flow|One request through API Gateway|Client: GET /orders/1001|API Gateway: checks token and limits|Lambda: reads the order|DynamoDB or RDS|Answer as JSON
Amazon API Gateway receives web requests and calls your function. It can check who the caller is, limit the number of requests and record them. You do not need a server at any point. An Application Load Balancer or a function URL can also call Lambda, with fewer functions.
= table|HTTP API or REST API?|Need;Choice|Simple, low price, JWT sign-in;HTTP API|Request checks, API keys with usage plans, private API;REST API|Two-way connection;WebSocket API
Start with an HTTP API. Move to a REST API if you need one of its special functions. The names are confusing, because both speak HTTP and both can follow the REST style.
= flow|Who are you, and is it yours?|Customer signs in: Amazon Cognito gives a token|API Gateway: is the token valid?|Function: does order 1001 belong to this customer?|Answer or 404
API Gateway checks only the first half. The second question belongs in your code. A valid customer may ask for the order of another customer simply by changing the number in the address. This is one of the most common security mistakes in web applications.
= cards|Protect yourself from too much traffic|Throttling: a limit per second for the API|Code 429: “too many requests”|Client: waits a little longer after each try|WAF: blocks harmful patterns
When many clients repeat a failed request at once, they make the problem worse. Good clients wait 1, 2, 4 and 8 seconds and add a random part. This is called exponential backoff with jitter. AWS SDKs do it for you.
= ask|A signed-in customer changes /orders/1001 to /orders/1002 and sees a stranger’s order. Which check is missing?|The function must compare the owner of the order with the customer|The certificate|The cold start setting|A valid token proves who somebody is. It does not prove that the order is theirs.
Not all work should happen while the customer waits.
## Queues and events
= flow|The order email|Shop: message to SQS|Queue: keeps it up to 14 days|Lambda: takes up to 10 messages|Success: message is deleted
The shop answers the customer as soon as the message is in the queue. If the email service is down for an hour, nothing is lost. By default, a queue keeps messages for 4 days. You can choose up to 14.
= flow|What the visibility timeout does|Worker takes the message|Message becomes invisible for others|Worker finishes: deletes it|Worker fails: it appears again
If the time is too short, the message appears again while the first worker is still busy, and the customer gets two emails. AWS recommends a visibility timeout of at least six times the timeout of your Lambda function.
= steps|Make repeated messages harmless|Take the order number from the message|Try to store “email sent” with a condition|Already there? Stop without an error|Not there? Send the email|Delete the message
Standard queues deliver each message at least once, so sometimes twice. A program that can process the same message twice without harm is called idempotent. A FIFO queue keeps the order and removes duplicates within five minutes, but your program can still fail after the work and before the delete.
= table|Failures in a group|Without the setting;With partial batch response|One of 10 messages fails;One of 10 messages fails|All 10 come back;Only the failed one comes back
Turn on ReportBatchItemFailures and return the numbers of the failed messages. Otherwise nine customers get a second email because of one bad address. After some tries, the bad message moves to the dead-letter queue. Set an alarm for the first message in it.
= ask|A function needs up to 60 seconds. What is a good visibility timeout for its queue?|6 minutes|30 seconds|60 seconds|Six times the function timeout leaves room for retries inside Lambda.
For longer or steady work, use containers.
## Run containers on ECS with Fargate
= table|The words of ECS|Word;Meaning|Task definition;The recipe: image, processor, memory, ports|Task;One running copy|Service;Keeps the wanted number of tasks alive|Cluster;The place where services run
You describe what you want, for example four tasks of version 12 in three zones. The service compares this with reality all the time. If a task stops, the service starts a new one. With Fargate you see no servers at all.
= table|Two roles that people mix up|Role;Used by;For|Task execution role;ECS itself;Get the image, write logs, read secrets at the start|Task role;Your program;Read S3, write to SQS
If a task does not start and the message speaks about the image or a secret, look at the execution role. If the task runs but your program gets AccessDenied, look at the task role.
= code|Build an image and send it to Amazon ECR
> aws ecr get-login-password | docker login \
>   --username AWS --password-stdin $REGISTRY
> docker build -t shop:12 .
> docker tag shop:12 $REGISTRY/shop:12
> docker push $REGISTRY/shop:12
Give each version its own tag and never use “latest” in production. If you must go back, you need to know exactly which image was running yesterday. Turn on scanning in ECR. It reports known weak points in the packages of your image.
= flow|A release that stops itself|New tasks start next to the old ones|Health checks pass: old ones leave|Health checks fail: circuit breaker|ECS returns to the last good version
The deployment circuit breaker of ECS notices when new tasks do not become healthy. With rollback turned on, it goes back to the last completed deployment by itself. It sees only health checks. For “orders have dropped”, connect a CloudWatch alarm to the deployment.
= ask|A task runs, but the program cannot read from S3. Which role do you check?|The task role|The task execution role|The root user|The program uses the task role. ECS uses the execution role to start the task.
You have seen all ways to run code. Next, protect the system.
* What runs only at the cold start of a Lambda function?|The code outside of the handler|The handler|The role|Open connections there and reuse them.
* What does an API client do after code 429?|Wait longer after each try and add a random part|Repeat at once, many times|Sign out|This prevents all clients from coming back at the same moment.
* What does idempotent mean?|Doing it twice has the same result as doing it once|It runs only at night|It never fails|This makes repeated messages harmless.
* An ECS task cannot get its image from ECR. Which role is responsible?|The task execution role|The task role|The role of the customer|ECS itself loads the image.
* Why is the tag “latest” a bad idea in production?|You cannot tell which version is running or go back safely|It is slower|It costs more|A clear number belongs to exactly one image.
# Security in daily work|AWS • IAM policy evaluation logic|https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html
## Understand why access is allowed or denied
= flow|How AWS decides, in short|Any explicit Deny? Then no|Is it above a limit (SCP, boundary)? Then no|Is there an Allow? Then yes|Nothing found? Then no
This is a simplified picture for one account, and it solves most cases. Bucket policies and access from other accounts add more rules, which you can read in the linked documentation. Remember the first and the last line. A Deny always wins, and silence means no.
= table|Limits and rights|Kind;Gives rights?;Use|Identity policy;Yes;What a role may do|Resource policy;Yes;Who may use this bucket, queue or key|SCP;No, only a limit;Rules for whole accounts|Permissions boundary;No, only a limit;Limit for roles that teams create themselves
A permissions boundary is useful when developers may create roles on their own. They can give a new role any right inside the boundary, but never more. So nobody can create an administrator by the back door.
= cards|Tools that help|Policy simulator: test without doing it|IAM Access Analyzer: finds access from outside|Last accessed: shows unused rights|Policy generation: suggests a policy from real use
Access Analyzer is a good first step in an old account. It lists every bucket, role and key that somebody outside of your account can reach. Go through the list and ask for each line whether this is wanted.
= steps|Make a role smaller, safely|Look at “last accessed” for each service|Remove services not used for 90 days|Test the program in the test account|Change production and watch for AccessDenied|Keep the old policy for a quick way back
Think of rare tasks before you remove something. A yearly report needs its right only in January. Ask the owner, and write a comment into the template that explains the right.
= ask|A role has an Allow for deleting objects. The bucket policy has a Deny for everyone except the backup role. Can the role delete?|No, the explicit Deny wins|Yes, the role has an Allow|Only small files|It does not matter where the Deny stands.
Next, find out who did what.
## Records and detection
= table|Three questions, three services|Question;Service|Who called which AWS function?;AWS CloudTrail|How did this setting change over time?;AWS Config|Does something look like an attack?;Amazon GuardDuty
CloudTrail is like the visitor book at the door. Config is like a photo album of your settings. GuardDuty is like a guard who knows typical burglars. You need all three, because each one answers a question that the others cannot.
= code|Who deleted the security group?
> aws cloudtrail lookup-events \
>   --lookup-attributes \
>     AttributeKey=EventName,AttributeValue=DeleteSecurityGroup \
>   --query "Events[].[EventTime,Username,EventId]" \
>   --output table
The event history keeps management events of the last 90 days in each Region without extra setup. Create a trail that writes to a bucket in the security account if you need more time. Reading single objects in S3 is a data event. It is recorded only if you turn it on, and it costs extra.
= table|Rules that watch your settings|AWS Config rule;Finds|s3-bucket-public-read-prohibited;Buckets that the public can read|encrypted-volumes;Disks without encryption|restricted-ssh;Port 22 open to everyone|rds-multi-az-support;Databases without a standby
Security Hub collects the findings of these services and compares your account with known standards. On the first day you may see hundreds of findings. Do not panic. Sort by severity, begin with everything that is open to the internet, and fix causes in the template and not one resource at a time.
= flow|From finding to action|GuardDuty: key used from a strange place|EventBridge: rule for high severity|Message to the team, ticket is created|Person decides, runbook helps
Automatic reactions are possible, for example to isolate a server. Start with messages and learn which findings are real. An automatic reaction to a false alarm can stop your shop just as well as an attacker can.
= ask|You need to know who read one certain object in S3 yesterday. Normal CloudTrail history shows nothing. Why?|Reading objects is a data event, which must be turned on|CloudTrail keeps only one hour|S3 has no security|Turn on data events for sensitive buckets before you need them.
Next, protect the front door.
## Protect the website
= table|Layers at the edge|Threat;Protection|Flood of simple packets;AWS Shield Standard, included|Bots that try passwords;WAF rate rule for /login|Database commands in forms;WAF managed rules and safe code|Traffic that goes around CloudFront;Allow only CloudFront to reach the origin
AWS WAF can stand in front of CloudFront, an Application Load Balancer or an API. Start with the managed rule groups from AWS. They cover well-known attacks and are updated for you.
= steps|Turn on a WAF rule without hurting customers|Set the rule to “Count”|Look at the matches for some days|Make exceptions for good traffic|Change to “Block”|Watch the orders
A rule that is too strict can block real customers, and they will not call you. They will simply buy somewhere else. Count first. Then you know what would have been blocked.
= cards|Safe code is still needed|Use parameters for database queries|Check every value that comes from outside|Escape text before you show it|Keep libraries up to date
A firewall recognises known patterns. An attacker can write them differently. The real solution for a harmful search text is a database query that treats the text as text and never as a command. The firewall gives you time, not safety.
= flow|Close the side door|Internet: may reach CloudFront|CloudFront: adds a secret header or uses a VPC origin|Load balancer: accepts only this traffic
If the load balancer has a public address, an attacker can try to go to it directly and avoid your WAF. With CloudFront VPC origins the load balancer can be completely private. This is the cleaner solution for new systems.
= ask|You add a new WAF rule group in production. Which mode do you use first?|Count|Block|Delete|You see what would be blocked before customers are affected.
Last, prepare for the day when something goes wrong.
## Respond to an incident
= steps|A key was stolen: the first hour|Make the key inactive|Attach a Deny to the user or role|Search CloudTrail for everything the key did|Look in all Regions for new servers and users|Remove them, then replace keys and passwords
Do not delete the user first, because you still need the connection between the key and the records. Attackers often create a second way in, for example a new user or a role that trusts another account. If you remove only the first key, they come back.
= flow|A server behaves strangely|Take it out of the load balancer|Give it a security group without rules|Take snapshots of its disks|Analyse a copy, start a clean server
Do not switch it off at once, because the memory may contain traces. Some existing connections can continue after a change of the security group, so check this too. The customers are served by a clean server that comes from your image.
= cards|Prepare this before you need it|Contact list with phone numbers|A role for emergencies, tested|Runbooks: key, server, data leak|A lawyer or data protection contact
In the EU, the GDPR gives you 72 hours in many cases to report a leak of personal data to the authority. This time runs also at the weekend. Decide today who makes this report.
= table|A good review afterwards|Question;Example of an answer|How did they get in?;Key in a public code repository|Why was it possible?;The program used a lasting key|What do we change?;Role instead of key, check before each publish|Who and until when?;Web team, Friday
“People must be more careful” is not a change. The next person will also have a bad day. Change the system so that the same mistake is not possible or does no harm.
= ask|A stolen key is inactive now. Why do you still search all Regions?|The attacker may have created servers, users or roles there|Keys work in one Region only|To lower the bill of the last year|A second way in would make the first step useless.
Your system is protected. The last module makes the daily work easier.
* Does a service control policy give rights to a role?|No, it only sets a limit|Yes, for all roles|Only in production|The role still needs an Allow of its own.
* Which service shows how a setting has changed over time?|AWS Config|Amazon GuardDuty|AWS Shield|Config keeps a history of the settings of your resources.
* For how long does the CloudTrail event history keep management events?|90 days|7 days|10 years|Use a trail to a bucket if you need a longer time.
* Why do you start a WAF rule in Count mode?|To see which good requests it would block|Because Block costs more|To make the website faster|Real customers could otherwise be blocked without anyone noticing.
* What do you do first when an access key is stolen?|Make it inactive|Write a report|Delete all logs|Stop the damage first, then find out what happened.
# Automate, observe and control cost|AWS • CloudFormation best practices|https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/best-practices.html
## Write your first template
= code|A bucket as code
> Parameters:
>   Environment:
>     Type: String
>     AllowedValues: [test, production]
> Resources:
>   Photos:
>     Type: AWS::S3::Bucket
>     DeletionPolicy: Retain
>     Properties:
>       VersioningConfiguration:
>         Status: Enabled
> Outputs:
>   BucketName:
>     Value: !Ref Photos
This is a CloudFormation template. Parameters are questions that you answer when you use it. Resources is the list of things to create. Outputs are answers that others can use. The name of the bucket is not in the file, so AWS creates a unique one.
= cards|Words you will need|Stack: everything that one template created|!Ref: the name or ID of another resource|!GetAtt: a detail of it, such as its address|!Sub: puts values into a text
With !Ref you do not have to think about the order. If a server refers to a subnet, CloudFormation creates the subnet first. When you delete the stack, it works in the opposite direction.
= flow|What happens when something fails|Create network: done|Create database: fails|CloudFormation: goes back|The old state is restored
A stack is changed completely or not at all. Read the events of the stack from the bottom to the top and look for the first error. The later ones are usually only results of the first.
= table|Divide a large system|Stack;Changes|Network;Rarely|Database;Sometimes, with great care|Application;Every day
If everything is in one template, a small change of the website touches the same stack as the database. Put things with a different speed into different stacks. The AWS Cloud Development Kit, or CDK, lets you write the same in a programming language, and it creates CloudFormation templates for you.
= ask|A stack has 12 error messages. Which one do you read first?|The oldest one|The newest one|The longest one|The first failure is the cause, and most others follow from it.
Next, let a machine apply the templates.
## A pipeline for each change
= flow|From commit to production|Commit: a colleague has reviewed it|Build and unit tests|Deploy to test, automatic checks|Approval|Production, step by step
The same package moves through all stages. Never build again for production, because the result could differ. Only the settings change. AWS CodePipeline and CodeBuild can do this, and so can tools such as GitHub Actions.
= flow|No lasting key in the pipeline|GitHub Actions: shows a signed token|IAM: trusts this repository and branch|Role: temporary rights to deploy
Many attacks go through the pipeline, because it has great power. With OpenID Connect, the pipeline gets a short-lived role, and no key is stored. Limit the trust policy to one repository and one branch. Otherwise a stranger’s copy of the project might use your role.
= cards|Checks that find mistakes early|cfn-lint: errors in the template|cfn-guard: company rules, for example encryption|Secret scan: keys in the code|Package scan: known weak points
A mistake that is found on the laptop costs a minute. The same mistake in production costs an evening. Put the fastest checks first, so people get an answer while they still remember what they wrote.
= table|Who may deploy what?|Environment;Who starts it?;Approval|Test;Every developer;None|Production;The pipeline only;A second person
If people can also change production by hand, the pipeline is only a suggestion. Give them read access and an emergency role that raises an alarm. After an emergency change, write the same change into the template on the next day.
= ask|Why should the trust policy name one repository and one branch?|So that no other project can use the deployment role|To make the build faster|Because AWS allows only one branch|The role can change production, so only the right pipeline may use it.
Now look at the finished system from above.
## Dashboards, alarms and traces
= table|One dashboard, three rows|Row;Shows|1. Customers;Orders, errors, response time|2. Application;Healthy targets, queue length, function errors|3. Data;Connections, free storage, replica delay
When the phone rings, you look at the first row. If it is red, go down to find the reason. If it is green, the caller may have a different problem. A dashboard with 60 graphs helps nobody at three in the morning.
= flow|A trace shows the way of one request|CloudFront: 20 ms|API: 15 ms|Function: 900 ms, of which database 840 ms|Answer
Without a trace, three teams say “our part is fast”. The trace shows where the time went. AWS X-Ray and the application functions of CloudWatch collect traces. OpenTelemetry is an open standard, so you are not tied to one tool.
= cards|A queue needs two alarms|Age of the oldest message: customers wait|Messages in the dead-letter queue: more than 0|Not the length alone: 5,000 can be normal|Test: send a broken message
The length of a queue says little. If 5,000 messages are processed in ten seconds, everything is fine. If one message is two hours old, somebody has been waiting for two hours. So watch the age.
= table|Combine alarms|Alarm;Action|One server is down;Note for tomorrow, the group repairs it|Errors above 1% and orders falling;Wake somebody|Test system has problems;Message during working hours
CloudWatch can join alarms with AND and OR into a composite alarm. Wake a person only if customers are affected and a person can do something. Everything else can wait until the morning.
= ask|A queue has 5,000 messages, and the oldest one is 8 seconds old. What do you do?|Nothing, the workers keep up|Wake the team|Delete the queue|The age shows that the messages are processed quickly.
Finally, look at the bill once more.
## Review cost and design every month
= steps|One hour each month|Open Cost Explorer, compare with last month|Look at the three largest services|Look at the three largest changes|Check resources without tags|Choose one saving, name an owner
Do it together with the people who build the system. They know why a number has changed. A saving that nobody owns will not happen. Cost Anomaly Detection can also warn you between two meetings when a cost rises in an unusual way.
= table|Typical savings, in a good order|Saving;Risk|Delete unused disks, addresses, snapshots;Low, check the owner|Stop test systems at night;Low|S3 through a gateway endpoint;Low|Smaller servers;Medium, measure first|Savings Plan;A promise for 1 or 3 years
Begin at the top. The first three lines often save more than people expect, and nobody notices a difference. Calculate the saving in money per month and the work in hours. Then the choice is easy.
= table|The six pillars as questions|Pillar;Question for the shop|Operational excellence;When was the last exercise?|Security;Who can delete the backups?|Reliability;Does it survive the loss of a zone?|Performance;What is our p95 today?|Cost;What does one order cost us?|Sustainability;What runs without being used?
The AWS Well-Architected Tool in the console leads you through such questions and keeps the answers. Do it once a year and before each large change. The value is in the discussion, not in the report.
= flow|The whole shop on one line|CloudFront and WAF|Load balancer in three zones|Containers with a task role|RDS Multi-AZ, S3 and SQS|CloudWatch, CloudTrail, budget
Explain this line aloud in two minutes. Say for each part why it is there, what happens when it fails, and what it costs. Then do the labs and the project. After that you can show your own work in an interview and defend each decision.
= ask|Which number connects technology and business best?|The cost per order|The number of servers|The length of the template|If the cost per order falls while the shop grows, the design works.
Congratulations. You have finished all lessons of this course.
* What does DeletionPolicy: Retain do?|It keeps the resource when the stack is deleted|It makes the resource public|It creates a backup every day|Use it for resources that hold data.
* Why do you put the database and the website in different stacks?|They change at a different speed and with a different risk|A stack can hold only one resource|To pay less|A daily change of the website should not touch the database.
* How does a modern pipeline get access to AWS?|With a short-lived role through OpenID Connect|With the root user|With a key in the code|No lasting secret is stored in the pipeline.
* Which value shows best that customers wait for a queue?|The age of the oldest message|The number of messages|The name of the queue|A long queue can be fine if it moves quickly.
* What do you do on the day after an emergency change by hand?|Write the same change into the template|Nothing|Delete the stack|Otherwise the next release may undo the repair.
@ Protect and recover a file in S3|Create a private bucket with versioning, delete a file by accident and get it back.|25|Very small. A few tiny files in S3 normally cost less than one cent. Clean up at the end.|An AWS account that you are allowed to use for practice. Open AWS CloudShell in the console, so that you do not need access keys on your computer.
+ Create a bucket with a unique name|Bucket names are shared by all AWS customers, so add your account number and a random number.|The second command prints your new bucket’s name.
> BUCKET=tcm-lab-$(aws sts get-caller-identity --query Account --output text)-$RANDOM
> aws s3 mb s3://$BUCKET
+ Check that the bucket is private|You did not set anything yet. Look at what AWS did by default.|All four settings are true.
> aws s3api get-public-access-block --bucket $BUCKET
+ Turn on versioning and save two versions|Save a price list, change the price and save it again.|The list shows two versions of prices.txt, and one has IsLatest set to true.
> aws s3api put-bucket-versioning --bucket $BUCKET --versioning-configuration Status=Enabled
> echo "mug=10" > prices.txt
> aws s3 cp prices.txt s3://$BUCKET/prices.txt
> echo "mug=12" > prices.txt
> aws s3 cp prices.txt s3://$BUCKET/prices.txt
> aws s3api list-object-versions --bucket $BUCKET --prefix prices.txt
+ Delete the file by accident|Before you run this, predict what the version list will show.|The normal list is empty. The version list still has both versions and now also a delete marker.
> aws s3 rm s3://$BUCKET/prices.txt
> aws s3 ls s3://$BUCKET/
> aws s3api list-object-versions --bucket $BUCKET --prefix prices.txt
+ Bring the file back|Remove the delete marker. This does not remove the data below it.|The last command prints mug=12.
> MARKER=$(aws s3api list-object-versions --bucket $BUCKET --prefix prices.txt --query "DeleteMarkers[0].VersionId" --output text)
> aws s3api delete-object --bucket $BUCKET --key prices.txt --version-id $MARKER
> aws s3 cp s3://$BUCKET/prices.txt -
+ Clean up|Check that BUCKET still holds the name of your practice bucket. The first command deletes every version in it, and this cannot be undone. Then remove the empty bucket.|The last command no longer lists your practice bucket.
> echo $BUCKET
> aws s3api delete-objects --bucket $BUCKET --delete "$(aws s3api list-object-versions --bucket $BUCKET --query '{Objects: Versions[].{Key: Key, VersionId: VersionId}}' --output json)"
> aws s3 rb s3://$BUCKET
> aws s3 ls
@ Build a small private network|Create a VPC with one public and one private subnet, and let only the web group reach the application port.|35|None for the resources in this lab. It does not create servers, public addresses or a NAT gateway, which do cost money.|An AWS practice account and AWS CloudShell. Keep the same window open, because the commands use names from earlier steps.
+ Create the network and two subnets|The names VPC, PUB and PRIV keep the IDs for later steps.|The last command shows 251 free addresses for each subnet, not 256.
> VPC=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 --query Vpc.VpcId --output text)
> PUB=$(aws ec2 create-subnet --vpc-id $VPC --cidr-block 10.20.1.0/24 --query Subnet.SubnetId --output text)
> PRIV=$(aws ec2 create-subnet --vpc-id $VPC --cidr-block 10.20.11.0/24 --query Subnet.SubnetId --output text)
> aws ec2 describe-subnets --subnet-ids $PUB $PRIV --query "Subnets[].[CidrBlock,AvailableIpAddressCount]" --output table
+ Give one subnet a route to the internet|Create an internet gateway, then a route table that uses it. Connect that table only to the public subnet.|One route table has a route to 0.0.0.0/0 through an address that starts with igw. The main table has only the local route.
> IGW=$(aws ec2 create-internet-gateway --query InternetGateway.InternetGatewayId --output text)
> aws ec2 attach-internet-gateway --internet-gateway-id $IGW --vpc-id $VPC
> RT=$(aws ec2 create-route-table --vpc-id $VPC --query RouteTable.RouteTableId --output text)
> aws ec2 create-route --route-table-id $RT --destination-cidr-block 0.0.0.0/0 --gateway-id $IGW
> aws ec2 associate-route-table --route-table-id $RT --subnet-id $PUB
> aws ec2 describe-route-tables --filters Name=vpc-id,Values=$VPC --query "RouteTables[].Routes[].[DestinationCidrBlock,GatewayId]" --output table
+ Create groups for web and application|The application group accepts port 8080 only from members of the web group.|The rule for the application group shows a group ID as its source, not an address range.
> WEB=$(aws ec2 create-security-group --group-name web --description "Web tier" --vpc-id $VPC --query GroupId --output text)
> APP=$(aws ec2 create-security-group --group-name app --description "Application tier" --vpc-id $VPC --query GroupId --output text)
> aws ec2 authorize-security-group-ingress --group-id $WEB --protocol tcp --port 443 --cidr 0.0.0.0/0
> aws ec2 authorize-security-group-ingress --group-id $APP --protocol tcp --port 8080 --source-group $WEB
> aws ec2 describe-security-group-rules --filters Name=group-id,Values=$APP --query "SecurityGroupRules[?!IsEgress].[FromPort,ReferencedGroupInfo.GroupId,CidrIpv4]" --output table
+ Review your own work|Answer in your notes. Which subnet can a customer reach? What would change if someone connected the public route table to the private subnet? Which rule stops a report server from calling the application?|Your answers name a route or a rule as evidence, not a resource name.
+ Clean up|Delete in this order, because AWS refuses to delete a resource that something else still uses.|The last command prints an empty list.
> aws ec2 delete-security-group --group-id $APP
> aws ec2 delete-security-group --group-id $WEB
> aws ec2 delete-subnet --subnet-id $PUB
> aws ec2 delete-subnet --subnet-id $PRIV
> aws ec2 delete-route-table --route-table-id $RT
> aws ec2 detach-internet-gateway --internet-gateway-id $IGW --vpc-id $VPC
> aws ec2 delete-internet-gateway --internet-gateway-id $IGW
> aws ec2 delete-vpc --vpc-id $VPC
> aws ec2 describe-vpcs --filters Name=cidr,Values=10.20.0.0/16 --query "Vpcs[].VpcId"
@ Process orders with a queue and a function|Send orders through a queue to a Lambda function, break one message on purpose and find it again.|45|Very small. A few messages and function runs normally cost nothing or less than one cent. Clean up at the end.|An AWS practice account where you may create IAM roles, and AWS CloudShell. Do the first lab before this one. Keep the same window open.
+ Create a role for the function|The trust policy names the Lambda service. The attached policy allows reading from queues and writing logs, and nothing else.|The last command prints an address that ends with role/tcm-order-lab.
> aws iam create-role --role-name tcm-order-lab --assume-role-policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
> aws iam attach-role-policy --role-name tcm-order-lab --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaSQSQueueExecutionRole
> ROLE=$(aws iam get-role --role-name tcm-order-lab --query Role.Arn --output text)
> echo $ROLE
+ Create a queue and a place for failed messages|After two failed tries, a message moves to the second queue. The visibility timeout is 30 seconds, which is six times the timeout of the function.|The last command prints an address that ends with tcm-orders.
> DLQ=$(aws sqs create-queue --queue-name tcm-orders-failed --query QueueUrl --output text)
> DLQ_ARN=$(aws sqs get-queue-attributes --queue-url $DLQ --attribute-names QueueArn --query Attributes.QueueArn --output text)
> cat > queue.json <<EOF
> {"VisibilityTimeout":"30","RedrivePolicy":"{\"deadLetterTargetArn\":\"$DLQ_ARN\",\"maxReceiveCount\":\"2\"}"}
> EOF
> QUEUE=$(aws sqs create-queue --queue-name tcm-orders --attributes file://queue.json --query QueueUrl --output text)
> QUEUE_ARN=$(aws sqs get-queue-attributes --queue-url $QUEUE --attribute-names QueueArn --query Attributes.QueueArn --output text)
> echo $QUEUE_ARN
+ Write and create the function|Read the code before you run it. Find the line that reports a failed message.|The last command prints Active. If you see an error that the role cannot be assumed, wait ten seconds and repeat the create command.
> cat > app.py <<'EOF'
> import json
> def handler(event, context):
>     failed = []
>     for record in event["Records"]:
>         try:
>             order = json.loads(record["body"])
>             print(json.dumps({"orderId": order["id"], "status": "email queued"}))
>         except Exception as error:
>             print(json.dumps({"message": record["messageId"], "error": str(error)}))
>             failed.append({"itemIdentifier": record["messageId"]})
>     return {"batchItemFailures": failed}
> EOF
> zip app.zip app.py
> aws lambda create-function --function-name tcm-orders --runtime python3.13 --role $ROLE --handler app.handler --timeout 5 --zip-file fileb://app.zip --query State
> aws lambda wait function-active-v2 --function-name tcm-orders
> aws lambda get-function-configuration --function-name tcm-orders --query State --output text
+ Connect the queue and send good orders|Lambda now looks for messages by itself. You do not call the function.|After about a minute, the log shows the order numbers 1001 and 1002.
> MAPPING=$(aws lambda create-event-source-mapping --function-name tcm-orders --event-source-arn $QUEUE_ARN --function-response-types ReportBatchItemFailures --query UUID --output text)
> aws sqs send-message --queue-url $QUEUE --message-body '{"id": 1001}'
> aws sqs send-message --queue-url $QUEUE --message-body '{"id": 1002}'
> aws logs tail /aws/lambda/tcm-orders --since 10m
+ Send a broken message|This text is not JSON. Predict where the message will be after two minutes. Then look.|The log shows an error, normally two times. The number of messages in the second queue becomes 1. It can take a few minutes, so repeat the last command.
> aws sqs send-message --queue-url $QUEUE --message-body 'this is not an order'
> aws logs tail /aws/lambda/tcm-orders --since 5m
> aws sqs get-queue-attributes --queue-url $DLQ --attribute-names ApproximateNumberOfMessages
+ Explain what you saw|Answer in your notes. What would happen without the second queue? Which alarm would you create? What must change so that a repeated order does not send two emails?|Your answer names the dead-letter queue, an alarm for more than 0 messages in it, and a check that uses the order number.
+ Clean up|Delete everything that you created. Logs stay unless you delete them too.|The last command prints an empty list or shows no tcm-orders queue. Deleted queues can still appear for up to a minute.
> aws lambda delete-event-source-mapping --uuid $MAPPING
> aws lambda delete-function --function-name tcm-orders
> aws sqs delete-queue --queue-url $QUEUE
> aws sqs delete-queue --queue-url $DLQ
> aws iam detach-role-policy --role-name tcm-order-lab --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaSQSQueueExecutionRole
> aws iam delete-role --role-name tcm-order-lab
> aws logs delete-log-group --log-group-name /aws/lambda/tcm-orders
> aws sqs list-queues --queue-name-prefix tcm-orders
@ Change a system safely with CloudFormation|Create a stack from a template, read two change sets, and find a change that somebody made by hand.|40|Very small. An empty bucket and a queue without messages normally cost nothing. Clean up at the end.|An AWS practice account and AWS CloudShell. Keep the same window open.
+ Write the template|It describes one bucket and one queue. The two parameters are the values you will change later.|The last command prints the two parameters and no error.
> cat > shop.yaml <<'EOF'
> Parameters:
>   KeepDays:
>     Type: Number
>     Default: 30
>   QueueName:
>     Type: String
>     Default: tcm-stack-orders
> Resources:
>   Photos:
>     Type: AWS::S3::Bucket
>     Properties:
>       VersioningConfiguration:
>         Status: Enabled
>       LifecycleConfiguration:
>         Rules:
>           - Id: old-versions
>             Status: Enabled
>             NoncurrentVersionExpiration:
>               NoncurrentDays: !Ref KeepDays
>   Orders:
>     Type: AWS::SQS::Queue
>     Properties:
>       QueueName: !Ref QueueName
>       VisibilityTimeout: 30
> Outputs:
>   QueueUrl:
>     Value: !Ref Orders
> EOF
> aws cloudformation validate-template --template-body file://shop.yaml --query "Parameters[].ParameterKey"
+ Create the stack|CloudFormation creates both resources and chooses a unique name for the bucket.|The table shows two resources with the status CREATE_COMPLETE.
> aws cloudformation deploy --stack-name tcm-shop-lab --template-file shop.yaml
> aws cloudformation describe-stack-resources --stack-name tcm-shop-lab --query "StackResources[].[LogicalResourceId,ResourceType,ResourceStatus]" --output table
+ Read a harmless change set|You want to keep old versions for 14 days only. Look at the plan before you apply it.|The table shows Modify for Photos, and Replacement is False. After that, the stack is updated.
> aws cloudformation create-change-set --stack-name tcm-shop-lab --change-set-name shorter --use-previous-template --parameters ParameterKey=KeepDays,ParameterValue=14 ParameterKey=QueueName,UsePreviousValue=true
> aws cloudformation wait change-set-create-complete --stack-name tcm-shop-lab --change-set-name shorter
> aws cloudformation describe-change-set --stack-name tcm-shop-lab --change-set-name shorter --query "Changes[].ResourceChange.[Action,LogicalResourceId,Replacement]" --output table
> aws cloudformation execute-change-set --stack-name tcm-shop-lab --change-set-name shorter
> aws cloudformation wait stack-update-complete --stack-name tcm-shop-lab
+ Read a dangerous change set|Now only the name of the queue changes. Predict what this means for messages that wait in the queue.|Replacement is True for Orders. You delete this change set and do not apply it. A new, empty queue would have replaced the old one.
> aws cloudformation create-change-set --stack-name tcm-shop-lab --change-set-name rename --use-previous-template --parameters ParameterKey=KeepDays,UsePreviousValue=true ParameterKey=QueueName,ParameterValue=tcm-stack-orders-new
> aws cloudformation wait change-set-create-complete --stack-name tcm-shop-lab --change-set-name rename
> aws cloudformation describe-change-set --stack-name tcm-shop-lab --change-set-name rename --query "Changes[].ResourceChange.[Action,LogicalResourceId,Replacement]" --output table
> aws cloudformation delete-change-set --stack-name tcm-shop-lab --change-set-name rename
+ Find a change made by hand|Change the queue directly, as a tired colleague might do at night. Then ask CloudFormation to compare.|The last command shows MODIFIED for Orders, with the expected value 30 and the actual value 99.
> QURL=$(aws cloudformation describe-stacks --stack-name tcm-shop-lab --query "Stacks[0].Outputs[0].OutputValue" --output text)
> aws sqs set-queue-attributes --queue-url $QURL --attributes VisibilityTimeout=99
> DRIFT=$(aws cloudformation detect-stack-drift --stack-name tcm-shop-lab --query StackDriftDetectionId --output text)
> sleep 20
> aws cloudformation describe-stack-drift-detection-status --stack-drift-detection-id $DRIFT --query "[DetectionStatus,StackDriftStatus]"
> aws cloudformation describe-stack-resource-drifts --stack-name tcm-shop-lab --stack-resource-drift-status-filters MODIFIED --query "StackResourceDrifts[].[LogicalResourceId,StackResourceDriftStatus,PropertyDifferences]"
+ Clean up|One command deletes everything in the stack. The bucket is empty, so AWS can delete it.|The last command says that the stack does not exist.
> aws cloudformation delete-stack --stack-name tcm-shop-lab
> aws cloudformation wait stack-delete-complete --stack-name tcm-shop-lab
> aws cloudformation describe-stacks --stack-name tcm-shop-lab
% aws-network|Open the right doors|Set routes and rules so that customers reach the shop, the shop reaches its database, and nobody else gets in.
% aws-scaling|Survive a zone failure|Choose zones, servers and health checks so that the shop keeps running through a failure without paying for servers it does not need.
% aws-queue|Send every email exactly once|Choose the settings of a queue and a function so that no order email is lost, sent twice or forgotten.
! The shop’s application servers cannot download updates. They sit in private subnets. A colleague wants to give each server a public address to fix it today.|Add a route through a NAT gateway|Give the servers public addresses|The servers need outbound access only. A public address and an internet route would also open a way in.|Updates work. Next month the bill shows high NAT charges, mostly for reading product photos from S3.|Add a gateway endpoint for S3|Move the servers to public subnets|A gateway endpoint gives private access to S3 without NAT processing charges.
! At 10:00 a release goes out. At 10:05 all servers are green, but orders have dropped to almost zero.|Go back to the previous version now|Wait for a server alarm|Orders are the result that matters. Green servers only show that the health check passed.|Orders recover. You find that the new version wrote 40 orders without a delivery address.|List the 40 orders and assign an owner to repair them|Close the incident because orders work again|Going back stops new damage. It does not repair the records that were already written.
! Customers complain that they receive the same order email two or three times. The function needs up to 40 seconds. The visibility timeout of the queue is 30 seconds.|Raise the visibility timeout to several minutes|Delete the queue and send emails from the website|The message becomes visible again while the first function is still working. A longer time gives it room to finish.|Most double emails stop. Still, one customer gets two emails on a day with network problems.|Store the order number and skip an email that was already sent|Raise the timeout again|Standard queues deliver at least once. Only a check in your own code makes a repeated message harmless.
! GuardDuty reports that an access key of the shop is used from a country where nobody works. The key belongs to an old backup script.|Make the key inactive now|Ask by email who still needs the key|Each minute gives the attacker more time. An inactive key can be turned on again if you were wrong.|The key is inactive. CloudTrail shows that it created a new user two hours ago.|Block the new user, search all Regions for other changes, and give the script a role|Create a new key for the script and close the incident|Attackers create a second way in. A role removes the lasting key that made this possible.
~ Put the steps for a new network in order|Choose an address range that does not overlap|Create subnets in two zones|Add route tables for public and private subnets|Add security groups between the tiers|Addresses come first because they are the hardest thing to change later.
~ Find out why a request to the application hangs|Check the route between the two subnets|Check the security group on the application|Check the network ACL in both directions|Check the address and port the program listens on|A fixed order from the network to the program avoids opening rules at random.
~ Recover from a bad command that deleted orders|Stop the program that is writing wrong data|Restore the backup to a new database|Check the restored orders against another record|Connect the application to the new database|You protect what is left, restore beside it, check the result and only then switch.
~ Make a slow order page fast|Look at a trace to find the slowest part|Find the query that takes the most time|Read its plan and add the missing index|Measure the same page again|You measure first, so you repair the real cause, and you measure again to prove it.
~ Release a new container version safely|Build the image once and give it a fixed number|Deploy it to the test environment|Send a small share of customers to it|Compare errors and orders, then continue or go back|The same image moves through all stages, and few customers are affected if something is wrong.
$ Launch plan for a small shop on AWS|A shop in Germany expects 300 requests per second at its busiest time. One server handles 100. Customer records must stay in Germany. The shop may be offline for at most 30 minutes after a failure and may lose at most 5 minutes of orders. Two people run it.|Draw the network with zones, subnets, routes and security groups. Write a table with one row per part (web, application, database, photos) and the AWS service you chose with one reason. Write a release plan with a stop limit and a way back. List three alarms with an owner.|Start with the two recovery numbers. They decide the database and backup choices. Then count servers for the loss of one zone.|One good answer uses the Frankfurt Region and three zones. A load balancer sits in public subnets and at least five servers in private ones, with load balancer health checks. The database is RDS with a Multi-AZ standby and automated backups for point-in-time restore. Photos are in a private S3 bucket behind CloudFront. Releases go to a small share of traffic first and stop if more than one percent of orders fail. Alarms cover order success, order speed and no orders at midday. Your choices can differ if your reasons fit the numbers.|Every private part has no direct route from the internet|The number of servers survives the loss of one zone|The recovery plan meets 30 minutes and 5 minutes and says how you will test it|Each service choice has a reason linked to the brief|The release plan has a measurable stop limit
? Which statement about Regions is correct?|AWS does not copy your resources between Regions unless you set it up|Every Region holds a copy of your data|A Region is one building|Regions are isolated, and copying is your decision.
? A program in EC2 gets “access denied” from S3. It already uses the correct role. What do you check next?|The permissions policy of the role|The trust policy of the role|The password of the root user|The role was already taken on, so trust works. The permissions decide the action.
? The database subnet has no route to an internet gateway. A security group on the database allows everyone. Can a customer connect directly from the internet?|No, there is no route in, but the rule should still be fixed|Yes, the security group allows it|Yes, but only over HTTPS|Both a route and a rule are needed. Fix the open rule because routes can change.
? Private servers read many files from S3 through a NAT gateway. What lowers the cost and keeps them private?|A gateway endpoint for S3|A second NAT gateway|Public addresses for the servers|Gateway endpoints for S3 have no additional charge.
? A customer uploads a photo and it must be resized within a minute. Uploads are irregular. Which option fits best?|A Lambda function started by the upload|A large server that runs all day|A second database|Short, irregular work suits a function that runs only when needed.
? Someone deletes a file in a bucket with versioning. What is stored now?|The old versions and a delete marker|Nothing|Only the first version|The marker hides the file. Removing the marker brings it back.
? The main database fails in a Multi-AZ instance deployment. What does the application need to do?|Reconnect to the same address|Change to the address of the replica|Restore a backup first|RDS switches to the standby and keeps the database address.
? Four servers run over two zones and you need three to handle the traffic. One zone fails. What happens?|Two servers remain and the shop is overloaded|Three servers remain|Nothing, because Auto Scaling prevents failures|Each zone holds two. New servers take time to start.
? The average order time looks normal, but customers complain. Which number helps most?|The 99th percentile of order time|The average processor use|The number of servers|A high percentile shows the slow orders that an average hides.
? What does a CloudFormation change set give you?|A preview of the planned changes|A guarantee that the update will succeed|An automatic backup|It shows what would change. It does not promise success or protect data.
? A service control policy allows only two Regions. An administrator with full rights in the account tries to create a server in a third Region. What happens?|The request is denied|It works, because administrators can do everything|It works for one hour|The policy of the organisation sets a limit for every role in the account.
? VPC A is peered with B, and B is peered with C. A server in A wants to reach C. What is true?|It cannot, because peering is not passed on|It can, through B|It can, but more slowly|Create a direct peering or use a Transit Gateway.
? A private Lambda function must read a secret without using the internet. What do you add to the VPC?|An interface endpoint for Secrets Manager|An internet gateway|A public address for the function|The endpoint gives the service a private address in your subnet.
? The load balancer returns 503. The target group is empty. What is the most likely reason?|No servers or tasks are registered|The certificate has expired|The customer has no account|Without a target, the load balancer cannot send the request anywhere.
? A server program needs more memory than it has, but the processor is calm. Which change fits best?|A size from a memory optimised family|A size with more processors only|A second VPC|Families that begin with R or X offer more memory for each processor.
? A Spot server receives a notice that it will be taken back. How much time is left?|About two minutes|One day|One hour|Your work must save its progress quickly or be repeatable.
? A company must keep invoices so that nobody can delete them for ten years. What do you use?|S3 Object Lock in compliance mode|A lifecycle rule|A public bucket with a long name|In compliance mode, nobody can shorten the time, not even the root user.
? CloudFront shows an old picture after you replaced the file under the same name. What is the best solution for the future?|Use a new file name for each version|Turn off CloudFront|Make the bucket public|A new name is a new object in the cache, so no old copy can appear.
? Two hundred Lambda copies open too many database connections. Which AWS service is made for this problem?|Amazon RDS Proxy|AWS Shield|Amazon Route 53|It shares a small pool of connections between many callers.
? A DynamoDB table uses the order status as its partition key, and there are only three statuses. What is the risk?|Most requests hit the same partition|The table cannot be encrypted|Backups are not possible|A good key has many values that are used equally.
? An API request ends with code 429. What does it mean?|The caller sends too many requests|The page does not exist|The server has crashed|The client should wait and try again with growing breaks.
? A message fails again and again and blocks the work. Where should it go after some tries?|To a dead-letter queue with an alarm|Back to the customer|To the root account|There a person can look at it without stopping the other messages.
? In ECS, which part keeps the wanted number of tasks alive?|The service|The task definition|The registry|The service starts a new task when one stops.
? You need to know who changed a security group last week. Where do you look?|AWS CloudTrail|Amazon CloudWatch metrics|AWS Pricing Calculator|CloudTrail records who called which function and when.
? A file is encrypted with a customer managed KMS key. A role may read the file but may not use the key. What happens?|Reading fails|Reading works|The file is deleted|Both rights are necessary.
? Before you make a role smaller, what gives you good evidence?|The last accessed information|The age of the role|The length of its name|It shows which services the role has really used.
? A stack update fails in the middle. What does CloudFormation do by default?|It goes back to the last working state|It leaves half of the changes|It deletes the account|Then read the first error in the list of events.
? Which alarm should wake a person at night?|Orders have stopped and errors are high|One of six servers was replaced|A test system uses more memory|Wake people only when customers are affected and a person can help.
? The monthly bill rises suddenly. Which step comes first?|Compare services and days in Cost Explorer|Delete the largest server|Buy a Savings Plan|Find the cause before you act.
? The shop must be back within 30 minutes. A practised restore takes 52 minutes in total. What do you conclude?|The design does not meet the need yet|The design is good enough|The test was not necessary|Improve the largest step or change the design, then measure again.
: Region|A separate geographic area where AWS runs data centres. Your resources stay in the Region you choose.
: Availability Zone|An isolated location inside a Region. Using two or more protects you from the loss of one.
: IAM role|An identity with permissions that people or programs use for a limited time.
: NAT gateway|Lets private servers start connections to the internet but blocks connections from outside.
: Security group|A stateful set of allow rules attached to a server, load balancer or database.
: Point-in-time restore|Creates a new database with the data as it was at a chosen moment.
: Change set|A preview of what a CloudFormation update would add, change or replace.
: Service control policy|A rule of an AWS organisation that limits what accounts can do. It never gives rights.
: VPC endpoint|A private way from your network to an AWS service, without the internet.
: Transit Gateway|A hub that connects many networks and offices.
: Launch template|A description of a server that an Auto Scaling group uses to create new ones.
: Session Manager|Opens a recorded session on a server without an open port or a key file.
: Presigned URL|A link that gives one right on one S3 object for a short time.
: Origin access control|Lets only your CloudFront distribution read a private bucket.
: Envelope encryption|A data key encrypts the file, and a KMS key encrypts the data key.
: Read replica|A copy of a database that answers questions. It follows the main copy with a small delay.
: Partition key|The value that decides where DynamoDB stores an item. Choose one with many values.
: Visibility timeout|The time during which a taken message is hidden from other workers.
: Dead-letter queue|A place for messages that failed several times. It needs an alarm.
: Idempotent|Doing something twice has the same result as doing it once.
: Task role|The IAM role that the program in an ECS task uses.
: GuardDuty|Looks for signs of attacks in records and network traffic.
: Drift|A difference between the template and the real resource.
: Trace|The way of one request through all parts, with the time for each part.
