Azure in Practice: Build and Run a Business Application|Cloud Engineer|Beginner|Basic command line use. The Cloud Foundations course helps but is not required|Take a clinic booking system from an empty Azure subscription to secure access, a private network, reliable data and a safe release.|240
# Organise access and spending|Azure • What is Azure role-based access control?|https://learn.microsoft.com/en-us/azure/role-based-access-control/overview
## Build a structure you can manage
A clinic wants to move its booking system to Azure. Before creating a server, decide where things will live. Azure has four levels. Management groups hold subscriptions. A subscription is a boundary for billing and limits. A resource group holds related resources. A resource is one thing, such as a database.

Put resources that share the same life into the same resource group. The booking website, its database and its storage are created, updated and retired together, so they belong together. The network that five systems share has a different life, so it gets its own group. Deleting a resource group deletes everything in it. That is very convenient for practice and very dangerous for production. Add a delete lock to important groups.

Use separate subscriptions for production and for testing if you can. Then a test cannot use up a production limit, and the bills are separate from the start.

A resource group has a location, but this is only where Azure keeps the group’s own data. The resources inside can be in other regions. If the law says that patient data must stay in one country, check the location of every resource, not only of the group. Azure Policy can block resources in regions that you do not allow.
> Management group → subscription → resource group → resource
## Assign roles at the right level
Access in Azure has three parts: who, what and where. Who is a user, a group or a program. What is a role, such as Reader or Contributor. Where is the scope, which is one of the four levels. Together they make a role assignment.

Scope flows down. A Reader on the subscription can read every resource group in it. Assignments also add up. If a person is a Reader on the subscription and a Contributor on one group, that person can change things in that group. A smaller role in one place does not reduce a larger role from above. When someone has too much access, look upwards for the assignment that gives it.

There is an important split between managing a resource and using its data. Contributor lets you change a storage account’s settings. It does not by itself give you permission to read the files with your Microsoft Entra sign-in. For that you need a data role, such as Storage Blob Data Reader. But be careful: Contributor may be able to list the account keys, and a key opens everything. Turn off shared key access when you do not need it.

Assign roles to groups instead of to single people. When a nurse changes department, you change one group membership and not twelve assignments. Changes can take up to ten minutes to work, so wait before you decide that a new role is wrong.
> Who (group) + what (role) + where (scope) = role assignment
## Remove passwords and set a budget
The booking website must read files from storage. The old way is to put a password or key in its settings. Someone must then protect it, change it and find every copy when it leaks.

A managed identity removes this work. Azure creates an identity for the application and handles its credentials. You give that identity a role, and your code asks for access without a password. A system-assigned identity belongs to one resource and is deleted with it. A user-assigned identity is a separate resource that several applications can share.

Some secrets cannot be avoided, for example a key from a payment company. Keep them in Azure Key Vault, and let the application read them with its managed identity. Control access to the vault with Azure roles, which is now the default for vaults created with the latest interface version.

Then set a budget in Cost Management, with alerts on actual and forecast cost. The alert sends a message. Your resources are not affected, and spending does not stop. Someone must read the message and act, so send it to a team address and not to one person who may be on holiday.

Agree on a few tags such as system, owner and environment. Azure does not copy tags from a resource group to its resources automatically, but a policy can do this for you.
> Application → managed identity → role → storage     no password in the settings
* A person is Contributor on the subscription. You add a Reader role on one group. What can the person do in that group?|Change resources, as before|Only read|Nothing until one role is removed|Role assignments add up. A smaller role does not reduce a larger one.
* An application must read files from storage. What avoids a stored password?|A managed identity with a data role|A shared key in the settings|A user account for the application|Azure manages the credentials of a managed identity.
* A budget reaches its limit. What does Azure do to your resources?|Nothing. It sends alerts|Stops all of them|Moves them to a cheaper size|Budgets notify people. They do not stop spending.
# Build a private network|Azure • Network security groups|https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview
## Plan a virtual network
A virtual network, or VNet, is your private network in one Azure region. Give it an address range and divide it into subnets. In Azure, a subnet covers all the availability zones in the region. This is different from AWS, where each subnet belongs to one zone. You choose the zone when you create the server, not when you create the subnet.

For the clinic, use one subnet for the public entry point, one for the application and one for private connections to data services. Some Azure services need a subnet of their own, sometimes with a fixed name or a minimum size. Read the requirements before you divide the range.

