AWS in Practice: Build and Run a Web Application|Cloud Engineer|Beginner|Basic command line use. The Cloud Foundations course helps but is not required|Take a small online shop from an empty AWS account to a private network, scalable servers, safe storage and a tested release.|240
# Set up the account safely|AWS • Security best practices in IAM|https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html
## Choose a Region and use its zones
Your shop sells to customers in Germany. The first decision in AWS is where its systems will run. A Region is a separate geographic area. Regions are isolated from each other, and AWS does not copy your resources between them unless you ask it to. Four questions decide the choice. Where does the law or a contract require the data to stay? Where are the customers? Does the Region offer the services you need? What does it cost there?

Inside a Region are Availability Zones. Each is an isolated location with fast links to the others. Placing two servers in one zone protects you from a broken server. Placing them in two zones also protects you from a problem that affects the whole zone. This is the most common way to improve availability in AWS, and most of this course relies on it.

Zone names can mislead. In many accounts, eu-central-1a in your account may not be the same physical place as eu-central-1a in a partner account. Use the zone ID when two accounts must agree on a location.

Write your choice down with its reason. “Frankfurt, because customer records must stay in Germany” is a decision that a colleague can check later. “Frankfurt, because it was the default” is not.
> Region (eu-central-1) → Availability Zones → subnets → servers
## Give people and programs temporary access
A new account starts with a root user that can do anything, including closing the account. Turn on multi-factor authentication for it, do not create access keys for it, and keep it for the few tasks that need it. Daily work should use a different identity.

For people, connect a sign-in system through IAM Identity Center. Each person signs in and receives temporary credentials for a role. For programs that run in AWS, attach an IAM role to the server or function. AWS then delivers temporary credentials to that program and replaces them before they expire. The AWS software kits find these credentials automatically.

Compare this with an access key pasted into a configuration file. The key keeps working until someone disables it. It gets copied into backups, chat messages and code repositories. If it leaks, you have to find every copy. A role leaves no long-lived secret to steal from the code.

A role has two sides. The trust policy says who may use the role. The permissions policy says what the role can do. When a program fails with an access error, check which side is wrong. If the program could not take on the role at all, adding more permissions will not help.

Start with few permissions and add only what a failed, legitimate request shows you need.
> Trust policy: who may use the role     Permissions policy: what the role can do
## Set a budget before you build
Cloud bills usually grow through forgotten resources, not through one expensive choice. Create a budget on the first day. AWS Budgets can alert you on actual spending and on forecast spending. The forecast alert is the more useful one, because it arrives while you can still act.

A budget alert is a message, not a brake. Budget information is updated up to three times a day, so there is a delay between spending and the alert. Creating a budget does not stop your servers. You can configure budget actions for some responses, but you must set them up yourself.

New AWS customers currently receive 100 US dollars in credits, and can earn up to 100 more by completing activities. The free account plan ends after six months or when the credits are used, whichever comes first. These offers change, so read the current terms before you rely on them.

Use tags to make a bill readable. A tag is a label such as project=shop or owner=payments. Activate the tag for cost reporting, and you can see what each project costs. Agree on three or four tags for the whole team. Twenty optional tags will never be filled in.

End every practice session with a clean-up. Delete what you made and check the Region you worked in. A server in a Region you no longer look at still appears on the bill.
* Customer records must stay in Germany. Which fact decides the Region first?|The legal requirement for data location|The Region with the newest services|The Region closest to the development team|A legal limit removes options before cost or speed are compared.
* A program on a server needs to read files in S3. What should it use?|An IAM role attached to the server|An access key saved in its settings file|The root user credentials|A role gives temporary credentials and leaves no long-lived secret on the server.
* A budget alert arrives. What has happened to your running servers?|Nothing, unless you set up a budget action|They were stopped automatically|They were moved to a cheaper size|A budget reports spending. Stopping resources needs a separate action.
# Build a private network|AWS • Subnet sizing and VPC basics|https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html
## Plan addresses and subnets
A virtual private cloud, or VPC, is your own network inside a Region. You give it a range of addresses such as 10.20.0.0/16 and divide that range into subnets. Each subnet sits in exactly one Availability Zone.

For the shop, make three kinds of subnet in each of two zones. The first holds the load balancer that customers reach. The second holds the application servers. The third holds the database. That makes six subnets. If one zone fails, the other still has all three kinds.

