Azure in Practice: Build and Run a Business Application|Cloud Engineer|Intermediate|Cloud Foundations, or the same knowledge. You should know what a server, a subnet and a role are|Build and run a booking system for a clinic on Azure with slides, clear explanations and real commands. Go from an empty subscription to a secure, observed and automated system.|600
# Organise access and spending|Azure • What is Azure role-based access control?|https://learn.microsoft.com/en-us/azure/role-based-access-control/overview
## Build a structure you can manage
= flow|The system you will build|Patient: books a visit|Entrance: Front Door with a firewall|Application: App Service|Data: Azure SQL and Blob Storage, reached privately
In this course you build one system from start to finish. A clinic with four doctors takes 600 bookings a day. Patients book in the browser, and doctors store letters. One person looks after the technology, and nobody works at night.
Each module adds one part. You will see the decision, the reason and often the real command. Cloud Foundations explained the words. Here you use them.
= nest|Four levels of order|Management group: rules for many subscriptions|Subscription: billing, limits and access|Resource group: things with the same life|Resource: one website, one database
Put things that are created, updated and deleted together into one resource group. The booking website, its database and its storage belong together. A network that five systems share has a different life, so it gets its own group.
Use separate subscriptions for production and test if you can. A test can then never use up a limit of production, and you see both costs apart.
= table|Names that explain themselves|Resource;Name|Resource group;rg-booking-prod-weu|Web application;app-booking-prod-weu|Key vault;kv-booking-prod-weu|Storage account;stbookingprodweu
The pattern is type, system, environment, region. Storage accounts allow only small letters and numbers, so they have no dashes. Many names cannot be changed later, and some must be unique in all of Azure. Agree on a pattern before the first resource.
= code|Create the first group
> az group create \
>   --name rg-booking-test-weu \
>   --location westeurope \
>   --tags system=booking env=test owner=it
The location of a group is only the place where Azure keeps the data about the group. The resources inside can be in other regions. If patient data must stay in the EU, check the location of every resource. A policy can do this check for you, as you will see in lesson 4.
= ask|A group is in West Europe. What do you know about the location of the database inside it?|Nothing for certain, you must look at the database itself|It is in West Europe|It is copied to every region|The location of the group does not decide the location of its resources.
You have a structure. Next, decide who may do what in it.
## Assign roles at the right level
= flow|A role assignment has three parts|Who: the group “Booking team”|Role: Website Contributor|Scope: rg-booking-test-weu
Always read an assignment as one sentence. “The booking team may manage websites in the test group.” If you cannot say the sentence, you do not understand the access yet.
Give roles to groups and not to single persons. When somebody joins or leaves the team, you change the group, and all rights follow.
= table|Roles you will meet often|Role;May|Reader;See everything, change nothing|Contributor;Change resources, but not give access|Owner;Everything, also give access|Role Based Access Control Administrator;Give access, limited by conditions if you wish
There are hundreds of built-in roles for single services, for example Website Contributor. Look for a small one first. Contributor on a subscription is easy to give, and very hard to take back later, because nobody knows what will stop working.
= flow|Rights flow down and add up|Subscription: Contributor|Resource group: Reader|Result in the group: still Contributor
A second, smaller role does not reduce the first one. Azure adds all assignments together. If a person has too many rights, find the assignment at the higher level and remove it there. The page “Access control (IAM)” shows for each person where a right comes from.
= table|Two worlds: managing and using data|Role;Manage the storage account;Read the files inside|Owner;Yes;Not by itself|Contributor;Yes;Not by itself|Storage Blob Data Reader;No;Yes
This surprises nearly everyone. Creating a storage account and reading patient letters are different rights. With a Microsoft Entra sign-in, even an Owner needs a data role to read files. An Owner can give this role to themselves, so watch such assignments. In the first lab you will see the error message on purpose.
= ask|An administrator is Owner of a storage account and gets “no permission” when opening a file. Why?|Reading data needs a data role|The file is damaged|Owners can only see costs|Give Storage Blob Data Reader to the right person at the smallest scope.
People have their roles. Now the application needs one, without a password.
## Remove passwords and set a budget
= flow|A managed identity|Application: has an identity in Microsoft Entra ID|Azure: gives it a short-lived token|Storage: checks the role|No password anywhere
Azure creates and renews the credentials. The application only asks for a token. The code stays free of secrets, and nobody has to remember an expiry date.
= table|Two kinds of managed identity|Question;System-assigned;User-assigned|Belongs to;One resource;Stands alone|When the resource is deleted;It is deleted as well;It stays|Good for;One application;Several resources with the same rights, or rights before the start
The clinic uses a system-assigned identity for its website. With deployment slots, remember that each slot has its own identity. A slot called staging needs its own role, or the test after the release will fail.
= code|Turn it on and give one role
> ID=$(az webapp identity assign \
>   --resource-group $RG --name $APP \
>   --query principalId --output tsv)
> az role assignment create \
>   --assignee-object-id $ID \
>   --assignee-principal-type ServicePrincipal \
>   --role "Storage Blob Data Contributor" \
>   --scope $LETTERS_CONTAINER_ID
The scope is one container, not the whole account. If the application is attacked, the damage ends there. A new role can take some minutes to work, so do not change it again and again while you wait.
= table|A budget is only a message|Limit;Who gets a message|50% of the month;System manager|80%;System manager and team|100%;Also the head of the clinic|Forecast above 100%;System manager
A budget in Cost Management does not stop anything. Your resources keep running and costing money. The value of the budget is that you hear about a mistake after one day and not after one month. Look at the cost page a day after each lab.
= ask|After a slot swap, the new version cannot read the letters. The old one could. What is a likely cause?|The identity of the slot has no role on the storage|The letters were deleted|The budget was reached|Each slot has its own system-assigned identity, and each one needs its role.
Access and money are under control. Next, let Azure watch your rules.
## Rules, locks and tags
= table|Four tools, four questions|Tool;Question|Role (RBAC);May this person do it?|Policy;Is this setting allowed at all?|Lock;Can it be deleted by accident?|Tag;Whom does it belong to?
The tools work together. An Owner passes the first question but can still be stopped by the second one. This is what you want, because mistakes are often made by people who are allowed to do everything.
= table|What a policy can do|Effect;Result|Audit;Allows it and writes it in a list|Deny;Refuses it|Modify;Adds a missing tag, for example|DeployIfNotExists;Creates what is missing, such as log settings
Start with Audit. Look at the list for two weeks and talk to the teams. Then change to Deny. If you begin with Deny, you may stop a system that nobody has told you about. A group of policies is called an initiative.
= code|Allow only EU regions in a group
> az policy assignment create \
>   --name only-eu \
>   --scope $GROUP_ID \
>   --policy e56962a6-4747-49cd-b67b-bf8b01975c4c \
>   --params '{"listOfAllowedLocations":
>     {"value": ["westeurope", "germanywestcentral"]}}'
The long number is the ID of the built-in policy “Allowed locations”. After some minutes, Azure refuses new resources in other regions, even for an Owner. Existing resources are not deleted. They only appear as non-compliant. You will try this in a lab.
= table|Locks|Lock;Protects from;Side effect|CanNotDelete;Deleting;You must remove it before a planned deletion|ReadOnly;Deleting and changing;Some actions fail that look like reading
Put a delete lock on the production database and on the shared network. A lock also stops an automatic pipeline that wants to delete something. That is usually good. Locks protect the resource, not the data inside. A program can still delete all rows in a locked database.
= ask|A table in a locked database was emptied by a program. Why did the lock not help?|A lock protects the resource, not the data inside|The lock was too old|Locks work only for storage|Data needs backups and small rights for the program.
The foundation is ready. Now build the network.
* A person is Contributor on the subscription. You add a Reader role on one group. What can the person do in that group?|Change resources, as before|Only read|Nothing until one role is removed|Role assignments add up. A smaller role does not reduce a larger one.
* An application must read files from storage. What avoids a stored password?|A managed identity with a data role|A shared key in the settings|A user account for the application|Azure manages the credentials of a managed identity.
* A budget reaches its limit. What does Azure do to your resources?|Nothing. It sends alerts|Stops all of them|Moves them to a cheaper size|Budgets notify people. They do not stop spending.
* Which tool can refuse a new resource in a forbidden region, even for an Owner?|Azure Policy|A budget|A tag|Policy checks the setting, whoever creates the resource.
* What happens to a system-assigned managed identity when you delete its web application?|It is deleted as well|It becomes a user account|It stays for 90 days|It belongs to this one resource.
# Build a private network|Azure • Network security groups|https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview
## Plan a virtual network
= table|The address plan of the clinic|Subnet;Range;Used by|web;10.30.1.0/24;Entrance and web servers|app;10.30.2.0/24;Application|private-links;10.30.3.0/24;Private endpoints|AzureBastionSubnet;10.30.250.0/26;Azure Bastion
The virtual network, or VNet, gets 10.30.0.0/16. The office of the clinic uses 192.168.10.0/24, so both can be connected later. Some Azure services want a subnet with an exact name, such as AzureBastionSubnet or GatewaySubnet. Leave room for them.
= table|How Azure subnets behave|Question;Answer|Where is a subnet?;In all zones of the region|How many addresses are taken?;5 in each subnet|Can subnets talk to each other?;Yes, unless a rule stops them|Can the size be changed?;Yes, if there is room and you plan it well
On AWS, a subnet belongs to one zone. On Azure, you choose the zone when you create the server or service. So one subnet for the application is enough, even if it runs in three zones.
= flow|A delegated subnet|App Service: wants to join the network|Subnet: given to this service only|Outgoing traffic uses the VNet
Some services need a subnet for themselves. This is called delegation. When App Service is integrated in this way, its outgoing traffic can reach private addresses. It does not make the website private for visitors. For that you need a private endpoint or access rules.
= cards|A clear way out to the internet|Old habit: servers could simply go out|New subnets: private by default|Solution: a NAT gateway with a known address|StandardV2: covers all zones
New virtual networks use private subnets by default, so a server has no hidden way out any more. Attach a NAT gateway if the system must call others. A partner can then put your address on a list. Choose the StandardV2 type if you want to survive the loss of a zone.
= ask|The application must call a laboratory that accepts only known addresses. What do you use?|A NAT gateway with a fixed public address|A public address for each server|A private DNS zone|All outgoing calls then come from the same known address.
The rooms exist. Now add the guards.
## Read network rules in the right order
= table|Rules of the application subnet|Priority;Rule;Source;Port|200;Allow;web-servers;8080|300;Deny;VirtualNetwork;All|65000;Allow (default);VirtualNetwork;All|65500;Deny (default);All;All
A network security group, or NSG, is a list with numbers. Azure starts with the lowest number. The first rule that fits decides, and the rest is not read. Say this sentence until you can say it in your sleep.
= cards|Why rule 300 is needed|Default rule 65000 allows the whole network|Without 300, every server inside could connect|With 300, only the web servers can|Leave gaps between numbers for later rules
Many people write only the Allow rule and think that all other traffic is blocked. From the internet, that is true. From inside the virtual network, it is not. This is the most common gap in Azure networks. An attacker who controls one small server could reach everything else.
= flow|Two lists on the way in|Internet or other subnet|NSG of the subnet|NSG of the network interface|Server
If both exist, the traffic must pass both. For incoming traffic Azure reads the list of the subnet first. For outgoing traffic it is the other way round. Most teams use only the list of the subnet, because two lists make every search harder.
= table|Names instead of addresses|Tool;Stands for|Service tag “Internet”;Everything outside|Service tag “AzureLoadBalancer”;The health probe of Azure|Service tag “Storage.WestEurope”;Storage in one region|Application security group;Your own servers with the same job
Do not block the AzureLoadBalancer tag. If you do, the health probe fails, and the load balancer thinks that all servers are dead. A rule such as “deny everything” with a low number does this without a warning.
= ask|You add “Deny all” with priority 100. Soon the load balancer shows every server as unhealthy. Why?|The rule also blocks the health probe|The servers are too small|Priority 100 is not allowed|Rule 100 is read before the default rule that allows the probe.
The next lesson removes the public address of your data.
## Reach services privately
= flow|A private endpoint|Application: 10.30.2.7|DNS: the storage name leads to 10.30.3.5|Private endpoint: a card in your subnet|Storage account
Storage and databases normally have a public address with a sign-in in front of it. A private endpoint gives them an address in your own network. You then turn off public access, and nobody on the internet can even try to sign in.
= table|Three ways compared|Way;Address of the service;Remark|Public with firewall rules;Public;Simple, only listed networks|Service endpoint;Public, but reached from your subnet;No extra charge|Private endpoint;Private, in your network;Also works from the office, costs per hour and gigabyte
For patient data the clinic chooses private endpoints. The office can use them as well, over its VPN. For a public photo of the building, none of this is necessary.
= flow|The part that goes wrong: DNS|App asks for stbooking.blob.core.windows.net|Alias: stbooking.privatelink.blob.core.windows.net|Private DNS zone: 10.30.3.5|Zone must be linked to the VNet
The application uses the same name as before. A private DNS zone gives the private answer, but only to networks that are linked to it. If the link is missing, the name still leads to the public address, and the storage refuses the request.
= code|Test the name from inside
> # in the console of the web application or on a server
> nameresolver stbooking.blob.core.windows.net
> tcpping stbooking.blob.core.windows.net:443
These two tools exist in the console of a Windows web application. On a Linux server, use nslookup and nc. You want to see an address that begins with 10.30.3. If you see a public address, repair DNS before you touch any other rule.
= ask|The private endpoint is healthy, but the application still reaches a public address. What is missing?|The private DNS zone or its link to this network|A larger subnet|A second storage account|Without the link, the network does not know the private answer.
The clinic has one network. What if there are more?
## Connect networks and people
= flow|Hub and spoke|Office: VPN|Hub network: gateway, firewall, DNS|Spoke 1: booking system|Spoke 2: accounting
Shared things live in the hub. Each system has its own spoke. The spokes are joined to the hub by peering. A new system gets a new spoke, and nothing else has to change.
= cards|Rules of peering|Ranges must not overlap|It is not passed on: spoke 1 does not see spoke 2|Traffic between spokes: through a firewall in the hub|Both sides must be configured
If spoke 1 must talk to spoke 2, send the traffic through a firewall in the hub with your own routes. Then you can control and record it. Azure Virtual Network Manager and Virtual WAN help when there are many networks.
= table|Ways into the network|Need;Tool|The whole office;VPN Gateway, site-to-site|One person at home;VPN Gateway, point-to-site|Steady private line;ExpressRoute|Control one server;Azure Bastion
A VPN gateway needs its own subnet and up to 45 minutes to be created. Plan this before the day of the opening. ExpressRoute is ordered from a network company and takes much longer. It does not use the public internet, but it is not encrypted by itself.
= flow|Azure Bastion|You: in the Azure portal, with second factor|Bastion: in its own subnet|Server: private address only
Bastion opens a remote control session in your browser. The server needs no public address and no open port 3389 or 22 on the internet. Together with just-in-time access from Defender for Cloud, a door is open only while you need it.
= ask|Spoke A and spoke B are both joined to a hub. A cannot reach B. Is this a fault?|No, peering is not passed on. You need a route through the hub or a direct peering|Yes, restart the hub|Yes, both need public addresses|Each peering connects exactly two networks.
You can build a network now. The last lesson helps when it does not work.
## Find a network fault step by step
= steps|From the name to the program|Name: which address does it give?|Route: is there a way there and back?|NSG: which rule decides?|Service firewall: is this network allowed?|Program: does it listen on this port?
Work from top to bottom and write down each result. Do not open rules “to test”. If you are lucky, it works, and you will never know why. If you are not, you have an open door and still a problem.
= table|What the error tells you|You see;Likely meaning|Name not found;DNS|Timeout;A rule drops it, or no route|Connection refused;Server answers, program does not listen|403 from storage;Firewall of the service, or missing role|502 or 503 at the entrance;No healthy application behind it
The 403 has two possible reasons, and the message text shows which one it is. “AuthorizationFailure” often points to the network rules of the storage account. “AuthorizationPermissionMismatch” points to a missing data role.
= cards|Network Watcher|IP flow verify: which rule allows or denies this?|Next hop: where does this packet go?|Connection troubleshoot: test the whole way|Flow logs: who talked to whom?
IP flow verify gives you the name of the rule that decides. This answers in ten seconds what takes an hour by reading lists. Flow logs of the virtual network must be turned on before you need them.
= code|Ask Azure which rule decides
> az network watcher test-ip-flow \
>   --resource-group $RG --vm $VM \
>   --direction Inbound --protocol TCP \
>   --local 10.30.2.7:8080 \
>   --remote 10.30.1.4:51422
The address after local belongs to your server, here with port 8080. The remote one is the caller with a random high port. The answer says Allow or Deny and names the rule. If the name is a default rule, you know that your own rule did not fit.
= ask|The answer is Deny with the rule name “deny-network”. What do you do?|Check why the rule with the lower number did not fit this source|Delete all rules|Create a new server|The caller did not match your Allow rule, for example because it is not in the application security group.
You have a network that you can explain. Next, put something in it.
* Rule 100 denies the virtual network. Rule 200 allows web servers in that network. What happens to the web servers?|They are blocked by rule 100|They are allowed by rule 200|Azure joins both rules|The lowest number is read first, and the first match decides.
* You allow port 8080 from web servers and add no other rule. Can another server in the network connect?|Yes, a default rule allows traffic inside the network|No, everything else is blocked|Only over HTTPS|You need your own deny rule after the allow rule.
* A private endpoint is healthy but the application still connects to a public address. What do you check first?|The private DNS zone and its link to the network|The size of the subnet|The colour of the service status|The normal service name must lead to the private address.
* What makes a normal service name lead to a private endpoint?|A private DNS zone that is linked to the network|A larger subnet|A budget|The name stays the same, and only the answer changes.
* Which tool names the NSG rule that blocks a connection?|IP flow verify in Network Watcher|Azure Advisor|Cost Management|It checks one connection and shows the deciding rule.
# Choose compute, storage and data|Azure • Azure Storage redundancy|https://learn.microsoft.com/en-us/azure/storage/common/storage-redundancy
## Choose how the code runs
= table|Four good options|Option;You manage;Good for|Virtual Machines;Operating system and all above;Old or special programs|App Service;Code and settings;Web applications and APIs|Container Apps;Container image;Several small services|Functions;Only the code;Short work after an event
One person looks after the clinic system, and nobody works at night. So the most important question is not “what is possible?” but “what needs the least care?”. App Service fits the booking website.
= cards|Match the work|Booking website: App Service|Reminder message every morning: Functions|X-ray program for Windows: virtual machine|Three services by two teams: Container Apps
One system can use several options. The X-ray program comes from a company that supports only Windows Server, so there is no choice. Do not turn this one case into a rule for everything else.
= flow|App Service plan and application|Plan: the servers you rent|App 1: booking|App 2: internal page|Slot: new version of booking
The plan decides price, power and functions. The applications share it. You pay for the plan, even if no application runs in it. A small internal page can share a plan with others. Production should have its own, so that a test cannot take its power.
= table|Tiers of a plan, in short|Tier;Use|Free, Shared;First steps only|Basic;Small systems without slots|Standard and Premium;Production: slots, autoscale|Isolated;Own environment inside your network
Functions and prices change, so compare the current table before you decide. The clinic needs slots for safe releases and more than one zone, so it starts with a Premium plan. Two or more instances are needed to spread over zones.
= ask|Three test applications run in the same plan as the production website. The website is slow at noon. What is a good solution?|Give production its own plan|Delete the network|Move the tests to another region but the same plan|Applications in one plan share its processor and memory.
The code has a home. Now store the letters.
## Choose how storage is copied
= table|Where are the copies?|Option;Copies;Survives|LRS;One region, not spread over zones for you;A broken disk or server|ZRS;Three zones, at the same time;The loss of a zone|GRS;Second region, a little later;The loss of a region|GZRS;Three zones and a second region;Both
You choose this for the whole storage account. The clinic chooses ZRS, because the letters must be available when a zone fails and must stay in one region. The two options with G copy later, so the newest changes may be missing after a disaster.
= cards|Before you choose GRS|The second region is fixed by the pair|Is this country allowed for patient data?|Not all regions have a pair|The copy is normally not readable
With read access (RA-GRS or RA-GZRS) you can read the copy at any time. Without it, the copy becomes usable only after a failover. Check the location of the second region with the person who is responsible for data protection before you turn it on.
= flow|Copies do not protect from mistakes|Someone deletes a letter|All copies delete it too|Soft delete keeps it for 14 days|Restore: the letter is back
Turn on soft delete for files and for containers. Turn on versioning if files are changed, because it keeps the older content. For letters that nobody may change for years, use immutable storage. It blocks changes and deletion until the time is over.
= code|A storage account with safe settings
> az storage account create \
>   --name $SA --resource-group $RG \
>   --location westeurope --sku Standard_ZRS \
>   --allow-blob-public-access false \
>   --allow-shared-key-access false \
>   --min-tls-version TLS1_2
Two lines deserve attention. The first “false” means that nobody can make a container public by mistake. The second one turns off the account keys. A key opens everything in the account and never expires, so it is better if it cannot be used at all. Check first that no old program needs it.
= ask|Letters were overwritten with empty files. The account uses GZRS. What helps?|Versioning or a backup|The copy in the second region|A faster network|The empty files were copied everywhere. Only an older version helps.
Letters are safe. Bookings belong in a database.
## Keep the database available and recoverable
= table|From needs to settings|The clinic says;You choose|“At most 15 minutes of bookings may be lost”;Automatic backups with point-in-time restore|“At most two hours on paper”;Zone redundancy and a practised restore|“Keep yearly data for 10 years”;Long-term retention
RTO is how long you can be offline, here two hours. RPO is how much data you can lose, here 15 minutes. Write these two numbers at the top of your plan. They decide nearly everything else, also the price.
= flow|Zone redundancy|Main copy: zone 1|Each write: also saved in another zone|Zone 1 fails|Azure moves to a healthy zone
You turn it on as a setting of Azure SQL Database. The name of the server stays the same. Open connections break, so the application must connect again and repeat the last action. Good database libraries can do this. Test it, because many programs simply show an error.
= flow|Point-in-time restore|09:59: bookings are fine|10:00: a wrong command deletes them|Restore to 09:59: a NEW database|Check, then switch the application
Azure SQL keeps backups for 7 days by default. You can choose up to 35. The restore does not change the damaged database. It creates a second one next to it. Compare both, copy the missing rows, or point the application to the new one.
= table|If the region is lost|Way;Loss;Speed;Price|Geo-restore from backup;More;Slow;Low|Failover group to a second region;Little;Fast;A second database
With a failover group, the application uses one name that always leads to the active side. Remember the application itself. A database in a second region does not help if the website exists only in the first one.
= ask|A wrong command deleted all bookings at 10:00. Zone redundancy is on. What brings them back?|Point-in-time restore to a new database|Zone redundancy|A restart|The deletion was saved in every zone. The backup knows the time before it.
All parts exist. The next lesson gives them one entrance.
## Put one entrance in front
= table|Four services that share traffic|Service;Works with;Area|Azure Front Door;Web requests;The world|Application Gateway;Web requests;One region|Azure Load Balancer;Any TCP or UDP;One region, or global|Traffic Manager;DNS answers only;The world
Ask two questions. Is it web traffic? Is it one region or the world? The clinic has web traffic in one region. Application Gateway is enough. It chooses Front Door because it also wants protection at the edge and fast static files.
= flow|How Front Door sends a request|Endpoint: booking.clinic.example|WAF: blocks harmful requests|Route: /api or everything else|Origin group: healthy web applications
The health probe asks each origin regularly. If an origin does not answer correctly, Front Door stops using it. Certificates for your own domain can be created and renewed by Azure. This removes one of the most common reasons for a sudden outage.
= flow|Close the side door|Internet: only through Front Door|App Service: accepts only this Front Door|Direct visit to azurewebsites.net: refused
A web application has a second, public name. If it stays open, attackers go around your firewall. Limit access to the service tag AzureFrontDoor.Backend and also check the header with your own Front Door ID. With the Premium tier you can use a private connection instead.
= table|A good health page|Question;Answer for the clinic|Which page?;/health|What does it test?;The application is ready|What not?;The laboratory of a partner|What does it show to strangers?;Only “ok”
If the page also tests a partner, a problem there marks your own healthy website as broken. If the page shows versions and server names, it helps attackers. Keep the details for your logs.
= ask|Front Door has a firewall, but attacks still reach the website. What did the team forget?|The website can still be reached directly by its second name|To buy a larger plan|To create a second region|Allow only your own Front Door to reach the application.
The system is online. Next, keep it online.
* Which option keeps copies in several zones of one region?|ZRS|LRS|GRS|ZRS copies synchronously across three or more zones in the region.
* A file is deleted by mistake in an account with GRS. What helps?|Soft delete|The copy in the second region|A faster network|The deletion is copied as well. Soft delete keeps the file for a set period.
* You restore an Azure SQL database to 09:00. What do you get?|A new database with the data from 09:00|The old database, changed back in place|A list of changes since 09:00|Point-in-time restore creates a new database beside the old one.
* What do applications in the same App Service plan share?|Processor and memory|Passwords|The database|The plan is the group of servers that you rent.
* Which service shares web traffic within one region and understands paths?|Application Gateway|Traffic Manager|NAT gateway|Traffic Manager gives only DNS answers.
# Release, observe and recover|Azure • Deployment slots in App Service|https://learn.microsoft.com/en-us/azure/app-service/deploy-staging-slots
## Release with deployment slots
= flow|A release without a break|Put version 2 in the staging slot|Test it there|Swap: Azure warms it up first|Production: version 2, staging: version 1
A slot is a second, complete copy of the application with its own address. During the swap, Azure starts the new version with the settings of production and sends requests to it. Only when it answers does the traffic change. Version 1 waits in staging. If something is wrong, you swap back.
= table|Settings: which ones move?|Setting;Normal;Marked as slot setting|Database of the test system;Moves to production!;Stays in staging|Colour of the website;Moves with the code;Stays|Log level;Moves with the code;Stays
Normal settings travel with the code. The connection to the test database must not travel. Mark it as a deployment slot setting. If you forget it, patients see test names after the swap. This is the most famous mistake with slots.
= code|Release and return
> az webapp deploy --resource-group $RG \
>   --name $APP --slot staging \
>   --src-path booking.zip --type zip
> az webapp deployment slot swap \
>   --resource-group $RG --name $APP \
>   --slot staging --target-slot production
> # to return, run the swap command again
The same command brings you forward and back. That is why it is so valuable at a bad moment. Write it into your instructions and try it before you need it. You can also send 10% of the traffic to a slot first and compare the errors.
= cards|The database must fit both versions|Release 1: add the new column|Both versions work with it|Release 2: use the column|Later: remove the old one
A swap changes the code in seconds, but it does not change the database back. If version 2 removes a column, version 1 no longer works, and your way back is closed. So never delete and release on the same day.
= ask|After a swap, patients see names from the test system. What do you do first?|Swap back|Delete the test database|Restart the plan|Bring back the good version first. Then mark the database setting as a slot setting.
The release is safe. But how do you know that patients can book?
## See what patients see
= table|Start with the patient|Number;Question|Successful bookings per hour;Does the main task work?|Failed requests in percent;Do patients see errors?|Response time, 95th percentile;Do patients wait?|Dependency failures;Is the database or a partner the cause?
Look at the first line first. A calm server with zero bookings on a Monday morning is not healthy. Application Insights collects the other numbers from your application, and you can add your own, such as “booking completed”.
= flow|One request from start to end|Browser: 2.1 s|Website: 2.0 s|SQL query: 1.8 s|Answer: the query is slow
This view is called an end-to-end transaction. All parts have the same operation number, so you can follow one patient through the system. Without it, everybody checks their own part and says that it is fine.
= code|Ask Log Analytics a question
> AppRequests
> | where TimeGenerated > ago(1h)
> | summarize total = count(),
>     failed = countif(Success == false)
>     by bin(TimeGenerated, 5m)
> | order by TimeGenerated asc
The language is called KQL. Read it like a pipe. Take all requests, keep the last hour, count them in steps of five minutes, and sort them. In the portal you can draw the result as a graph. Learn where, summarize and order first. They answer most questions.
= table|Alerts that make sense|Alert;Who;When|No booking for 30 minutes in opening hours;Call the manager;At once|Failed requests above 2%;Call the manager;After 5 minutes|Certificate ends in 20 days;Email;In the morning
Nobody works at night, so not every message may wake somebody. An action group decides who gets a call, a message or an email. Test it with a real message. A wrong phone number is discovered either in the test or in the emergency.
= ask|All servers are green, but no patient has booked since 9 o’clock on a busy Monday. What do you do?|Treat it as an outage and look at the booking path|Wait for a red server|Delete old logs|The number that matters to patients is zero.
You see problems early. Next, describe the system so that you can build it again.
## Describe the system in code
= code|A storage account in Bicep
> param location string = resourceGroup().location
> param name string
>
> resource letters 'Microsoft.Storage/storageAccounts@2023-05-01' = {
>   name: name
>   location: location
>   sku: { name: 'Standard_ZRS' }
>   kind: 'StorageV2'
>   properties: {
>     allowBlobPublicAccess: false
>     minimumTlsVersion: 'TLS1_2'
>   }
> }
Bicep is the language for Azure templates. A param is a question that you answer at the deployment. A resource has a type and a version of the API. Compare it with the command in the last module. It has the same settings, but this file can be reviewed, stored and used again.
= flow|A safe change|Edit the file|Colleague reviews|What-if: shows the plan|Deploy|Check bookings
What-if changes nothing. It shows with colours and signs what would be created, changed or deleted. Sometimes it shows changes that will not really happen, because some services fill in default values. Learn which ones are normal in your system.
= table|Two modes of deployment|Mode;A resource in the group that is not in the file|Incremental (normal);Stays|Complete;Is deleted!
Complete mode is dangerous when somebody has created a database by hand in the same group. For planned removal, look at deployment stacks. They remember what belongs together and can also protect the resources from changes by hand.
= cards|After the first deployment|Do not repair by hand, change the file|Run what-if every week to find differences|One file for test and production, other parameters|Secrets come from Key Vault, never from the file
If the file and reality are different, nobody trusts the file. Then people begin to click again, and the advantage is gone. A difference found by what-if on a calm Tuesday is a small task.
= ask|What-if shows that the database will be deleted. You wanted to change only a tag. What do you do?|Stop, and check the mode and the file|Deploy at night|Ignore it, what-if is only a guess|Perhaps the mode is Complete, and the database is missing in the file.
One thing is left before you go deeper. Practise a bad day.
## Practise the recovery
= table|Exercises for the clinic|Exercise;Expected|Swap back a release;Less than 2 minutes|Restore the database to 10:00;New database in less than 1 hour|Bring back a deleted letter;Less than 10 minutes|Work on paper;Reception knows the forms
The last line has no technology in it, and it is often forgotten. If the system is down, the reception still needs to know who comes at 11 o’clock. A list that is printed or saved every morning is a cheap and good solution.
= steps|Practise a restore|Choose a time in the past and count the bookings|Restore to a new database in the test group|Compare the numbers|Point the test website to it|Write down the time for each step
Write down the complete time, from the first phone call to the first new booking. The technical restore is only a part of it. Finding the right moment and deciding who may switch often takes longer.
= flow|Decide in the right order|Is data still being destroyed? Stop the program|Can we swap back? Do it|Is data missing? Restore next to it|Is the region down? Use the second one
Under stress, people begin with the largest measure. A complete move to another region is slow and risky. Most problems come from a release, and the way back takes a minute. Hang this list on the wall.
= cards|After each exercise|What surprised us?|Which instruction was wrong?|Which right was missing?|Who changes what, until when?
Missing rights are a classic. The person on call may not restore the database, and the only Owner is on holiday. Use a role that can be activated for a short time, as you will see in the identity module.
= ask|A release at 14:00 causes wrong bookings, and more arrive every minute. What is the first step?|Stop the damage: swap back or stop the program|Restore the database at once|Move to a second region|If you restore first, the faulty program writes wrong data again.
The basic system is complete. From here on, each module looks deeper into one part.
* What should you do with the name of the test database when you use slots?|Mark it as a slot setting|Delete it before each swap|Put it in the code|A slot setting stays with its slot during a swap.
* After a swap the live website fails. What is the fastest safe step?|Swap back to the old version|Create a new App Service plan|Change the live code by hand|The old version is still warm in the staging slot.
* What does Bicep what-if do?|Shows planned changes without making them|Applies the changes slowly|Backs up the database|It is a preview. Nothing changes until you deploy.
* What does the KQL word “summarize” do?|It joins many lines into numbers, such as a count|It deletes old lines|It translates the logs|For example, it counts failed requests for every five minutes.
* When should you use complete mode without a check?|Never, it can delete resources that are missing in the file|Always, it is faster|For databases only|Look at what-if first, or use deployment stacks.
# Virtual machines in depth|Azure • Virtual machines overview|https://learn.microsoft.com/en-us/azure/virtual-machines/overview
## Create a machine you will not regret
= cards|A machine is a small group of resources|Virtual machine|Operating system disk and data disks|Network interface in a subnet|Perhaps a public address, better not
When you delete the machine, some of these parts can stay and cost money. In the settings you can choose that the disk and the network interface are deleted together with it. For practice machines, always choose this.
= table|Read the name D4ads_v6|Part;Meaning|D;Family: general purpose|4;Number of virtual processors|a;AMD processor|d;With a local temporary disk|s;Premium storage is possible|v6;Version
Families are D for general work, F for much processor power, E for much memory and B for quiet machines with short peaks. Choose the newest version that your region offers. Older ones, such as the first B series, have an announced end.
= code|A private Linux machine
> az vm create --resource-group $RG \
>   --name vm-xray-test --image Ubuntu2404 \
>   --size Standard_B2ats_v2 \
>   --vnet-name clinic --subnet app \
>   --public-ip-address "" --nsg "" \
>   --admin-username clinicadmin --generate-ssh-keys \
>   --assign-identity
The two empty values say “no public address” and “no extra NSG”, because the subnet has one already. The last option gives the machine a managed identity. You will connect through Bastion, so no door to the internet is necessary.
= table|Stopped is not always stopped|State;Compute cost?;Disk cost?|Running;Yes;Yes|Stopped (from inside the system);Yes;Yes|Stopped (deallocated);No;Yes|Deleted with disks;No;No
Use az vm deallocate or the button in the portal. If you shut down Windows from its own menu, Azure keeps the hardware for you, and you pay. For test machines, set the automatic shutdown time in the evening. It deallocates the machine.
= ask|A test machine was shut down in Windows on Friday. On Monday the compute cost is unchanged. Why?|The machine was not deallocated|The disk was too large|Weekends are always charged|Only the state “Stopped (deallocated)” ends the compute cost.
One machine is a risk. Next, use several.
## Use zones and scale sets
= table|Protection against failures|Tool;Protects from|One machine with premium disks;Little|Availability set;One rack or planned maintenance in a data centre|Availability zones;Loss of a zone|Second region;Loss of a region
Use zones for new systems. Availability sets are the older way and still useful in regions without zones. You cannot simply add an existing machine to a set later, so decide before you create it.
= flow|A Virtual Machine Scale Set|Model: how a machine looks|Minimum 3, one in each zone|Rule: CPU above 60%, add one|Load balancer: sends traffic to healthy ones
Choose the flexible orchestration mode for new sets. The machines behave like normal ones, and you can mix sizes and Spot machines. The set needs a health signal, either from the load balancer or from a small extension. Without it, Azure does not know that your program has crashed.
= table|Autoscale rules come in pairs|Rule;Value|Add one machine;CPU above 60% for 10 minutes|Remove one machine;CPU below 30% for 10 minutes|Never fewer than;3|Never more than;9
Many people write only the first rule. Then the number grows and never falls. Leave a distance between the two values. If you add at 60% and remove at 55%, the set adds and removes machines all day long. This is called flapping.
= flow|Update many machines|New image in the Compute Gallery|Rolling upgrade: some machines at a time|Health check after each group|Stop if too many are unhealthy
Azure Compute Gallery stores your images with version numbers and copies them to other regions. Do not repair single machines. Build a new image, test it, and let the set change step by step.
= ask|A scale set has grown to 9 machines and never gets smaller. What is missing?|A rule that removes machines|A larger maximum|A second gallery|Autoscale needs a rule for each direction.
Next, look at disks and backups.
## Disks and backups
= table|Managed disk types|Type;Good for|Premium SSD v2;Databases, speed and size set separately|Premium SSD;Production in general|Standard SSD;Web servers with little load|Standard HDD;Copies that are rarely read|Ultra Disk;Very large databases
Both the disk and the machine have a limit for speed. A fast disk on a small machine is wasted money. If a database is slow, compare both limits in the metrics before you buy a larger disk.
= cards|Good to know|Data belongs on a data disk, not on the system disk|The temporary disk loses its data|A disk can grow, but not shrink|ZRS disks survive the loss of a zone
Drive D on Windows machines is often the temporary disk. Its name says it. Still, people store files there, and after a maintenance event the files are gone. Tell every new colleague on the first day.
= flow|Azure Backup for machines|Policy: every night, keep 30 days|Snapshot: fast restore for some days|Recovery Services vault: safe copy|Restore: machine, disk or single files
Often you need only one file, not a complete machine. File recovery connects the backup as a drive, and you copy what you need. Soft delete in the vault keeps deleted backups for some time, so an attacker or a tired colleague cannot remove them at once.
= table|Snapshot, image or backup?|Tool;Use|Snapshot;Quick copy of one disk before a risky change|Image;Template for many equal machines|Backup;Regular copies with rules and protection
A snapshot that you make by hand is not a backup plan. Nobody deletes it, nobody checks it, and it lies in the same subscription. Use it for the hour in which you do something risky, and delete it afterwards.
= ask|A colleague needs one folder from last Tuesday, on a machine that runs in production. What do you use?|File recovery from Azure Backup|Restore the complete machine over the old one|A new image|You mount the backup and copy only this folder. Production goes on.
The last lesson of this module is about daily care.
## Updates and remote work
= flow|Azure Update Manager|Assess: which updates are missing?|Schedule: Wednesday 02:00|Groups: test first, production one week later|Report: who is not up to date?
Update Manager works for machines in Azure and, with Azure Arc, also for servers in your own building. Set the maintenance time and the order once. Look at the report each month. The machine that is never up to date is usually the one that nobody owns.
= code|Run a command without signing in
> az vm run-command invoke \
>   --resource-group $RG --name $VM \
>   --command-id RunShellScript \
>   --scripts "df -h" "systemctl status booking"
The command travels through the Azure agent in the machine. You need no open port. It runs with the highest rights inside the system, so give this permission to very few people. Every call is written in the activity log.
= cards|Safer sign-in to machines|Sign in with Microsoft Entra ID, not with local users|Second factor for every administrator|Just-in-time: port opens for one hour|Bastion: no public address
With Entra sign-in, an account that is closed today cannot open any machine tomorrow. Local users are forgotten and live for years. Keep one local user for emergencies and store its password in Key Vault.
= steps|Can this machine become a service?|What does it do?|Is there a managed service for this?|Does the producer support it?|What would the change cost?|Plan it, or write down why not
Each machine is a small animal that needs food every week. Go through this list once a year. A web server can usually move to App Service, and a database to Azure SQL. The X-ray program must stay, and now everybody knows why.
= ask|You need to see the free disk space of a machine without a public address, right now. What is quickest?|Run Command|Create a public address|Restore a backup|It uses the Azure agent and needs no network door.
You know machines well now. Next, storage in depth.
* Which state ends the compute cost of a virtual machine?|Stopped (deallocated)|Shut down from inside the system|Restarting|Only then does Azure release the hardware.
* What does the letter E in a size name such as E4s_v5 stand for?|A family with much memory|A test machine|A machine without a disk|D is general purpose, E has more memory and F has more processor power.
* What is flapping?|Machines are added and removed again and again|A broken disk|A slow DNS answer|Leave enough distance between the two autoscale values.
* What happens to data on the temporary disk after maintenance?|It can be lost|It is copied to Blob Storage|It is encrypted|Never store anything there that you need.
* Which tool plans updates for many machines?|Azure Update Manager|Azure DNS|Traffic Manager|It also covers servers outside of Azure through Azure Arc.
# Storage and files in depth|Azure • Security recommendations for Blob Storage|https://learn.microsoft.com/en-us/azure/storage/blobs/security-recommendations
## Decide who can read a file
= table|Three ways into a storage account|Way;Remark|Microsoft Entra ID with a role;Best choice, each person and program is known|Shared access signature (SAS);A link with limited rights and time|Account key;Opens everything and does not expire
Use Entra ID wherever you can. A role shows who has access, and you can remove it for one person. With an account key, everybody looks the same in the logs. If a key is lost, you must change it for all programs at once.
= flow|A link for one letter|Patient signs in to the clinic website|Website checks: is this your letter?|Website creates a user delegation SAS for 5 minutes|Browser downloads from storage
A user delegation SAS is signed with Entra credentials and not with the account key. It can live for seven days at most. Use minutes, not days. The second step is the important one, because storage cannot know which patient a letter belongs to.
= code|Create a short-lived link
> END=$(date -u -d "+5 minutes" +%Y-%m-%dT%H:%MZ)
> az storage blob generate-sas \
>   --account-name $SA --container-name letters \
>   --name 4711.pdf --permissions r \
>   --expiry $END --https-only \
>   --auth-mode login --as-user --full-uri
The letter r stands for read. The options auth-mode and as-user make it a user delegation SAS. Your account needs a data role that includes the right to create such a key. The answer is a long address. Everyone who has it can open the letter until the time is over, so never write it into a log.
= cards|Close the account from outside|No public containers|No account keys|Public network access: off, or only selected networks|Private endpoint for the application
Each line closes another door. A program may have the right role and still be refused, because it comes from the wrong network. This is intended. Remember it when a colleague reports a 403 error from home.
= ask|A partner needs one file for one hour. What do you give them?|A user delegation SAS for this file, valid for one hour|The account key|The role Owner|The link gives exactly one right, for one file and for a short time.
Next, let old files become cheaper by themselves.
## Move and protect files automatically
= table|Access tiers|Tier;For;Minimum time|Hot;Used often;None|Cool;Used rarely;30 days|Cold;Used very rarely;90 days|Archive;Almost never, must be brought back first;180 days
The colder the tier, the cheaper the storage and the more expensive the reading. If you delete or move a file before the minimum time, you pay for the missing days. A file in Archive cannot be opened at once. Bringing it back can take up to 15 hours with standard priority.
= code|A rule for old letters
> {
>   "rules": [{
>     "name": "old-letters", "enabled": true, "type": "Lifecycle",
>     "definition": {
>       "filters": {"blobTypes": ["blockBlob"],
>                   "prefixMatch": ["letters/"]},
>       "actions": {"baseBlob": {
>         "tierToCool": {"daysAfterModificationGreaterThan": 90},
>         "delete": {"daysAfterModificationGreaterThan": 3650}
>       }}
>     }
>   }]
> }
This rule moves letters to Cool after 90 days and deletes them after ten years. The prefix begins with the name of the container. Ask the responsible person for the legal time before you write a delete rule. A rule works quietly every day, and it does not ask you again.
= table|Which protection for which mistake?|Mistake;Protection|File deleted;Soft delete for blobs|Container deleted;Soft delete for containers|File overwritten;Versioning|File must never change;Immutable storage|Whole account deleted;Resource lock
The five lines are five different settings. Many people turn on the first one and believe that everything is safe. If somebody deletes the whole container, soft delete for blobs is not enough. You need the second line as well.
= flow|React to a new file|Doctor stores a letter|Event Grid: tells others|Function: checks the file for viruses|Patient gets a message
Event Grid reports that something has happened, for example “blob created”. No program has to look into the container every minute. Microsoft Defender for Storage can check new files for harmful content. Show a file to patients only when the check is complete.
= ask|Somebody deleted the whole container. Only soft delete for blobs was turned on. What was missing?|Soft delete for containers|The Archive tier|A second budget|They are two separate settings, and you need both.
Some programs need a folder instead of an address on the web.
## Share folders with Azure Files
= table|Blob Storage or Azure Files?|Question;Blob Storage;Azure Files|How do programs use it?;Web address or SDK;As a network drive|Good for;Letters, pictures, backups;Old programs, shared folders|Protocol;HTTPS;SMB or NFS
The X-ray program can only write to a drive with a letter. It does not know web addresses. Azure Files gives it a drive that several machines can share. New programs should use Blob Storage directly.
= flow|Azure File Sync|Office server: fast local copy|Sync agent|Azure file share: complete copy|Second office: the same files
The office can keep its fast local server. File Sync copies the content to Azure and can leave rarely used files only in the cloud. When someone opens such a file, it is loaded at that moment. If the old server breaks, you connect a new one, and the files come back.
= cards|When the drive does not connect|SMB uses port 445|Many internet providers block this port|From home: use a VPN|Sign-in: with identity, not with the account key
Port 445 is the first thing to check. In the office network it often works, and at home it does not. Do not solve this with a public exception. A VPN or a private endpoint is the clean way.
= table|Protect a file share|Danger;Protection|A file is changed by mistake;Snapshot of the share|The share is deleted;Soft delete for file shares|An attacker encrypts all files;Azure Backup, kept in a vault
Azure Backup can create the snapshots by a plan and keeps them for the time you choose. Users can often bring back an old version by themselves in Windows with “Previous versions”. Show this to the team, and you will get fewer calls.
= ask|A colleague cannot connect the network drive from home. In the office it works. What is a likely reason?|The internet provider blocks port 445|The file is too large|The region is full|Use a VPN and do not open the storage to everyone.
Files are done. How do large amounts of data get to Azure?
## Move large amounts of data
= table|Calculate before you begin|Data;At 100 Mbit per second|100 GB;About 2 to 3 hours|1 TB;About 1 day|10 TB;About 10 days|100 TB;About 100 days
These are rough values for a line that is completely free. In reality an office also works on this line. With 100 TB it is clear that another way is needed. Azure Data Box is a device that Microsoft sends you. You copy your data onto it and send it back.
= table|The right tool|Task;Tool|Copy files once or by script;AzCopy|Look at files with the mouse;Storage Explorer|Regular data from many sources;Azure Data Factory|Move complete servers;Azure Migrate|Very large amounts, slow line;Azure Data Box
Azure Migrate first looks at your servers and shows which ones talk to each other. This list is worth a lot. A server that nobody remembers can be the one that prints the labels in the laboratory.
= code|Copy a folder and check it
> azcopy login
> azcopy copy "./letters" \
>   "https://$SA.blob.core.windows.net/archive" \
>   --recursive --put-md5
> azcopy sync "./letters" \
>   "https://$SA.blob.core.windows.net/archive/letters" \
>   --recursive
The command copy transfers everything. The command sync transfers only what is new or has changed. The option put-md5 stores a checksum with each file, so that you can check later whether the content is still the same. After the copy, compare the number and the total size.
= steps|Move without a long break|Copy everything while people work|Repeat with sync, the difference gets smaller|Evening: stop changes, last sync|Switch the program, test ten letters|Keep the old server read-only for some weeks
The long part happens while everybody works. Only the last small difference needs a break. The way back is the old server. Delete it only after the date that you agreed on, and after a tested backup in Azure.
= ask|10 TB must move, and the clinic can close for only one hour. How do you do it?|Copy in advance, then transfer only the last changes in the break|Copy everything in this hour|Delete the old data first|The first copy may take days because people can continue to work.
You know where files belong. Next, look deeper into databases.
* Which SAS is signed without the account key?|User delegation SAS|Account SAS|No SAS|It uses Microsoft Entra credentials.
* You delete a file in the Cool tier after 10 days. What happens?|You still pay for the rest of the 30 days|Nothing, it is free|The file cannot be deleted|Each cooler tier has a minimum time.
* Which port does an SMB network drive need?|445|443|3389|Many internet providers block it.
* Which AzCopy command transfers only new and changed files?|sync|copy|login|It makes the last step before the switch short.
* Which setting brings back a complete container that was deleted?|Soft delete for containers|Soft delete for blobs|Archive tier|Each of the two settings protects a different level.
# Databases in depth|Azure • Automated backups in Azure SQL Database|https://learn.microsoft.com/en-us/azure/azure-sql/database/automated-backups-overview
## Choose the right database
= table|Relational databases on Azure|Service;Good for|Azure SQL Database;New applications, one database|Azure SQL Managed Instance;Moving an old SQL Server with many functions|SQL Server on a virtual machine;Full control, or special versions|Azure Database for PostgreSQL or MySQL;Open-source applications
Start at the top. Go down only if something is missing. The booking system is new, so it uses Azure SQL Database. The old accounting program uses jobs and several databases in one server, so a Managed Instance is a better place for it.
= table|Two ways to buy Azure SQL|Model;You choose|vCore;Processors, memory and storage separately|DTU;One number for everything together
The vCore model is easier to compare with your old server, and it supports the discount for existing licences. In its serverless option, the database gets smaller when it is quiet and can pause. The first request after a pause needs about a minute, so this is good for tests and not for the reception.
= cards|Service tiers in the vCore model|General Purpose: most systems|Business Critical: very fast, several copies, one readable|Hyperscale: grows very large, fast copies
Do not choose the most expensive one “to be safe”. Zone redundancy is also possible with General Purpose. Business Critical is for systems with very many small and fast writes. Look at your measured numbers first.
= flow|Many small databases|Clinic A: busy in the morning|Clinic B: busy in the evening|Elastic pool: shared power|Lower cost than two large ones
If a software company runs one database per clinic, most of them wait most of the time. An elastic pool shares the power. It works well when the busy hours are different. If all are busy at the same time, it does not help.
= ask|An old SQL Server uses SQL Agent jobs and questions across several databases. Which target needs the fewest changes?|Azure SQL Managed Instance|Azure Cosmos DB|Blob Storage|It is very close to a normal SQL Server, but Azure looks after it.
Next, connect the application without a password.
## Connect safely
= flow|Sign in without a password|Web app: managed identity|Entra ID: token for the database|Azure SQL: knows this identity as a user|Rights: only read and write
Azure SQL can use Microsoft Entra ID. You can even turn off SQL passwords completely. Then there is no password that could be in a file, in an email or in an old backup.
= code|Give the application only what it needs
> CREATE USER [app-booking-prod-weu]
>   FROM EXTERNAL PROVIDER;
> ALTER ROLE db_datareader
>   ADD MEMBER [app-booking-prod-weu];
> ALTER ROLE db_datawriter
>   ADD MEMBER [app-booking-prod-weu];
You run these lines in the database, signed in as the Entra administrator. The name is the name of the web application. The two roles allow reading and writing data. They do not allow changing or deleting tables. Changes of tables belong to the pipeline, which has its own identity.
= table|A connection that breaks for a moment|Situation;Good reaction|Database moves to another zone;Wait some seconds, connect again|Too many requests;Wait longer after each try|Wrong password or missing right;Do not repeat, report an error
Short breaks are normal in the cloud. Microsoft calls them transient faults. Many libraries can repeat for you, but only if you turn it on. Be careful with a write. If the answer is lost, the booking may already exist. Give each booking a unique number, so that a repeated one is recognised.
= cards|Protect the content|TDE: encrypts files and backups, on by default|TLS: encrypts the way|Dynamic data masking: hides parts on the screen|Always Encrypted: even administrators cannot read it
Masking is only a cover for the screen. A person with the right queries can still find the values, so it does not replace small rights. For the insurance number of patients, Always Encrypted is stronger, because the key stays with the application.
= ask|A network break happens after “save booking”. The program repeats the request. How do you prevent two bookings?|A unique number for each booking request|A longer password|A larger tier|The database can recognise that this number already exists.
The application works. How do you keep it fast?
## Keep the database fast
= flow|Find the slow query|Query Performance Insight: what uses the most power?|Execution plan: is the whole table read?|Index for this question|Measure again
Azure SQL keeps a history of its queries in Query Store. You can see that a query was fast last week and is slow since the release on Tuesday. This is much better than guessing. Automatic tuning can suggest indexes and also go back to an older, better plan.
= code|An index for the morning list
> CREATE INDEX ix_visit_doctor_day
>   ON dbo.Visit (DoctorId, VisitDate)
>   INCLUDE (PatientId, StartTime);
The question is “show all visits of doctor 3 on this day”. The index is sorted by doctor and day, so the database goes directly to the right place. The two values after INCLUDE are stored in the index too, so the table itself does not have to be read. Each index makes writing a little slower.
= table|What is the limit?|You see;Likely action|CPU at 100%, one bad query;Improve the query|CPU at 100%, many good queries;More vCores|Many queries wait for each other;Shorter transactions|Reports disturb the reception;Read-only replica or other time
More vCores are the easiest answer and often the wrong one. A missing index can need a hundred times more work. If you double the power, it still needs fifty times more. Look at the query first.
= flow|Separate reading from writing|Reception: writes to the main database|Reports: use a readable copy|Connection text: ApplicationIntent=ReadOnly
Business Critical and Hyperscale offer readable copies in the same region. A report on such a copy cannot slow down the reception. The copy can be a short moment behind, so do not use it to check whether a time is still free.
= ask|Since the release on Tuesday, one query is ten times slower. Where do you look first?|Query Store and the execution plan before and after|The price list|The firewall|The history shows what has changed.
Not every question fits a table. That comes next.
## Use Azure Cosmos DB with the right key
= table|When is Cosmos DB a good choice?|Need;Choice|Bookings with rules and reports;Azure SQL|Profile or basket with one clear key;Cosmos DB|Very many events per second;Cosmos DB|Customers on several continents;Cosmos DB in several regions
Cosmos DB stores documents and can answer in a few milliseconds. For the bookings of one clinic it is not necessary. If the clinic later collects blood pressure values from 50,000 devices, it becomes interesting.
= flow|The partition key decides|Device 17: partition A|Device 18: partition B|Question with a device number: one partition|Question without it: all partitions
Choose a value that has many different entries, is used equally and appears in nearly all of your questions. The device number is good. The date is bad, because today all writes go to one place. You cannot simply change the key later. You have to copy the data into a new container.
= table|Request units|Action;Rough cost|Read 1 KB with ID and key;1 RU|Write 1 KB;About 5 RU or more|Question across all partitions;Grows with the data
You pay with request units, short RU. Each answer tells you how many it needed. Look at this number while you develop. A question that needs 900 RU is no problem with ten users, but it is a problem with ten thousand. If you use more than you have, the answer is code 429.
= table|How fresh must an answer be?|Level;Meaning|Strong;Always the newest value|Bounded staleness;Behind by a limited time at most|Session (normal);You always see your own changes|Consistent prefix;Old perhaps, but in the right order|Eventual;Some time later everything is equal
Session is the normal setting and fits most applications. A patient who saves a new phone number sees it at once. Other people may see it a moment later. Strong needs more time and more RU, above all with several regions.
= ask|A container uses the date as its partition key. At noon many writes fail with 429, although the average use is low. Why?|All writes of today go to one partition|The documents are too old|The region has no zones|Use a value such as the device number to spread the work.
Your data is in good hands. Next, connect the parts with events.
* How should the booking application sign in to Azure SQL?|With a managed identity that may only read and write data|As the main user with a long password|With one shared user for all programs|No password can be lost, and the damage of an attack stays small.
* What does the serverless option of Azure SQL do when nobody uses the database?|It can pause and save compute cost|It deletes old data|It moves to another region|The first request after a pause takes longer.
* What does an elastic pool share?|Power between several databases|Patients between clinics|Passwords|It is useful when the databases are busy at different times.
* What is a request unit in Cosmos DB?|A measure for the work of a request|A type of document|A user|Each answer tells you how many it needed.
* Which consistency level lets you always see your own changes and is the normal setting?|Session|Eventual|Strong|Other users may see the change a moment later.
# Serverless and containers|Azure • Azure Functions hosting options|https://learn.microsoft.com/en-us/azure/azure-functions/functions-scale
## Write a good function
= code|A small function in Python
> import logging
> import azure.functions as func
>
> app = func.FunctionApp()
>
> @app.service_bus_queue_trigger(
>     arg_name="msg", queue_name="reminders",
>     connection="ServiceBus")
> def send_reminder(msg: func.ServiceBusMessage):
>     booking_id = msg.get_body().decode("utf-8")
>     logging.info("reminder for booking %s", booking_id)
The part that begins with @app is the trigger. It says when the code runs, here for each message in the queue “reminders”. A function has exactly one trigger. The word connection is the name of a setting and not a password. With a managed identity, the setting contains only the name of the service.
= table|Triggers the clinic can use|Trigger;Example|HTTP;The website asks for free times|Timer;Every day at 7 o’clock: list for the reception|Queue or Service Bus;Send a reminder|Event Grid;A new letter was stored
Bindings save work. An output binding can write a result into storage without a line of connection code. Use them for simple things. When you need full control over errors, use the SDK in your code.
= table|Hosting plans|Plan;Use|Flex Consumption;Recommended serverless plan, can join your network|Premium;Always warm, longer work|App Service plan;Together with existing web apps|Container Apps;Functions as containers
Flex Consumption scales to zero and can keep some copies warm if you wish. The older Consumption plan is now a legacy option. Do not choose it for new systems only because an article shows it.
= cards|Good habits|One function, one job|Open connections once, outside of the function|Limit the number of copies, protect the database|An HTTP answer must come within 230 seconds
The last limit comes from the load balancer in front of the function and not from the function. If the work takes longer, answer at once with “accepted”, put the job in a queue, and let the browser ask for the result later.
= ask|A function creates a report in six minutes and is called over HTTP. The browser shows an error after about four minutes. What is better?|Put the job in a queue and answer at once|A longer timeout in the browser|A second region|The entrance in front of the function ends HTTP requests after 230 seconds.
Next, look at the queues.
## Send work safely with Service Bus
= table|Three services, three jobs|Service;Carries;Example|Service Bus;Work that must be done;Send this reminder|Event Grid;News that something happened;A letter was stored|Event Hubs;A large stream of data;Values from 50,000 devices
Ask what happens if nobody listens. An order for work must wait until somebody does it, so it needs Service Bus. News can go to several receivers or to none. A stream is read by programs that remember their own position.
= flow|Peek-lock, the safe way|Receiver takes the message: it is locked|Work is done|Complete: message is deleted|Error or time over: message is free again
The other mode is called receive and delete. There, the message is gone as soon as it is delivered. If the program crashes a moment later, the reminder is lost. Use this mode only for messages that you can lose.
= steps|One reminder, not two|Read the booking number from the message|Try to save “reminder sent” with this number|Already there? Complete the message and stop|Not there? Send the reminder|Complete the message
A message can arrive a second time, for example when the lock ends while your program is still busy. So the work must be idempotent, which means that doing it twice has the same result as doing it once. Service Bus can also find duplicates by their message ID within a time that you choose.
= flow|Messages that never work|Try 1 to 10: error|Dead-letter queue: message waits here|Alert: number is above 0|Person: repairs the cause and sends it again
By default, a message moves to the dead-letter queue after ten failed tries. It is a side road, not a bin. Azure does not delete these messages for you. If nobody looks, patients wait for reminders that never come.
= ask|The dead-letter queue has 40 messages, and no one knew. What was missing?|An alert when the number is above zero|A larger queue|The receive and delete mode|The service did its job, but nobody was told.
For several small services, use containers.
## Run containers with Container Apps
= nest|The parts of Azure Container Apps|Environment: common network and logs|Container app: booking-api|Revision: version 12|Replicas: 2 to 10 copies
You bring an image, and Azure runs it without showing you a cluster. A revision is a fixed picture of your app. When you change the image or a setting such as the processor size, a new revision is created. The old one can stay for a quick way back.
= code|An app with a public address
> az containerapp create \
>   --name booking-api --resource-group $RG \
>   --environment $ENVIRONMENT \
>   --image $REGISTRY/booking-api:12 \
>   --target-port 8080 --ingress external \
>   --min-replicas 2 --max-replicas 10 \
>   --registry-server $REGISTRY \
>   --system-assigned --registry-identity system
The target port is the port on which your program listens. If it is wrong, the app starts and is marked as unhealthy. The last line lets the app load its image with its identity, so there is no registry password. If you leave out the minimum, the app may go down to zero, and the first patient in the morning must wait.
= table|Rules for more copies|Rule;Example|HTTP;One copy for each 50 requests at the same time|Queue;One copy for each 20 messages|CPU or memory;Above 70%|Time;Four copies from 7 to 10 o’clock
Scaling by queue length is very useful for background work. At night there are no messages and no copies, so there is no usage charge. CPU and memory rules alone cannot go down to zero, because at least one copy is needed to measure them.
= flow|Give a new version to a few patients|Revision 12: 90%|Revision 13: 10%|Compare errors for 30 minutes|100%, or back to revision 12
Turn on the mode for several revisions, and you can divide the traffic. Decide the limit before you begin, for example “back if more than 1% fail”. The old revision is still there, so the way back takes only seconds.
= ask|A new container app starts, but Azure reports it as unhealthy. The program listens on 8080. What do you check first?|The target port|The budget|The number of zones|Azure sends requests to the target port. It must be the port of the program.
When is this not enough? The last lesson compares.
## Kubernetes, registries and workflows
= table|Container Apps or AKS?|Question;Container Apps;Azure Kubernetes Service|Do you see the cluster?;No;Yes|Who plans the updates?;Azure;You, with help from Azure|Special Kubernetes functions?;No;Yes|Good for;Small teams;Platform teams with experience
Kubernetes is powerful, but it is a system of its own that needs care every month. The clinic has one person for everything, so AKS would be a poor choice. A company with 60 services and a platform team decides differently.
= table|Words of Kubernetes|Word;Meaning|Pod;Smallest unit, one or more containers|Deployment;Keeps the wanted number of pods alive|Service;Fixed address for changing pods|Ingress or Gateway;Way in for web traffic|Namespace;Area for one team or system
You need these words in interviews, even if you use Container Apps. Workload identity gives a pod its own managed identity. Again, the idea is the same: no password, and only the rights that are necessary.
= flow|A safe way for images|Build: from a small base image|Scan: known weak points|Registry: number 13, never “latest”|Production: loads with its identity
Azure Container Registry stores your images. Turn off the admin user, because it is a shared password. Use a number or the commit for each version. If something is wrong at night, you must know exactly what was running yesterday.
= table|Connect steps without much code|Tool;Good for|Logic Apps;Workflow with ready connections, such as email or Teams|Durable Functions;Long workflow in code, remembers its state|API Management;One controlled entrance for many APIs
A new patient needs several steps: create a record, wait for a signature, send a welcome letter. The waiting can take days. A normal function cannot wait so long. Durable Functions and Logic Apps save their state and continue when the signature arrives.
= ask|A team of two wants to run four small services in containers. Nobody knows Kubernetes. What do you suggest?|Azure Container Apps|AKS with three clusters|Four large virtual machines|It gives scaling and versions without the care of a cluster.
You have seen all ways to run code. Next, protect the system.
* How many triggers does one function have?|Exactly one|As many as you want|None|The trigger decides when the code runs.
* Which mode deletes a message only after the work is done?|Peek-lock|Receive and delete|Broadcast|If the program fails, the message becomes free again.
* What is a revision in Azure Container Apps?|A fixed version of your app|A region|A backup of the database|You can divide traffic between revisions.
* A web app gets 50,000 device values per second. Which service takes in such a stream?|Event Hubs|Logic Apps|Key Vault|Event Hubs is made for large streams of events.
* Why should you turn off the admin user of a container registry?|It is a shared password that nobody can trace to a person|It makes images larger|It blocks scanning|Use a managed identity with the right to pull images.
# Identity and security in daily work|Azure • Secure your Azure Key Vault|https://learn.microsoft.com/en-us/azure/key-vault/general/secure-key-vault
## Protect sign-ins
= table|What Conditional Access asks|Signal;Decision|Administrator, any place;Second factor that resists phishing|Employee, known device;Allow|Unknown device;Second factor, limited access|Old sign-in method;Block
Most attacks begin with a stolen password and not with a clever program. Conditional Access is like an if-then rule. If this person comes from there and wants this, then ask for that. It needs a Microsoft Entra ID P1 licence. Without it, use the free security defaults.
= flow|Rights for one hour|Admin: normally only Reader|PIM: asks for a reason and second factor|One hour: Contributor|Afterwards: Reader again
Privileged Identity Management, short PIM, gives high rights only for the time in which they are needed. An attacker who steals the account at night finds a Reader. PIM needs a P2 licence or a comparable one. Even a small clinic should think about it for its administrators.
= cards|Emergency accounts|Two accounts that only exist in the cloud|Not part of normal Conditional Access rules|Protected with a security key in a safe|Alert for each sign-in
Imagine a wrong rule that locks out all administrators, or a second factor that does not work. Then you need another door. Test both accounts twice a year. An alarm must ring when somebody uses them, because it is either an emergency or an attack.
= steps|A person leaves the clinic|Disable the account on the last day|End all open sessions|Remove from groups, so all roles go|Check for own keys, SAS links and local users|Give the resources a new owner
The fourth step is often missed. A SAS link or a local user of a machine does not belong to the account and continues to work. This is one more reason to use identities everywhere. With access reviews, managers check the groups every three months.
= ask|What is the main advantage of rights for one hour?|A stolen account normally has no high rights|It is faster|It needs no second factor|The attacker finds only a Reader most of the time.
People are protected. Some secrets still exist. Where do they go?
## Keep secrets in Key Vault
= table|What Key Vault stores|Kind;Example|Secret;The password of a partner system|Key;For encryption, the key does not leave the vault|Certificate;For the website, with renewal
First ask whether you need the secret at all. For Azure services, a managed identity is better. But the laboratory partner gives you a normal API key, and such a key needs a safe place. Never put it into code, a pipeline variable that everyone can read, or a chat.
= flow|The app reads a secret|App setting: only a reference to the vault|Managed identity: signs in|Role: Key Vault Secrets User|Vault: gives the value and writes a log
App Service can use a Key Vault reference in its settings. Your program sees a normal setting and does not know the vault. The role allows reading the content of secrets, but not changing them. Use Azure roles for the vault and not the older access policies.
= code|Store and read a secret
> az keyvault create --name $KV \
>   --resource-group $RG --location westeurope \
>   --enable-rbac-authorization true \
>   --enable-purge-protection true \
>   --retention-days 90
> az keyvault secret set --vault-name $KV \
>   --name lab-api-key --file ./key.txt
The key comes from a file, so it does not appear in the history of your command line. Delete the file afterwards. With purge protection, nobody can remove a deleted vault for good before the time is over. You cannot turn this off again. For a practice vault leave it out, or the name stays blocked.
= table|Change secrets without a break|Step;State|Partner gives a second key;Both work|New version in the vault;App reads the new one|Check that the old key is not used;Look at the logs|Partner deletes the old key;Only the new one works
If a partner allows only one key, there is always a moment in which something fails. Ask for two. Write an end date on each secret, and let Event Grid warn you 30 days before. Secrets without an end date are never changed.
= ask|A web app shows an error for a Key Vault reference. The secret exists. What do you check first?|Does the identity of the app have the role Key Vault Secrets User?|Is the plan large enough?|Is the secret long enough?|The reference works only if the app may read the vault. The network rules are the next point.
Next, find weak points before others do.
## Find weak points and attacks
= table|Two products with similar names|Product;Question|Microsoft Defender for Cloud;Where are my resources weak, and are they attacked?|Microsoft Sentinel;What does it mean when I join the signals of all systems?
Defender for Cloud gives you a list of recommendations and a score. Sentinel collects logs from Azure, Microsoft 365, firewalls and others and looks for patterns. The clinic starts with Defender for Cloud. Sentinel needs people who look at the results.
= steps|Work with the recommendations|Begin with what the internet can reach|Then sign-ins without a second factor|Then sensitive data without protection|Write down exceptions with reason and end date|Repeat every month
Do not chase the score. A hundred small things can raise it, while one open port remains. An exception without an end date is a problem that has been forgotten officially.
= table|Where are the records?|Log;Shows|Activity log;Who changed a resource?|Entra sign-in log;Who signed in, from where?|Resource log;Who read this secret or file?|NSG or VNet flow log;Who talked to whom?
Azure keeps the activity log for 90 days. Resource logs are not stored at all until you create a diagnostic setting. Most people learn this in the middle of an incident. Use a policy to turn on these logs for each new resource.
= code|Who deleted something this week?
> az monitor activity-log list \
>   --resource-group $RG --offset 7d \
>   --query "[?contains(operationName.value, 'delete')].
>     {time:eventTimestamp, who:caller,
>      what:operationName.value}" \
>   --output table
The answer shows time, person and action. If the caller is a long number instead of a name, it is probably a program with a managed identity or a pipeline. Look for this number in Entra ID. For questions across several months, send the activity log to a Log Analytics workspace.
= ask|You want to know who read a secret last week. No log exists. Why?|The diagnostic setting for the vault was never created|Azure deletes logs every hour|Secrets cannot be read|Resource logs start only when you turn them on.
Last, prepare for the day when something goes wrong.
## Respond to an incident
= steps|A colleague clicked on a harmful link|Reset the password and end all sessions|Check the registered second factors|Look at sign-ins and changes since that time|Look for new users, roles, apps and mail rules|Tell the responsible person for data protection
A new password alone is not enough. A stolen session continues to work, and attackers like to add their own phone as a second factor. Do not blame the colleague. If people are afraid, they will report the next click three days later.
= flow|A strange virtual machine|Isolate: network rule that blocks everything|Take snapshots of the disks|Analyse a copy|Build a clean machine from the image
Do not delete the machine, because you need the traces. Do not repair it and use it again. You can never be sure that everything is gone. A clean machine from your own image is faster and safer.
= table|The clock is running|After;Who does what|15 minutes;Person on call: stop the damage|1 hour;Manager: who is affected?|24 hours;Partner: what exactly happened?|72 hours;Report to the authority, if necessary
In the EU, a leak of personal data must often be reported within 72 hours. Health data is specially protected. Decide today who makes this decision and write down the phone number. On a Saturday evening nobody wants to search for it.
= cards|Afterwards: make the system better|What did we notice too late?|Which door was open, and why?|Which change closes it for ever?|Who does it, until when?
“Everybody must be more careful” is not a change. “Sign-in needs a security key from Monday” is one. Good reviews ask how the system allowed the mistake and not who made it.
= ask|A password was stolen and has been changed. What must happen as well?|End all open sessions and check the second factors|Nothing, the password is new|Delete all logs|A stolen session can remain valid, and the attacker may have added an own sign-in method.
Your system is protected. The last module makes the daily work easier.
* What does Privileged Identity Management do?|It gives high rights for a limited time|It stores passwords|It creates backups|Afterwards the person has only the normal rights again.
* Which role lets an application read the content of secrets, but not change it?|Key Vault Secrets User|Key Vault Contributor|Reader|Key Vault Contributor manages the vault and cannot read the secrets with Azure roles.
* For how long does Azure keep the activity log without extra setup?|90 days|One day|Ten years|Send it to Log Analytics or storage for a longer time.
* Which licence-free option protects a small tenant with a second factor?|Security defaults|Microsoft Sentinel|Azure Firewall|Conditional Access needs a paid licence.
* What do you need before you can see who has read a file in storage?|A diagnostic setting for resource logs|A second storage account|A larger plan|These logs are not stored by default.
# Automate, observe and control cost|Azure • What is Bicep?|https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview
## Build a system from modules
= code|One file that uses others
> param environmentName string
>
> module network 'modules/network.bicep' = {
>   name: 'network'
>   params: { name: 'vnet-booking-${environmentName}' }
> }
>
> module web 'modules/web.bicep' = {
>   name: 'web'
>   params: {
>     name: 'app-booking-${environmentName}'
>     subnetId: network.outputs.appSubnetId
>   }
> }
A module is a Bicep file that another file uses. The web module needs the ID of the subnet, so it takes it from the output of the network module. Azure understands from this line that the network comes first. You do not have to write the order.
= table|Same files, different values|Parameter;Test;Production|Plan size;P0v3;P1v3|Instances;1;3|Database copies;One zone;Zone redundant|Backup days;7;35
Keep the values in one parameter file for each environment. If the test environment is built from other files than production, the test proves nothing. Differences in size are fine. Differences in structure are dangerous.
= cards|Bicep or Terraform?|Bicep: only Azure, new functions quickly, no state file|Terraform: many clouds, needs a state file|State file: can contain secrets, protect it|Both: review, preview, repeat
Use what your team knows. If you use Terraform, the state file needs a safe shared place, for example a storage account with a lock, versions and few readers. If you lose it, Terraform no longer knows what belongs to it.
= code|Preview, then deploy
> az deployment group what-if \
>   --resource-group $RG \
>   --template-file main.bicep \
>   --parameters test.bicepparam
> az deployment group create \
>   --resource-group $RG \
>   --template-file main.bicep \
>   --parameters test.bicepparam
The first command only shows. The second one changes. Read the result of the first one line by line. Look for the words Delete and Modify. If you use names from the portal, compare them letter by letter, because a new name creates a new resource next to the old one.
= ask|A deployment created a second, empty database next to the old one. What is a likely cause?|The name in the file is different from the existing one|The region has no zones|What-if was too slow|Azure finds resources by their name. A different name means a new resource.
Next, let a pipeline do the work.
## A pipeline for each change
= flow|From commit to production|Commit: a colleague has reviewed it|Build and unit tests|What-if and deployment to test|Approval|Staging slot, test, swap
Azure Pipelines and GitHub Actions can both do this. The package is built once and moves through all stages. The step before production shows the result of what-if to the person who approves. Approving without looking is only a click.
= flow|No password in the pipeline|Pipeline: shows a signed token|Entra ID: trusts this project and branch|Short-lived access|Role: only for the booking group
This is called workload identity federation. There is no secret that ends on a Sunday or that somebody can copy. Limit the trust to one repository and one branch or environment. Give the role only at the resource group and not at the subscription.
= code|Sign in from GitHub Actions
> permissions:
>   id-token: write
>   contents: read
> steps:
>   - uses: actions/checkout@v4
>   - uses: azure/login@v2
>     with:
>       client-id: ${{ vars.AZURE_CLIENT_ID }}
>       tenant-id: ${{ vars.AZURE_TENANT_ID }}
>       subscription-id: ${{ vars.AZURE_SUBSCRIPTION_ID }}
The three values are names and not secrets. The first lines allow the job to ask for a token. If they are missing, the sign-in fails with a message about the token. This is the most common mistake at the beginning.
= table|Checks in the right order|Check;Time|Style and Bicep build;Seconds|Unit tests;1 minute|Search for secrets and weak packages;2 minutes|Deployment to test and booking test;10 minutes
Put the quick checks first. The last test does what a patient does: it opens the page, books a time and cancels it. If this one test works, most things work. Use invented names, never real patient data.
= ask|What is the advantage of federation compared with a stored client secret?|No secret can be stolen or run out|The build is always faster|It needs no role|The access is created for each run and ends soon after.
Now look at the finished system from above.
## Logs, alerts and dashboards
= flow|Where the numbers go|Resource: diagnostic setting|Metrics: quick numbers|Log Analytics workspace: details|Alert, workbook or question
Azure Monitor is the roof over all of this. Metrics are small and quick, good for alerts. Logs hold details and cost money for each gigabyte. One workspace for one system or company is usually better than twenty small ones, because you can join the data.
= code|Which part is slow?
> AppDependencies
> | where TimeGenerated > ago(4h)
> | summarize calls = count(),
>     p95 = percentile(DurationMs, 95)
>     by Target, DependencyType
> | order by p95 desc
A dependency is something your application calls, such as a database or the laboratory. The answer has one line for each of them, and the slowest is on top. With this question you can say in a minute whether your own database or a partner is the reason.
= table|Alerts with the right volume|Type;Example;Action|Metric alert;Failed requests above 2%;Call|Log alert;No booking for 30 minutes;Call|Activity log alert;Somebody deleted a resource;Email|Service Health alert;Azure has a problem in our region;Message
The last line is free and often forgotten. If Azure itself has a problem, you save an hour of searching in your own system. Alert processing rules can keep alerts quiet during planned work. Always set an end time.
= table|Control the cost of logs|Action;Effect|Sampling in Application Insights;Fewer similar entries|Daily cap;Emergency brake, but you are blind afterwards|Shorter retention for simple logs;Less storage|Basic or Auxiliary logs;Cheaper tables with fewer functions
Look at which table is the largest. Often one program writes the same line a thousand times per minute. Repair this program first. Use the daily cap only as a last protection, because after it, the logs are missing in exactly the hour in which something is wrong.
= ask|The cost of logs has doubled this month. What do you do first?|Find the table and the program that write the most|Turn off all logs|Set the daily cap to zero|One noisy source is often the reason.
Finally, look at the bill and the design once more.
## Review cost and design every month
= steps|One hour each month|Open Cost analysis, compare with last month|Look at the three largest resources|Read the cost suggestions of Azure Advisor|Search for disks and addresses without a machine|Choose one saving, name an owner
Do it together with the person who built the system. A saving that nobody owns will not happen. Check each suggestion with your own knowledge. Advisor does not know that the quiet machine is needed once a year for the audit.
= table|Typical savings, in a good order|Saving;Risk|Delete unused disks and addresses;Low, check the owner|Turn off test systems in the evening;Low|Move old letters to a cooler tier;Low|Smaller plan or machine;Medium, measure first|Savings plan or reservation;A promise for 1 or 3 years
A reservation fits one kind of machine or database in one region and gives a high discount. A savings plan for compute is more flexible. Azure Hybrid Benefit uses licences that the clinic already owns. Buy a promise only after you have found the right size.
= table|The five pillars as questions|Pillar;Question for the clinic|Reliability;When did we last restore the database?|Security;Who has permanent high rights?|Cost;What does one booking cost us?|Operational excellence;Can we go back in two minutes?|Performance;Is the page fast on Monday at 8 o’clock?
These are the pillars of the Azure Well-Architected Framework. The free Well-Architected Review asks more questions and gives you a list. Choose three points and finish them before you begin with the next ones.
= flow|The whole system on one line|Front Door and WAF|App Service in several zones|Private endpoint: Azure SQL and storage|Service Bus and Functions|Monitor, Key Vault, budget
Explain this line aloud in two minutes. Say for each part why it is there, what happens when it fails, and what it costs. Then do the labs and the project. After that you can show your own work in an interview and defend each decision.
= ask|Advisor suggests a smaller machine for the X-ray program. It is quiet, but once a month it runs at 95%. What do you do?|Look at the monthly peak and keep the size or change it by plan|Follow the suggestion at once|Delete the machine|An average hides the important day.
Congratulations. You have finished all lessons of this course.
* What does a module in Bicep do?|It is a file that another Bicep file can use|It stores passwords|It is a type of server|Modules help you to build test and production from the same parts.
* Which file does Terraform need to remember its resources, and what must you do with it?|The state file, and you must protect it|The log file, and you may delete it|The image file, and you must publish it|It can contain secrets.
* Which alert tells you that Azure itself has a problem in your region?|Service Health alert|Metric alert on CPU|Budget alert|It saves you from searching in your own system.
* What is the risk of a low daily cap for logs?|Logs are missing when you need them|The website becomes slow|The database stops|Use it only as an emergency brake.
* Which offer uses licences that you already own?|Azure Hybrid Benefit|Spot|Service Health|It lowers the price of Windows Server and SQL Server.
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
@ Deploy with Bicep and set a rule|Create storage from a file, preview a change, find a change made by hand and let a policy refuse a wrong region.|45|Very small. An empty storage account normally costs nothing. Clean up at the end.|An Azure practice subscription where you are Owner, and Azure Cloud Shell with Bash. Keep the same window open.
+ Write the file|It describes one storage account. The name uses a value that is unique for your resource group.|The last command prints no error. It has created the file main.json.
> RG=tcm-bicep-lab
> cat > main.bicep <<'EOF'
> param location string = resourceGroup().location
> param environmentName string = 'test'
> param minimumTls string = 'TLS1_2'
> resource letters 'Microsoft.Storage/storageAccounts@2023-05-01' = {
>   name: 'tcm${uniqueString(resourceGroup().id)}'
>   location: location
>   tags: { env: environmentName }
>   sku: { name: 'Standard_LRS' }
>   kind: 'StorageV2'
>   properties: {
>     allowBlobPublicAccess: false
>     minimumTlsVersion: minimumTls
>   }
> }
> output accountName string = letters.name
> EOF
> az bicep build --file main.bicep
+ Preview, then deploy|Read the preview before you continue. Nothing exists yet.|The preview shows one resource to create. The last command prints a name that begins with tcm.
> az group create --name $RG --location westeurope
> az deployment group what-if --resource-group $RG --template-file main.bicep
> az deployment group create --resource-group $RG --name lab --template-file main.bicep --query properties.provisioningState
> SA=$(az deployment group show --resource-group $RG --name lab --query properties.outputs.accountName.value --output tsv)
> echo $SA
+ Find a change made by hand|Change the tag directly, as a tired colleague might do. Then compare the file with reality.|The preview shows that the tag env would change from by-hand back to test. The deployment repairs it.
> az storage account update --name $SA --resource-group $RG --tags env=by-hand --query tags
> az deployment group what-if --resource-group $RG --template-file main.bicep
> az deployment group create --resource-group $RG --name lab --template-file main.bicep --query properties.provisioningState
+ Allow only one region in this group|The long number is the built-in policy “Allowed locations”. You assign it to the practice group only.|The last command shows the name only-west-europe.
> SCOPE=$(az group show --name $RG --query id --output tsv)
> az policy assignment create --name only-west-europe --scope $SCOPE --policy e56962a6-4747-49cd-b67b-bf8b01975c4c --params '{"listOfAllowedLocations":{"value":["westeurope"]}}'
> az policy assignment list --scope $SCOPE --query "[].name"
+ Try to break the rule|Ask for a network in another region. You are Owner. Predict what will happen.|The command fails with RequestDisallowedByPolicy. If the network is created, the rule is not active yet. Delete the network with the last command, wait up to 30 minutes and try again.
> az network vnet create --resource-group $RG --name wrong-place --location eastus --address-prefixes 10.99.0.0/16
> az network vnet delete --resource-group $RG --name wrong-place
+ Explain what you saw|Answer in your notes. Why could the Owner not create the network? What is the difference between a role and a policy? What would you do with a change that somebody made by hand on purpose?|Your answer says that a role decides who may act and a policy decides which settings are allowed. A wanted change belongs in the file.
+ Clean up|First remove the rule, then the practice group and everything in it. Check the name first.|After a few minutes, the last command prints false.
> az policy assignment delete --name only-west-europe --scope $SCOPE
> echo $RG
> az group delete --name $RG --yes --no-wait
> az group exists --name $RG
@ Release a container in two versions|Run a container app, divide the visitors between two versions, repair a wrong port and go back.|45|Very small. The app can go down to zero copies, and the free monthly amount normally covers this lab. Clean up at the end.|An Azure practice subscription and Azure Cloud Shell with Bash. Keep the same window open.
+ Prepare the environment|An environment is the common home of container apps. The first command can take a few minutes if the subscription has never used the service.|The last command prints Succeeded.
> az provider register --namespace Microsoft.App --wait
> RG=tcm-container-lab
> az group create --name $RG --location westeurope
> az containerapp env create --name tcm-env --resource-group $RG --location westeurope --logs-destination none --query properties.provisioningState
+ Start version 1|The image is a small example page from Microsoft. The app can go down to zero copies when nobody visits it.|The last command prints 200.
> az containerapp create --name booking --resource-group $RG --environment tcm-env --image mcr.microsoft.com/k8se/quickstart:latest --target-port 80 --ingress external --min-replicas 0 --max-replicas 3 --revisions-mode multiple --revision-suffix v1 --env-vars VERSION=1 --query properties.provisioningState
> URL=$(az containerapp show --name booking --resource-group $RG --query properties.configuration.ingress.fqdn --output tsv)
> curl -s -o /dev/null -w "%{http_code}\n" https://$URL
+ Add version 2 without visitors|First fix all visitors to version 1. Then create version 2 by changing one setting.|The table shows two revisions. Version 1 has the weight 100 and version 2 has 0.
> az containerapp ingress traffic set --name booking --resource-group $RG --revision-weight booking--v1=100
> az containerapp update --name booking --resource-group $RG --revision-suffix v2 --set-env-vars VERSION=2 --query properties.provisioningState
> az containerapp revision list --name booking --resource-group $RG --query "[].[name,properties.trafficWeight]" --output table
+ Send some visitors to version 2, then go back|In a real release, you would compare errors for some time between these commands.|The first list shows 90 and 10. The second shows 100 and 0.
> az containerapp ingress traffic set --name booking --resource-group $RG --revision-weight booking--v1=90 booking--v2=10 --query "[].weight"
> az containerapp ingress traffic set --name booking --resource-group $RG --revision-weight booking--v1=100 booking--v2=0 --query "[].weight"
+ Break the port and repair it|The page listens on port 80. Tell Azure a wrong port and look at the result.|After a short time, the first check no longer prints 200. After the repair, it prints 200 again. Repeat a check if the change needs a moment.
> az containerapp ingress update --name booking --resource-group $RG --target-port 9999 --query targetPort
> sleep 30
> curl -s -o /dev/null -w "%{http_code}\n" --max-time 60 https://$URL
> az containerapp ingress update --name booking --resource-group $RG --target-port 80 --query targetPort
> sleep 30
> curl -s -o /dev/null -w "%{http_code}\n" --max-time 60 https://$URL
+ Clean up|This deletes the practice group and everything in it. Check the name first.|After a few minutes, the last command prints false.
> echo $RG
> az group delete --name $RG --yes --no-wait
> az group exists --name $RG
% azure-nsg|Put the rules in order|Choose priorities and sources so that web servers reach the application, other servers do not, and administrators have a safe way in.
% azure-access|Give just enough access|Choose an identity, a role and a scope so that the booking application can read its letters and nothing more.
% azure-release|Release without an outage|Choose the release settings so that patients never see test data or a broken page, and so that you can go back.
! The booking website cannot read patient letters. The log says that permission is missing. A colleague wants to make the application Contributor on the subscription, because “that always works”.|Give its managed identity a data reader role on this storage|Make it Contributor on the subscription|The application needs to read data in one place. Contributor on a subscription lets it change almost everything.|You assign the role. Two minutes later the website still fails.|Wait up to ten minutes and test again|Add the Owner role as well|New role assignments can take up to ten minutes to work. More access would hide the real cause.
! You swap a new version into production. One minute later, patients see test names in their booking list.|Swap back at once|Restart the application|Patients see wrong data now. Swapping back returns the last good version in seconds.|The old version is back. You must find out why test data appeared.|Check if the database name was marked as a slot setting|Delete the test database|A setting that is not marked moves with the application during the swap.
! On Thursday, 60 patients miss their visit because no reminder arrived. The function is healthy. The queue is empty, but the dead-letter queue holds 60 messages.|Read one failed message and its reason|Send all 60 messages again at once|The messages have already failed ten times. Without a repair, they will fail again.|The reason is a new phone number format since Tuesday. You repair the function and test one message.|Send the rest again and add an alert for the dead-letter queue|Send the rest again and close the case|The next format problem will come. An alert turns three lost days into five minutes.
! You turn off public access for the storage account and add a private endpoint. Now the website cannot open any letter. The log shows a public address for the storage name.|Link the private DNS zone to the network of the website|Turn public access on again and leave it on|The website still asks for the public address. The name must lead to the private one.|Letters open again. The next day a doctor cannot open letters from home.|Let the doctor open letters through the website or a VPN|Add the home address of each doctor to the firewall|Home addresses change and open new doors. The website already checks who the doctor is.
~ Give an application access to files without a password|Turn on a managed identity for the application|Choose a data role that only reads|Assign it on the one storage container|Test one allowed and one forbidden action|The identity must exist first, and only a forbidden action shows that the limit works.
~ Release a new version with slots|Put the new version in the staging slot|Test it with production-like settings|Swap staging and production|Watch bookings and keep the old version ready|You test before the swap and keep a fast way back after it.
~ Find out why a private connection to storage fails|Check which address the storage name leads to|Check the private DNS zone and its network link|Check the network rules on the path|Check the role of the application|A wrong name result is the most common cause, so it comes before rules and roles.
~ Replace a stored password with a managed identity|Turn on the identity of the application|Give it the smallest role that works|Change the application to use the identity and test it|Delete the old password and look for failed sign-ins|The old way stays until the new one is tested. Only deleting the password makes the system safer.
~ React to a stolen account|End all sessions and reset the password|Check the registered second factors|Look for changes since the first strange sign-in|Close the way in and write down what will change|You first stop the attacker, then remove hidden doors, and then learn from it.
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
? A policy with the effect Deny forbids public addresses. An Owner tries to create one. What happens?|Azure refuses it|It works, because an Owner may do everything|It works after a warning|Policy checks the setting and not the person.
? Which lock lets people change a database but not delete it?|CanNotDelete|ReadOnly|No lock can do this|The lock protects the resource. It does not protect the rows inside.
? Two spokes are connected to one hub by peering. How can they talk to each other through the hub?|With routes through a firewall or gateway in the hub|They can do it without any setting|Only with public addresses|Peering is not passed on automatically.
? An administrator needs a remote session on a server without a public address. What fits best?|Azure Bastion|A rule that opens port 3389 to everyone|Azure Front Door|Bastion works in the browser and needs no public address on the server.
? A web application must be protected at the edge and used by visitors in many countries. Which service fits?|Azure Front Door|Azure Load Balancer|NAT gateway|It takes web requests near the visitor and can use a web application firewall.
? A disk is full, and the machine runs in production. What is true about managed disks?|They can grow, but they cannot shrink|They can shrink, but not grow|They must be deleted first|After the change, extend the file system inside the machine.
? Which files should you store on the temporary disk of a virtual machine?|Only files that you can lose|The database|The backups|The content can disappear after maintenance or a stop.
? A patient should open one letter for five minutes. What does the website create after its own check?|A user delegation SAS for this file|A copy of the account key|A public container|The link has one right, for one file and a short time.
? A letter was moved to the Archive tier. A doctor needs it now. What is the problem?|It must first be brought back, which can take hours|It was deleted|It can only be read by an Owner|Use Archive only for files that nobody needs quickly.
? A booking is saved, but the answer is lost, and the program tries again. What prevents a double booking?|A unique number for the request that the database checks|A faster processor|A second budget|The database recognises the number and does not save it twice.
? A query is slow because it reads the whole table. What do you try before you buy more power?|An index that fits the question|A second subscription|A longer backup time|An index can reduce the work many times.
? In Cosmos DB, which question is cheapest?|Read one document by its ID and partition key|Search in all partitions|Count all documents|This goes directly to one place and costs about one request unit for 1 KB.
? Work must not be lost if the receiver crashes. Which Service Bus mode do you choose?|Peek-lock|Receive and delete|No mode is safe|The message is deleted only after the receiver has completed it.
? An HTTP function needs ten minutes. What is a good design?|Answer at once, work through a queue and let the browser ask for the result|Tell the visitor to wait|Use a larger picture|The entrance ends HTTP requests after 230 seconds.
? A container app should cost nothing for compute when no messages wait. Which setting helps?|Minimum of zero copies and scaling by queue length|Minimum of two copies|Scaling by CPU only|Without messages, no copies run.
? Which tool gives an administrator high rights for one hour with a reason?|Privileged Identity Management|Azure Monitor|Azure Files|A stolen account then normally has no high rights.
? A partner gives you an API key. Where do you store it?|In Key Vault, and the app reads it with its managed identity|In the source code|In the name of the resource group|Access is limited, recorded and easy to change.
? You need to see which program asked for a secret last month. What must have been turned on before?|Diagnostic logs of the vault|Accelerated networking|The spending limit|Resource logs are not stored until you turn them on.
? How does a modern pipeline sign in to Azure without a stored secret?|With workload identity federation|With the password of the manager|With an account key|The trust is limited to one project and one branch.
? Azure itself has a problem in your region. Which alert tells you?|A Service Health alert|An alert on disk space|A budget alert|It saves you from searching in your own system first.
: Subscription|A boundary in Azure for billing, limits and access.
: Resource group|A container for resources that are created, changed and deleted together.
: Scope|The place where a role applies: management group, subscription, resource group or resource.
: Managed identity|An identity for an application whose credentials are managed by Azure.
: Private endpoint|A private address in your network for an Azure service.
: Deployment slot|A second copy of an App Service application that you can test and then swap.
: RPO|Recovery point objective. The largest amount of recent data you can accept to lose.
: Azure Policy|Rules for settings. A policy can report, refuse or repair a resource.
: Resource lock|Prevents deleting or changing a resource by accident. It does not protect the data inside.
: Private DNS zone|Gives private answers for names, but only to networks that are linked to it.
: Hub and spoke|A network design with shared services in the middle and one network for each system.
: Azure Bastion|Remote control in the browser for servers without a public address.
: Scale set|A group of equal virtual machines that can grow and shrink.
: Deallocated|A stopped virtual machine without compute cost. Its disks still cost money.
: User delegation SAS|A short-lived link to a file, signed with Microsoft Entra ID and not with the account key.
: Failover group|Copies Azure SQL databases to a second region and gives you one name for the active side.
: Request unit|The measure for work in Cosmos DB. Each request shows how many it needed.
: Peek-lock|A message is locked while you work and deleted only when you complete it.
: Revision|A fixed version of a container app. Visitors can be divided between revisions.
: Conditional Access|If-then rules for sign-ins, for example a second factor for administrators.
: Privileged Identity Management|Gives high rights only for a limited time.
: Purge protection|Nobody can remove a deleted key vault for good before the time is over.
: Diagnostic setting|Sends the logs of a resource to a place where you can search them.
: KQL|The language for questions in Azure logs.