Azure reserves five addresses in each subnet: the first four and the last. A /27 has 32 addresses and gives you 27. Services that add instances during busy hours use more addresses, so leave room.

Do not overlap with the clinic’s office network or with other VNets. If two networks use the same addresses, you cannot join them with VNet peering. Remember too that peering is not automatically passed on. If A is joined to B, and B to C, then A cannot reach C by that fact alone.

Many companies use a hub and spoke design. Shared parts such as the firewall and the link to the office are in the hub, and each system has its own spoke network.
> VNet 10.30.0.0/16 → web 10.30.1.0/24 → app 10.30.2.0/24 → private links 10.30.3.0/24
## Read network rules in the right order
A network security group, or NSG, is a list of allow and deny rules. You can connect it to a subnet, to a network interface, or to both. Every rule has a priority from 100 to 4096. Azure starts with the lowest number and stops at the first match. Later rules are not read.

This order causes many mistakes. Suppose rule 100 denies all traffic from the virtual network, and rule 200 allows port 8080 from the web servers. The web servers are part of the virtual network, so rule 100 matches first and blocks them. Rule 200 is correct but is never reached. Change the order and it works.

Azure also adds default rules with very high numbers. One of them allows all traffic inside the virtual network. If you only add an allow rule for the web servers, every other server in the network can still connect through the default rule. To limit access, you need a deny rule of your own after your allow rule.

NSGs are stateful, so a reply to an allowed request passes without another rule. Use application security groups to name servers by their job, such as web, instead of listing addresses.

If an NSG is connected to both the subnet and the network interface, incoming traffic must pass both. For testing, Network Watcher can tell you which rule allows or denies a connection.
> 200 allow web → 8080     300 deny virtual network     65000 default allow virtual network
## Reach services privately
Azure services such as storage and SQL Database have public addresses by default. Sign-in still protects them, but many organisations want no public path at all. A private endpoint gives the service an address inside your virtual network. After that you can turn off public access to the service.

Names are where this goes wrong. The application still uses the normal name of the storage account. That name must now lead to the private address, and a private DNS zone makes this happen. If the zone is not linked to the network, the name leads to the public address. The connection then fails, although the private endpoint is healthy. When a private connection does not work, check the name first.

Servers also need a way out, for example for updates. In the past, Azure gave servers a hidden default way to the internet. Do not depend on it. With interface versions released after 31 March 2026, new virtual networks use private subnets by default, and servers in them do not get this path. Choose a clear way out, such as a NAT gateway or a firewall. A clear way out also gives you a known address that a partner can allow.

To manage servers, do not open port 22 or 3389 to the internet. Azure Bastion lets administrators connect through the browser without a public address on the server.
> Name → private DNS zone → 10.30.3.5 → private endpoint → storage
* Rule 100 denies the virtual network. Rule 200 allows web servers in that network. What happens to the web servers?|They are blocked by rule 100|They are allowed by rule 200|Azure joins both rules|The lowest number is read first, and the first match decides.
* You allow port 8080 from web servers and add no other rule. Can another server in the network connect?|Yes, a default rule allows traffic inside the network|No, everything else is blocked|Only over HTTPS|You need your own deny rule after the allow rule.
* A private endpoint is healthy but the application still connects to a public address. What do you check first?|The private DNS zone and its link to the network|The size of the subnet|The colour of the service status|The normal service name must lead to the private address.
# Choose compute, storage and data|Azure • Azure Storage redundancy|https://learn.microsoft.com/en-us/azure/storage/common/storage-redundancy
## Choose how the code runs
Azure App Service runs web applications. You supply the code or a container, and Azure looks after the operating system. For the clinic’s booking website, this is a natural first choice. Azure Container Apps runs containers and can add or remove copies based on traffic or on messages in a queue. Azure Functions runs small pieces of code when something happens. Azure Kubernetes Service gives you full Kubernetes, along with the work of running it. Virtual machines give you the most control and the most work.

Begin with the most managed option that meets your needs, and move towards more control only for a reason you can name. “We need a special driver in the operating system” is a reason. “We may need it one day” is not.

In App Service, you pay for a plan, which is the group of servers underneath. All applications in the plan share those servers. A slow report in one application can therefore slow down the booking website beside it. Separate them if one must not affect the other.