Check the sizes. A /24 has 256 addresses, but AWS reserves five in every subnet: the first four and the last. You can use 251. This matters more in a small subnet. A /28 has 16 addresses and only 11 are usable, so a load balancer and a few containers can fill it.

Pick a VPC range that does not overlap with your office, your partners or your other VPCs. Two networks with the same addresses cannot be joined by simple peering, because a router cannot tell which side should receive the traffic. Changing addresses later means moving systems. Keep a shared list of ranges with an owner for each one.

Leave gaps. If you use 10.20.1.0/24 and 10.20.2.0/24 today, keep the next ranges free for growth instead of giving them to an unrelated project.
> VPC 10.20.0.0/16 → web 10.20.1.0/24 → app 10.20.11.0/24 → data 10.20.21.0/24
## Make a subnet public or private
Nothing on a subnet is labelled “public”. The route table decides. If the table sends 0.0.0.0/0 to an internet gateway, the subnet is public. Without that route it is private, whatever its name says. When you review a design, read the route table and ignore the name.

A server in a public subnet also needs a public address before the internet can reach it. The shop needs only its load balancer there. Application servers and the database belong in private subnets, where no route leads in from the internet.

Private servers still need to go out, for example to download updates. A NAT gateway allows connections that start inside and blocks connections that start outside. A standard zonal NAT gateway lives in one zone. If the servers in a second zone depend on it, a fault in the first zone cuts off both. Use one per zone, or look at the newer regional NAT gateway, which can expand across zones.

NAT gateways charge by the hour and by the amount of data. Traffic from private servers to Amazon S3 or DynamoDB does not have to use one. A gateway endpoint gives a direct private route to these two services at no additional charge. Adding it is one of the simplest savings in AWS.
> Public: 0.0.0.0/0 → internet gateway     Private: 0.0.0.0/0 → NAT gateway
## Control traffic with groups and lists
Two controls filter traffic in a VPC, and they behave differently. A security group is attached to a server or load balancer. It has only allow rules. It is stateful, which means that the reply to an allowed request is also allowed.

A network access control list, or network ACL, is attached to a subnet. It has allow and deny rules with numbers, and AWS reads them from the lowest number until one matches. It is stateless. It does not remember the request, so you must allow the reply separately. Replies go to a temporary high port on the caller, and forgetting this is a classic cause of connections that hang.

For the shop, use security groups as the main control. Allow port 443 to the load balancer from anywhere. Allow port 8080 to the application only from the load balancer’s group. Allow the database port only from the application’s group. Naming a group as the source is better than naming addresses, because servers come and go while the group stays the same.

Keep network ACLs simple. They are useful for blocking a known bad range for a whole subnet. When a connection fails, check in this order: route, security group, network ACL, then the program itself. Checking in a fixed order stops you from opening rules at random until something works.
> Internet → 443 load balancer → 8080 application → 5432 database
* How many addresses can you use in a /28 subnet in AWS?|11|16|14|Sixteen addresses minus the five that AWS reserves leaves eleven.
* What makes a subnet public?|A route to an internet gateway|The word public in its name|An open security group|The route table decides whether traffic can reach the internet directly.
* Requests arrive but replies are lost. A network ACL allows only inbound 443. What is missing?|An outbound rule for the reply ports|A second security group|A larger subnet|Network ACLs are stateless, so replies need their own rule.
# Choose compute, storage and data|AWS • Multi-AZ database deployments|https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html
## Choose how the code runs
AWS offers many ways to run code. Three cover most needs. Amazon EC2 gives you a virtual server. You control the operating system, so you must also patch it. AWS Fargate runs containers without servers for you to manage. You supply an image and choose the processor and memory. AWS Lambda runs a function when an event arrives, and you pay for the requests and the running time.

Match the choice to the work. The shop’s website receives steady traffic all day, so containers or servers are sensible. Resizing a photo after an upload is short, irregular work, which suits Lambda. A single Lambda run can last at most 15 minutes, so a two-hour nightly report belongs somewhere else, such as a container task.

Ask four questions about each part. How long does it run? How steady is the traffic? Do you need control of the operating system? What does your team already know how to run? The last question is a real technical factor. A team that has never used containers will need time to run them well at night.

Whatever you choose, keep the servers disposable. Store sessions, uploads and records outside the server. Then any copy can be replaced without losing a customer’s basket. This one habit makes scaling, repair and releases much easier.
## Store files in Amazon S3
Amazon S3 stores files, called objects, in buckets. It suits product photos, invoices, backups and logs. It is not a disk, and it is not a database. You read and write whole objects by name through a web interface.