For Functions, Microsoft recommends the Flex Consumption plan for new serverless applications. It can connect to a virtual network and adds instances quickly. If a function answers a web request, keep it short. For long work, accept the request, put the job in a queue and let another function finish it.

Reliability also depends on the plan. Spreading App Service across zones needs a suitable plan and at least two instances.
## Choose how storage is copied
An Azure storage account keeps several copies of your data. You choose where those copies are, and the letters are worth learning.

LRS keeps the copies inside one region without spreading them over zones for you. It is the cheapest choice and protects against broken disks. ZRS copies the data to three or more availability zones in the region before a write is confirmed. It protects against the loss of a zone. GRS keeps local copies and also sends the data to a second region far away. GZRS combines zones and a second region.

The copy to the second region is asynchronous. It happens a little later. If the first region is lost, the newest changes may be missing. By default you also cannot read the second copy. For that, choose the options that start with RA, which stands for read access.

Copies do not protect against mistakes. If a person deletes a patient letter, Azure deletes it in every copy. Turn on soft delete, which keeps deleted files for a period from 1 to 365 days. Versioning keeps older versions of changed files.

For the clinic, use ZRS for documents that are needed every day, together with soft delete. Add a second region only if the clinic must keep working when a whole region is lost, and if the law allows data to be stored there.
> LRS: one region     ZRS: three zones     GRS: second region, later
## Keep the database available and recoverable
Azure SQL Database runs SQL Server databases for you. Backups are automatic. With point-in-time restore, you get the data as it was at a chosen moment within the period you keep. The restore creates a new database. The damaged one stays as it is, so you can compare them before you switch.

Availability is a separate choice. A zone-redundant database continues if one zone fails. To survive the loss of a region, use a failover group, which copies the database to a second region and gives your application one name that follows the active copy. The copy is asynchronous, so some of the newest records can be lost in a sudden failure.

Ask the clinic two questions. How long can you work without the system? This is the recovery time objective, or RTO. How much recent data can you enter again by hand? This is the recovery point objective, or RPO. If the clinic can write bookings on paper for one hour but cannot recreate a day of bookings, you know which number is stricter.

Not all data is relational. Azure Cosmos DB suits very large amounts of simple reads and writes with a known key. It is not a faster version of SQL. If reports must join patients, bookings and doctors, a relational database is usually the simpler choice.

Test a restore every quarter. Write down the time it took and compare it with the RTO.
> RTO = how long we can be down     RPO = how much data we can lose
* Which option keeps copies in several zones of one region?|ZRS|LRS|GRS|ZRS copies synchronously across three or more zones in the region.
* A file is deleted by mistake in an account with GRS. What helps?|Soft delete|The copy in the second region|A faster network|The deletion is copied as well. Soft delete keeps the file for a set period.
* You restore an Azure SQL database to 09:00. What do you get?|A new database with the data from 09:00|The old database, changed back in place|A list of changes since 09:00|Point-in-time restore creates a new database beside the old one.
# Release, observe and recover|Azure • Deployment slots in App Service|https://learn.microsoft.com/en-us/azure/app-service/deploy-staging-slots
## Release with deployment slots
Updating a live website directly is risky. App Service offers a safer way. A deployment slot is a second copy of the application with its own address. Slots need the Standard, Premium or Isolated tier.

Put the new version in the staging slot and test it there. When it is ready, swap. Azure warms up the new version first and then exchanges the two. Visitors do not lose requests because of the swap. The old version is now in staging. If something is wrong, swap again, and the old version is back in seconds.

Check the settings. Most settings move with the application during a swap. Some must stay in place, such as the name of the test database. Mark these as slot settings. If you forget, your live website may start using the test database. This is one of the most common mistakes with slots.

A slot protects the program and not the data. If the new version changes the database, the old version must still work with it after you swap back. Add new columns first, and remove old ones in a later release.

You can also send a small part of the visitors to the staging slot, for example five percent. Compare errors and speed, then swap. Remember that a slot shares the servers of its plan. A heavy load test in staging can slow down the live website.
> Staging (new) → test → swap → production (new) + staging (old, ready to return)
## See what patients see
Azure Monitor collects metrics and logs. Application Insights, which is part of it, shows how your application behaves: requests, failures, speed and calls to other services. Use OpenTelemetry to collect this data, so that your code is not tied to one tool.

Begin with one question. Can a patient book an appointment right now? Measure successful bookings and the time they take. Then add the parts underneath, such as the database and the storage account. If you start with processor use, you will have many graphs and no answer.

Give every request an identifier and pass it along. When a patient calls at 10:14 with a problem, you can follow that one request through the website, the database and the message queue. Never write names, health details or passwords into logs. Logs are copied and kept, and many people can read them.

Write alerts for people. Each alert says what is wrong for the patient, what to check first and who is responsible. Test it by causing the problem in the test environment. An alert that has never fired is only a hope.

Watch the cost of logs as well. You pay for the amount you send and for how long you keep it. Keep detailed logs for a short time and simple numbers for longer. Also check Azure Service Health, which tells you if the problem is with Azure and not with you.
> Booking success → speed → failing part → one request from start to end
## Describe the system in code
Bicep is the Azure language for describing resources in a file. Terraform is another choice and also works with other clouds. Both let you keep your environment in version control, review it and create it again in another region.

Before you apply a Bicep file, run what-if. It shows what would be created, changed or deleted, and it changes nothing. Look for deletes and for changes you did not expect. An unexpected change often means that someone edited the live system by hand.

The deployment mode matters. In incremental mode, which is the default, Azure leaves resources alone if they are not in the file. In complete mode, Azure deletes resources in the group that are missing from the file. Many people have removed a database this way. Microsoft now recommends deployment stacks when you want Azure to manage and remove resources as one unit.

The people and pipelines that deploy also need access. Connect your pipeline to Azure with workload identity federation. The pipeline then receives short-lived access, and there is no password to store.