New buckets block public access by default. Leave that on. If customers need to see product photos, put Amazon CloudFront in front of the bucket and let only CloudFront read it. If one customer needs one invoice, create a presigned link that expires after a few minutes.

S3 gives strong read-after-write consistency. After a successful write, the next read returns the new object. Older articles say you may have to wait. That has not been true for years.

Versioning protects against mistakes. With versioning on, an overwrite keeps the old version, and a delete adds a delete marker instead of removing the data. Remove the marker and the file is back. Old versions still cost money, so add a lifecycle rule that removes them after a period you have agreed on.

Versioning is not a complete backup plan. A person with enough rights can still delete versions. For records that must survive an attack or a serious error, look at Object Lock and at a copy in a separate account.
> put v1 → put v2 → delete → [marker] → remove marker → v2 is visible again
## Keep the database available and recoverable
Amazon RDS runs databases such as PostgreSQL and MySQL for you. Two features are often confused, and interviewers like to ask about them.

A Multi-AZ instance deployment keeps a standby copy in another zone. Every change is copied to it before the write is confirmed. If the main database fails, RDS switches to the standby and the address stays the same. The standby in this type of deployment does not answer queries. It exists for availability only.

A read replica answers queries. Changes reach it a little later, so it may show old data for a moment. Use it for reports or heavy reading. Do not use it where the customer must see what they saved one second ago.

Neither one replaces a backup. If someone runs a bad command that deletes all orders, the standby deletes them too, because it copies every change faithfully. For this you need automated backups and point-in-time restore. The restore creates a new database instance. It does not rewind the old one. Your recovery plan must therefore include connecting the application to the new address and checking the data.

Practise the restore. Measure how long it takes with a realistic amount of data. The result is your real recovery time, and it is often longer than people expect.
> Standby = survive a failure     Replica = read more     Backup = undo a mistake
* A nightly report runs for two hours. Which option cannot run it as one job?|AWS Lambda|An EC2 server|A container task on Fargate|One Lambda run can last at most 15 minutes.
* A bad command deleted every order. What helps you recover?|A point-in-time restore to a new instance|A failover to the standby|A read from the replica|The standby and replica copy the deletion. A backup holds the earlier state.
* Which copy can answer report queries in the RDS designs in this lesson?|A read replica|The Multi-AZ instance standby|A stopped snapshot|The standby in a Multi-AZ instance deployment does not serve reads.
# Run, scale and release|AWS • Health checks for Auto Scaling|https://docs.aws.amazon.com/autoscaling/ec2/userguide/health-checks-overview.html
## Scale out and replace broken servers
An Application Load Balancer spreads requests across healthy servers in several zones. An Auto Scaling group keeps the right number of those servers running. Together they handle two different problems: too much traffic and broken servers.

Set three numbers for the group: minimum, desired and maximum. The minimum protects availability. Suppose 300 requests arrive each second and one server handles 100. Three servers are enough on a good day. With servers spread over three zones, losing a zone must still leave three. Five servers are the smallest safe number, because the worst zone holds two. Over two zones you would need six.

For traffic, a target tracking policy is a good start. You choose a target, for example 50 percent average processor use, and the group adds or removes servers to stay near it. New servers need time to start, so do not set the target so high that there is no spare room while you wait.

For broken servers, look at the health check. By default the group replaces a server when EC2 reports a problem with the machine. A crashed program on a healthy machine goes unnoticed. Turn on Elastic Load Balancing health checks, and the group will also replace servers that fail the load balancer’s test. Add a grace period so that a starting server is not removed too early.
> 300 requests/s ÷ 100 per server = 3 needed → 5 over three zones survives one zone
## See problems before customers call
You need three kinds of information. Metrics are numbers over time, such as requests per second. Logs are records of single events. Traces follow one request through several services. Amazon CloudWatch collects metrics and logs, and AWS supports OpenTelemetry for traces.

Start from the customer. Can people open the shop, add an item and pay? Measure the share of requests that succeed and how long they take. Processor use alone cannot tell you this. A server at 20 percent may be failing every order, and a server at 90 percent may be working perfectly.

Use percentiles for speed. An average hides pain. If 95 orders take 0.2 seconds and 5 take 9 seconds, the average is about 0.6 seconds and looks fine. The 99th percentile shows the 9 seconds.

An alarm should mean that a person must act now. For each alarm, write what it means, what to check first and who owns it. If an alarm fires every night and nobody does anything, fix it or remove it. People who are used to false alarms will ignore the real one.

Some of the most useful alarms are quiet ones. “No orders in the last 15 minutes” at midday catches many failures that no server metric will show. Set log retention too. By default, CloudWatch Logs keeps data without an end date, and storage costs grow.
> Success rate → speed → traffic → spare capacity
## Release with code, not with clicks
If you build the network by clicking, nobody can review it and nobody can repeat it. AWS CloudFormation, the AWS CDK and Terraform let you describe resources in files. You keep the files in version control, and a colleague reviews a change before it runs.

Look before you apply. A CloudFormation change set lists what would be added, changed or replaced. The word to look for is “replacement”. Some changes cannot be made in place, so CloudFormation creates a new resource and deletes the old one. For a database, that can mean losing data. A change set is a preview and not a guarantee, so protect important data with a retention policy and a backup as well.

Release the application in small steps. Send a small share of the traffic to the new version, compare its error rate with the old version, and then continue or go back. Agree on the limit before you start. “We stop if more than one percent of orders fail” is easier to follow at midnight than “we will see how it looks”.

Make database changes in two releases. First add the new column while the old code still works. Later, when nothing uses the old column, remove it. Then you can go back to the previous version of the program at any point without breaking the data.

Finish each release with a short record: what changed, what you measured, who decided and how to undo it.
> Edit file → review → change set → small share of traffic → compare → continue or go back
* You need three servers after losing a zone. You use three zones. What is the smallest number?|Five|Four|Three|Five servers spread as 2, 2 and 1. Losing two still leaves three.
* The program crashes but the machine is healthy. What makes Auto Scaling replace the server?|Load balancer health checks on the group|The default EC2 check|A larger maximum size|The default check looks at the machine. The load balancer check looks at the program.
* A change set says “replacement” for the database. What should you do?|Stop and find out if data would be lost|Continue, because it is only a preview|Delete the change set and use the console|Replacement can create a new resource and delete the old one.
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
% aws-network|Open the right doors|Set routes and rules so that customers reach the shop, the shop reaches its database, and nobody else gets in.
% aws-scaling|Survive a zone failure|Choose zones, servers and health checks so that the shop keeps running through a failure without paying for servers it does not need.
! The shop’s application servers cannot download updates. They sit in private subnets. A colleague wants to give each server a public address to fix it today.|Add a route through a NAT gateway|Give the servers public addresses|The servers need outbound access only. A public address and an internet route would also open a way in.|Updates work. Next month the bill shows high NAT charges, mostly for reading product photos from S3.|Add a gateway endpoint for S3|Move the servers to public subnets|A gateway endpoint gives private access to S3 without NAT processing charges.
! At 10:00 a release goes out. At 10:05 all servers are green, but orders have dropped to almost zero.|Go back to the previous version now|Wait for a server alarm|Orders are the result that matters. Green servers only show that the health check passed.|Orders recover. You find that the new version wrote 40 orders without a delivery address.|List the 40 orders and assign an owner to repair them|Close the incident because orders work again|Going back stops new damage. It does not repair the records that were already written.
~ Put the steps for a new network in order|Choose an address range that does not overlap|Create subnets in two zones|Add route tables for public and private subnets|Add security groups between the tiers|Addresses come first because they are the hardest thing to change later.
~ Find out why a request to the application hangs|Check the route between the two subnets|Check the security group on the application|Check the network ACL in both directions|Check the address and port the program listens on|A fixed order from the network to the program avoids opening rules at random.
~ Recover from a bad command that deleted orders|Stop the program that is writing wrong data|Restore the backup to a new database|Check the restored orders against another record|Connect the application to the new database|You protect what is left, restore beside it, check the result and only then switch.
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
: Region|A separate geographic area where AWS runs data centres. Your resources stay in the Region you choose.
: Availability Zone|An isolated location inside a Region. Using two or more protects you from the loss of one.
: IAM role|An identity with permissions that people or programs use for a limited time.
: NAT gateway|Lets private servers start connections to the internet but blocks connections from outside.
: Security group|A stateful set of allow rules attached to a server, load balancer or database.
: Point-in-time restore|Creates a new database with the data as it was at a chosen moment.
: Change set|A preview of what a CloudFormation update would add, change or replace.