Finish with a recovery test. Create the environment in an empty resource group from your files, restore the database into it, and check one booking. Write down every manual step you needed. Each one is a gap in your files. This test proves much more than a document that says “we have backups”.
> Bicep file → review → what-if → deploy → check → record
* What should you do with the name of the test database when you use slots?|Mark it as a slot setting|Delete it before each swap|Put it in the code|A slot setting stays with its slot during a swap.
* After a swap the live website fails. What is the fastest safe step?|Swap back to the old version|Create a new App Service plan|Change the live code by hand|The old version is still warm in the staging slot.
* What does Bicep what-if do?|Shows planned changes without making them|Applies the changes slowly|Backs up the database|It is a preview. Nothing changes until you deploy.
@ Protect a file with roles and soft delete|Create a private storage account, see that an owner cannot read data without a data role, and recover a deleted file.|35|Very small. A few tiny files normally cost less than one cent. Clean up at the end.|An Azure subscription where you are Owner or can assign roles. Open Azure Cloud Shell and choose Bash.
+ Create a group and a private storage account|The storage name must be unique in all of Azure, so it uses random numbers. The account allows no public files and no shared keys.|The last command prints false and false.
> RG=tcm-storage-lab
> SA=tcmlab$RANDOM$RANDOM
> az group create --name $RG --location westeurope
> az storage account create --name $SA --resource-group $RG --location westeurope --sku Standard_LRS --allow-blob-public-access false --allow-shared-key-access false --min-tls-version TLS1_2
> az storage account show --name $SA --resource-group $RG --query "[allowBlobPublicAccess,allowSharedKeyAccess]" --output tsv
+ Turn on soft delete|Do this before you need it. It protects only files that are deleted afterwards.|The result shows that delete retention is enabled for 7 days.
> az storage account blob-service-properties update --account-name $SA --resource-group $RG --enable-delete-retention true --delete-retention-days 7 --query deleteRetentionPolicy
+ Try to use the data as owner|You created the account, so you might expect full access. Predict the result before you run the command.|The command fails with a message about missing permissions. Managing an account and using its data are different rights. If it works, you already have a data role from a higher level.
> az storage container create --name letters --account-name $SA --auth-mode login
+ Give yourself a data role for this account only|The scope is one storage account and not the whole subscription.|Wait and try the last command again if it fails. A new role can take up to ten minutes to work. It then prints true.
> ME=$(az ad signed-in-user show --query id --output tsv)
> SCOPE=$(az storage account show --name $SA --resource-group $RG --query id --output tsv)
> az role assignment create --assignee-object-id $ME --assignee-principal-type User --role "Storage Blob Data Contributor" --scope $SCOPE
> az storage container create --name letters --account-name $SA --auth-mode login --query created
+ Delete a file and bring it back|Save a file, delete it, look for it and restore it.|The normal list is empty after the delete. After the undelete, the last list shows note.txt again.
> echo "Practice file, no real data" > note.txt
> az storage blob upload --account-name $SA --container-name letters --name note.txt --file note.txt --auth-mode login
> az storage blob delete --account-name $SA --container-name letters --name note.txt --auth-mode login
> az storage blob list --account-name $SA --container-name letters --auth-mode login --query "[].name"
> az storage blob undelete --account-name $SA --container-name letters --name note.txt --auth-mode login
> az storage blob list --account-name $SA --container-name letters --auth-mode login --query "[].name"
+ Clean up|This deletes the practice group and everything in it. Check the name first.|After a few minutes, the last command prints false.
> echo $RG
> az group delete --name $RG --yes --no-wait
> az group exists --name $RG
@ Build a network and test the rule order|Create a virtual network, protect the application subnet and see how one priority number can break access.|30|None for the resources in this lab. It does not create servers, public addresses or a NAT gateway.|An Azure practice subscription and Azure Cloud Shell with Bash. Keep the same window open.
+ Create the network and subnets|The application subnet does not get the old default way to the internet.|The list shows two subnets, web and app.
> RG=tcm-network-lab
> az group create --name $RG --location westeurope
> az network vnet create --resource-group $RG --name clinic --address-prefixes 10.30.0.0/16 --subnet-name web --subnet-prefixes 10.30.1.0/24
> az network vnet subnet create --resource-group $RG --vnet-name clinic --name app --address-prefixes 10.30.2.0/24 --default-outbound-access false
> az network vnet subnet list --resource-group $RG --vnet-name clinic --query "[].[name,addressPrefix]" --output table
+ Add rules for the application|Allow port 8080 from web servers. Then deny the rest of the virtual network.|The list shows your rules 200 and 300, and the Azure default rules with numbers from 65000.
> az network asg create --resource-group $RG --name web-servers --location westeurope
> az network nsg create --resource-group $RG --name app-rules
> az network nsg rule create --resource-group $RG --nsg-name app-rules --name allow-web --priority 200 --access Allow --protocol Tcp --source-asgs web-servers --destination-port-ranges 8080
> az network nsg rule create --resource-group $RG --nsg-name app-rules --name deny-network --priority 300 --access Deny --protocol "*" --source-address-prefixes VirtualNetwork --destination-port-ranges "*"
> az network vnet subnet update --resource-group $RG --vnet-name clinic --name app --network-security-group app-rules
> az network nsg rule list --resource-group $RG --nsg-name app-rules --include-default --query "[?direction=='Inbound'].[priority,name,access]" --output table
+ Break it on purpose|Move the deny rule before the allow rule. In your notes, write what now happens to a web server and why.|The list shows deny-network with priority 100, before allow-web. Web servers are now blocked, although their rule did not change.
> az network nsg rule update --resource-group $RG --nsg-name app-rules --name deny-network --priority 100
> az network nsg rule list --resource-group $RG --nsg-name app-rules --query "[].[priority,name,access]" --output table
+ Repair and explain|Put the deny rule back. Then answer in your notes. Who could reach the application if the deny rule were deleted completely?|The deny rule has priority 300 again. Your answer names the default rule that allows traffic inside the network.
> az network nsg rule update --resource-group $RG --nsg-name app-rules --name deny-network --priority 300
+ Clean up|This deletes the practice group and everything in it. Check the name first.|After a few minutes, the last command prints false.
> echo $RG
> az group delete --name $RG --yes --no-wait
> az group exists --name $RG
% azure-nsg|Put the rules in order|Choose priorities and sources so that web servers reach the application, other servers do not, and administrators have a safe way in.
% azure-access|Give just enough access|Choose an identity, a role and a scope so that the booking application can read its letters and nothing more.
! The booking website cannot read patient letters. The log says that permission is missing. A colleague wants to make the application Contributor on the subscription, because “that always works”.|Give its managed identity a data reader role on this storage|Make it Contributor on the subscription|The application needs to read data in one place. Contributor on a subscription lets it change almost everything.|You assign the role. Two minutes later the website still fails.|Wait up to ten minutes and test again|Add the Owner role as well|New role assignments can take up to ten minutes to work. More access would hide the real cause.
! You swap a new version into production. One minute later, patients see test names in their booking list.|Swap back at once|Restart the application|Patients see wrong data now. Swapping back returns the last good version in seconds.|The old version is back. You must find out why test data appeared.|Check if the database name was marked as a slot setting|Delete the test database|A setting that is not marked moves with the application during the swap.
~ Give an application access to files without a password|Turn on a managed identity for the application|Choose a data role that only reads|Assign it on the one storage container|Test one allowed and one forbidden action|The identity must exist first, and only a forbidden action shows that the limit works.
~ Release a new version with slots|Put the new version in the staging slot|Test it with production-like settings|Swap staging and production|Watch bookings and keep the old version ready|You test before the swap and keep a fast way back after it.
~ Find out why a private connection to storage fails|Check which address the storage name leads to|Check the private DNS zone and its network link|Check the network rules on the path|Check the role of the application|A wrong name result is the most common cause, so it comes before rules and roles.
$ Move a clinic booking system to Azure|A clinic with four doctors takes 600 bookings a day. Patient data must stay in the European Union. The clinic can work on paper for two hours but can lose at most 15 minutes of bookings. Staff sign in with Microsoft accounts. One person manages the system, and there is no team at night.|Draw the resource groups, the network and the private connections. Write a table of role assignments with who, what and where. Choose the services for the website, the database and the letters, with one reason each. Describe one release and one restore test.|One person and no night team is an important fact. Prefer managed services. Then use the 15 minutes to check your database backup choice.|One good answer uses a region in the European Union, with one group for shared networking and one for the booking system. App Service on a tier with slots runs the website. Azure SQL Database with zone redundancy and point-in-time restore holds bookings. Letters are in a storage account with ZRS, soft delete and a private endpoint. The website uses a managed identity with a data role on one container. Staff access is given to groups. Releases use a slot, with the database name as a slot setting. A restore into a new database is tested every quarter and compared with two hours. Your choices can differ if your reasons fit the brief.|No password or shared key is stored in the application settings|Each role assignment has the smallest scope that works|Private names, not only private endpoints, are part of the design|The restore test measures time and compares it with the two hours|The design can be run by one person
? What happens when you delete a resource group?|All resources in it are deleted|Only the group name is removed|Resources move to the subscription|This is why important groups should have a delete lock.
? A resource group is located in West Europe. What do you know about the location of its resources?|Nothing for certain. Check each one|They are all in West Europe|They are copied to every region|The group location only says where the group’s own data is stored.
? Why might a Contributor on a storage account be unable to read files with a Microsoft Entra sign-in?|Reading data needs a data role|Contributor is a billing role|Files can only be read by Owner|Managing a resource and using its data are separate rights.
? Which NSG rule does Azure read first?|The one with the lowest priority number|The newest one|The one with the highest priority number|Azure stops at the first rule that matches.
? In which way do Azure subnets differ from AWS subnets?|An Azure subnet covers all zones in the region|An Azure subnet has no reserved addresses|An Azure subnet cannot have network rules|In AWS, each subnet belongs to one zone.
? A partner must allow your outgoing traffic by address. What gives you a known address?|A NAT gateway with a public address|The old default outbound access|A private DNS zone|A clear way out has an address that you control.
? The main region is lost. Data was stored with GRS. What should you expect?|The newest changes may be missing|Every change is guaranteed|All data is lost|The copy to the second region is asynchronous.
? A database change must allow a swap back. What do you do?|Add new columns first and remove old ones later|Remove old columns in the same release|Rename the database during the swap|The old version must still work with the changed database.
? You deploy a file in complete mode, and the database is not in the file. What can happen?|Azure deletes the database|Azure ignores the database|Azure makes a backup of it|Complete mode removes resources in the group that are missing from the file.
? What is the best first number on a dashboard for the clinic?|The share of successful bookings|Processor use|The number of log lines|It answers the question that matters to patients.
: Subscription|A boundary in Azure for billing, limits and access.
: Resource group|A container for resources that are created, changed and deleted together.
: Scope|The place where a role applies: management group, subscription, resource group or resource.
: Managed identity|An identity for an application whose credentials are managed by Azure.
: Private endpoint|A private address in your network for an Azure service.
: Deployment slot|A second copy of an App Service application that you can test and then swap.
: RPO|Recovery point objective. The largest amount of recent data you can accept to lose.
