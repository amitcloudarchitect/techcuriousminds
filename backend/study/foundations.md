Cloud Foundations, Networking & Security|Cloud Engineer|Beginner|Nothing. You only need to be able to use a computer and a web browser|Learn cloud computing from zero with slides and clear explanations. Follow one small shop from its first server to a secure, reliable and affordable system on AWS or Azure.|600
# How computing works|MDN • How the web works|https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works
## What a server does
= say|Welcome to the course|The cloud is other people’s computers, rented by the minute and controlled over the internet.
This course starts from the beginning. You do not need any experience with servers, networks or programming. Each lesson has a few slides. Look at the slide first, then read the explanation below it.
We follow one example all the way through. Green Basket is a small shop that delivers groceries. It has a website, a customer list and a growing number of orders. In every module, the shop has a new problem, and you learn the part of the cloud that solves it.
= flow|A client asks, a server answers|Client: the phone or laptop of a customer|Request: “Show me the vegetables”|Server: a computer that waits for requests|Response: a page with vegetables
A server is a computer that waits for requests and answers them. A client is the device that asks. When a customer opens the Green Basket website, the phone is the client. The phone sends a request, and a server sends back the page.
A server is not a special kind of machine. Your own laptop could be one. Real servers are built to run day and night, and they usually have no screen or keyboard.
= cards|Four things every server needs|Processor (CPU): does the work, step by step|Memory (RAM): holds what the server is using now|Storage: keeps data when the power is off|Network: carries requests in and answers out
You will meet these four words in every cloud service, so it is worth learning them well. Think of a cook in a kitchen. The processor is the cook. Memory is the worktop, where ingredients for the current meal lie. Storage is the cupboard, which is larger but slower to reach. The network is the door where orders come in and meals go out.
If one of the four is too small, the whole server becomes slow. A very fast cook cannot help if the door is blocked.
= table|Which part is too small?|What you notice;Likely cause|Pages are slow and the CPU is at 100%;Not enough processor power|The server stops programs without warning;Not enough memory|New orders cannot be saved;The storage is full|Large photos load slowly, everything else is fast;Not enough network capacity
These are first ideas, not proof. Engineers measure each part before they change anything. In a later module you will see how cloud monitoring shows these numbers as graphs.
The important habit starts here. Do not say “the server is slow”. Ask which of the four parts is at its limit.
= ask|A website is slow. The CPU is at 20%, but memory is at 99%. What should you look at first?|Memory use|A faster processor|A larger disk|The processor has plenty of room. Memory is nearly full, so it is the first suspect.
Try to answer before you move on. Quick checks like this one are not scored. They show you whether to go on or to look back.
## Software on a server
= stack|The layers of a system|Application: the Green Basket website|Runtime: the language environment that runs the code|Operating system: Linux or Windows|Hardware: processor, memory, storage, network
A server does nothing useful without software. Read this slide from the bottom to the top. The hardware is the physical machine. The operating system controls it and shares it between programs. The runtime lets the server run code in a certain language, such as Python, Java or JavaScript. The application is the part customers see.
Remember this picture. Later you will learn that cloud services differ mainly in how many of these layers they manage for you.
= flow|An application often has three parts|Web part: shows pages and buttons|Business part: checks prices, stock and rules|Database: stores customers and orders
Many systems split the work into three parts, called tiers. The web part talks to the customer. The business part makes decisions, such as “is this item in stock?”. The database keeps the facts.
Splitting has two benefits. You can make one part larger without touching the others. You can also protect the database, because customers never need to reach it directly.
= cards|What is a database?|Table: a list of one kind of thing, such as customers|Row: one customer|Column: one fact, such as the postcode|Query: a question, such as “all orders from today”
A database is software that stores data in an organised way and answers questions about it. A spreadsheet looks similar, but a database can serve thousands of people at the same moment, and it keeps the data correct while they all make changes.
Green Basket has a customers table and an orders table. Each order holds the number of its customer, so the shop can find out who ordered what.
= steps|What happens when a customer places an order|The browser sends the basket to the web part|The business part checks price and stock|The database saves the order|The business part starts the payment|The customer sees “Thank you”
Each step can fail for its own reason. If the customer sees an error, the order may still have been saved. That is why good systems write down what they do. These records are called logs, and they help you find the step that failed.
= ask|Which layer shares the hardware between all programs?|The operating system|The application|The database|The operating system, such as Linux or Windows, decides which program gets processor time and memory.
You can now name the layers of a system. The next lesson explains how the devices find each other.
## How the internet connects them
= flow|From a name to a page|You type greenbasket.example|DNS: finds the address of that name|Connection: your browser reaches the address|Page: the server answers
Computers find each other with numbers, called IP addresses. People prefer names. DNS, the Domain Name System, translates the name into the number. It works like the contact list on your phone.
If DNS fails, the server may be perfectly healthy and still nobody can find it. This is a common cause of large outages, so remember to check it.
= cards|Three words for network speed|Latency: how long one message needs to travel|Bandwidth: how much can travel at the same time|Packet: a small piece of a larger message
Think of a road. Latency is the travel time for one car. Bandwidth is the number of lanes. More lanes do not make the road shorter. A server on another continent has high latency, however much bandwidth you buy.
Data travels in packets. A photo is cut into many packets, sent, and put together again at the other end.
= table|Ports: doors with numbers|Port;Used for|80;Web pages without encryption (HTTP)|443;Web pages with encryption (HTTPS)|22;Remote control of a Linux server (SSH)|3389;Remote control of a Windows server (RDP)|5432;PostgreSQL database
One server can offer several services. The port number says which one you want. The IP address is the street address of a building. The port is the number of the door.
You will use ports when you write security rules. A web server needs door 443 open to everyone. Door 22 lets someone control the server, so it should never be open to the whole internet.
= table|HTTP and HTTPS|Question;HTTP;HTTPS|Can others on the way read the data?;Yes;No|Can others change it unnoticed?;Yes;No|Does the browser check who the server is?;No;Yes, with a certificate
HTTP is the language that browsers and web servers speak. HTTPS is the same language inside an encrypted connection. The technology behind the encryption is called TLS. Every real website should use HTTPS, even if it has no login.
A certificate proves that the server belongs to the name in the address bar. It does not prove that the company is honest.
= ask|The website name does not work, but the site opens when you type its IP address. What is the likely problem?|DNS|The server hardware|The database|The server answers, so it is running. The step from name to address is the one that fails.
You now know how a request finds a server. The next lesson shows what it costs a company to run its own servers.
## Life before the cloud
= cards|A company server room needs|Machines: bought years in advance|Power: with batteries and a generator|Cooling: day and night|People: to repair, replace and guard
For many years, a company that needed a server had to buy one. Servers on a company’s own site are called on-premises, often shortened to on-prem. A building full of servers is a data centre.
Green Basket started like this, with one machine under a desk. It worked until the day a cleaner pulled the wrong plug.
= steps|Buying one new server|Guess how much power you will need in three years|Ask for the budget|Order and wait for weeks|Install, connect and test|Pay for all of it, even if you use a tenth
The hard part is the first step. Nobody knows how many customers will come. If you buy too little, the website fails on your best day. If you buy too much, money stands in a rack and does nothing.
= say|The capacity problem|You must buy for the busiest hour of the year, and pay for it in all the other hours.
Green Basket receives 50 orders an hour on a normal day. Before a holiday it receives 600. With its own servers, the shop must own enough for 600 orders. For most of the year, more than nine tenths of that power is not used.
This one problem explains much of the success of cloud computing. If you can rent servers for the busy hours only, you do not have to guess.
= flow|One machine, many virtual machines|Physical server|Hypervisor: divides the machine|Virtual machine 1: runs Linux|Virtual machine 2: runs Windows
Virtualisation made the cloud possible. A program called a hypervisor divides one physical server into several virtual machines. Each virtual machine behaves like a complete computer with its own operating system. It does not notice its neighbours.
A cloud provider owns huge numbers of physical servers. When you “start a server”, you receive a virtual machine on one of them, usually within a few minutes.
= ask|What does a hypervisor do?|It divides one physical server into virtual machines|It encrypts web traffic|It translates names into addresses|Virtual machines share the hardware, and the hypervisor keeps them apart.
Well done. You have finished the background module. Take the short module check, then you are ready for the cloud itself.
* What is a client?|A device or program that asks a server for something|A server without a screen|A person who pays for a server|The client sends the request. The server answers it.
* Which part of a server keeps data when the power is off?|Storage|Memory|The processor|Memory loses its content without power. Storage keeps it.
* What does DNS do?|It finds the address that belongs to a name|It encrypts web pages|It stores customer data|DNS translates names such as example.com into IP addresses.
* Which port do encrypted web pages normally use?|443|22|80|HTTPS uses port 443. Port 80 is for HTTP without encryption.
* Why did companies often own far more server power than they used?|They had to buy enough for the busiest time|Servers could only be bought in large groups|Unused servers were free|Own hardware must cover the peak, so much of it is idle at other times.
# What cloud computing is|Microsoft Learn • Describe cloud concepts|https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/
## The idea of the cloud
= say|A definition you can remember|Cloud computing means using computing services over the internet, when you need them, and paying for what you use.
“Computing services” covers much more than servers. It includes storage, databases, networks, security tools, analytics and artificial intelligence. You choose a service on a web page or with a command, and it is ready in minutes.
The provider owns the buildings and machines. The largest public providers are Amazon Web Services (AWS), Microsoft Azure and Google Cloud. This course uses AWS and Azure for its examples.
= cards|Five signs of a real cloud|Self-service: you start it without calling anyone|Network access: you reach it from anywhere|Shared resources: many customers use one pool|Fast growth: more or less within minutes|Measured use: you see and pay what you use
These five signs come from a well-known definition by NIST, the American standards institute. They help you to judge an offer. If you must send an email and wait two days for a server, you have hosting, not cloud.
“Shared” does not mean that others can see your data. Customers use the same buildings and often the same machines, but the provider keeps them strictly apart.
= table|Buying or renting?|Question;Own data centre;Cloud|When do you pay?;Before you start;As you use it|How long until a server runs?;Weeks;Minutes|Who repairs the hardware?;You;The provider|What if the project fails?;You still own the machines;You switch it off
Accountants have two terms for this. Capital expenditure, or CapEx, is money for things you buy and own, such as a server. Operational expenditure, or OpEx, is money for things you use, such as electricity. The cloud moves most IT cost from CapEx to OpEx.
Paying for what you use is called the consumption-based model. It is powerful, but it also means that a forgotten server costs money every hour.
= cards|Why prices can fall|Large scale: a provider buys and runs huge numbers of machines|Shared effort: one team protects the buildings of all customers|High use: idle power for you is useful power for others
A provider spreads its costs over a very large number of customers. This is called economies of scale. Your company could not buy electricity, disks or security experts at the same price.
Low prices are possible, but they are not automatic. A company that copies its oversized servers to the cloud and never switches them off can easily pay more than before. Module 11 is about this.
= ask|Which sentence describes the consumption-based model?|You pay for what you use, and stop paying when you delete it|You pay a fixed price for three years|You buy the server and rent the building|Pay-as-you-go is the basis. Longer commitments exist, but they are an option for a discount.
You can now explain the cloud in one sentence. Next, see what it gives to a business.
## Why organisations use it
= table|Five words that sound alike|Word;Meaning|Scalability;The system can be made larger or smaller|Elasticity;It does so automatically, as demand changes|High availability;It keeps working when a part fails|Fault tolerance;Users do not even notice the failure|Agility;People can try new ideas quickly
These words appear in every cloud exam and in many meetings. The first two are about size. The next two are about failure. The last one is about speed of work.
Green Basket needs elasticity before holidays. It needs high availability all year, because hungry customers do not wait.
= cards|Two ways to grow|Scale up (vertical): replace the server with a stronger one|Scale out (horizontal): add more servers next to it
Scaling up is simple, but there is a largest size, and changing it often means a restart. Scaling out has almost no limit, and it brings a second benefit. If one of five servers fails, four still work.
Scaling out only works if any server can handle any request. An application that keeps the shopping basket in the memory of one server will lose it when the customer reaches another one. Keep such data in a shared place, for example a database.
= flow|Elasticity on a busy day|08:00: 2 servers, few orders|17:00: 6 servers, people order dinner|23:00: 2 servers again|Bill: for the hours used
With its own hardware, the shop would need six servers all day. In the cloud, a rule adds servers when the load rises and removes them when it falls. This is called autoscaling. The slide shows the effect. Four extra servers run for a few hours, not for the whole year.
= cards|More benefits|Reach: serve customers near where they live|Predictable quality: test with the same setup again|Managed security tools: ready to switch on|Sustainability: shared machines are used better than idle ones
A small company can use the same worldwide network as a large one. It can also copy its whole system for one afternoon, test a change, and delete the copy.
The cloud gives you good tools for security and for protecting the climate. It does not use them for you. An open door stays open until you close it, and an idle server uses power until you stop it.
= ask|The shop adds servers automatically at dinner time and removes them at night. What is this called?|Elasticity|Fault tolerance|Capital expenditure|Elasticity is automatic growing and shrinking with demand.
Next, you will see that there is more than one kind of cloud.
## Public, private and hybrid
= cards|Where can a cloud run?|Public cloud: shared by many customers, open to anyone|Private cloud: used by one organisation only|Hybrid cloud: public and private, connected|Multicloud: more than one public provider
These are called deployment models or cloud models. Most of this course is about the public cloud, because that is where AWS and Azure belong. Even so, many large companies use a mixture for years.
= table|Compare the models|Model;Strong point;Weak point|Public;No hardware to buy, very fast to start;Less control over the machines|Private;Full control, can stay in one building;You pay for and run everything|Hybrid;Move step by step, keep special systems;More complex to connect and secure
A private cloud still offers self-service and fast growth, but inside one organisation. A room with old servers is not automatically a private cloud.
The hybrid model is common when a machine in a factory must stay close to the equipment, or when a contract says that certain data may not leave the building.
= steps|How Green Basket decides|Is there a law or contract about where the data must be?|Must a system stay close to a machine or a shop?|Does the demand change a lot?|Do we have people to run hardware?|Choose the simplest model that fits
The shop has changing demand, no hardware experts and no special equipment. The public cloud fits. A hospital with a large scanner that sends pictures all day might prefer a hybrid cloud, with some storage next to the scanner.
= cards|Tools that connect both worlds|VPN: an encrypted tunnel over the internet|Private line: AWS Direct Connect or Azure ExpressRoute|Provider hardware on your site: AWS Outposts or Azure Local|One control panel: Azure Arc, AWS Systems Manager
You do not need to know these products in detail now. Remember the purpose. A hybrid cloud needs a safe connection and one way to manage both sides.
= ask|A bank keeps one old system in its own building and connects it to new services on Azure. Which model is this?|Hybrid cloud|Private cloud|Multicloud|A connected mixture of own systems and public cloud is a hybrid cloud.
The next lesson is one of the most important in the whole course.
## IaaS, PaaS and SaaS
= table|Who manages which layer?|Layer;Own servers;IaaS;PaaS;SaaS|Data and access;You;You;You;You|Application;You;You;You;Provider|Runtime;You;You;Provider;Provider|Operating system;You;You;Provider;Provider|Hardware and building;You;Provider;Provider;Provider
Do you remember the layers from the first module? Cloud services differ in how many of them the provider manages. There are three main service types: infrastructure, platform and software as a service.
Look at the first row. Your data and the decision who may see it always stay with you, whatever you buy.
= cards|Think of a pizza|Own servers: make everything at home|IaaS: rent a kitchen, cook yourself|PaaS: bring the recipe, they cook|SaaS: sit down and eat
IaaS gives you virtual machines, networks and disks. Examples are Amazon EC2 and Azure Virtual Machines. You install and update the software.
PaaS gives you a place to run your code. Examples are Azure App Service and AWS Elastic Beanstalk. SaaS is a finished product that you use in the browser, such as Microsoft 365 or an online email service.
= table|When to choose what|You need;Good first choice|Full control of the operating system;IaaS|An old program that must move without changes;IaaS|Your own web application, without looking after servers;PaaS|Email, calendars or a customer list;SaaS
A useful rule is to start on the right side of the table and move left only when you have a reason. Every layer that you manage yourself needs updates, monitoring and somebody who answers the phone at night.
= flow|One step further: serverless|You write a small piece of code|An event starts it: a file arrives|The provider runs it|You pay for the time it ran
In a serverless service there are still servers, but you never see them. You do not choose their number, and you pay nothing for code that does not run. AWS Lambda and Azure Functions are well-known examples.
Green Basket could use this to make small versions of product photos. The code runs for a second whenever somebody uploads a photo.
= ask|You bring your own code, and the provider looks after the operating system. Which type is this?|PaaS|IaaS|SaaS|With PaaS you manage the application and the data. The provider manages the layers below.
Next, we look at the question that follows from this. Who is to blame when something goes wrong?
## Shared responsibility
= stack|The shared responsibility model|You: data, accounts, access and settings|It depends on the service: operating system, network rules, application|Provider: buildings, hardware and the base network
Security in the cloud is shared. AWS says it like this. The provider is responsible for security of the cloud. You are responsible for security in the cloud.
The middle part moves. With a virtual machine, you update the operating system. With a managed database, the provider does it. With SaaS, nearly everything below your data belongs to the provider.
= table|Who does it?|Task;Responsible|Guard the data centre;Provider, always|Replace a broken disk;Provider, always|Install security updates on a virtual machine;You|Decide who may read customer data;You, always|Remove the account of a person who leaves;You, always
Most well-known leaks of cloud data did not begin with a break-in at a data centre. They began with a setting: storage open to everyone, a password without a second factor, or an account nobody removed. All of these are on the customer side.
= flow|Same database, different work|On a virtual machine: you update system and database|Managed database: provider updates both|Both: you control users, rules and data
This is a good reason to use managed services. Green Basket has two technical people. If the provider updates the database, they have more time for the shop.
Managed does not mean “nothing to do”. You still choose who can connect, how long backups are kept, and whether the data is encrypted with your own key.
= ask|Your data is in a SaaS product, and a former employee can still sign in. Who must fix this?|You, the customer|The provider|Nobody, SaaS is always safe|Accounts and access belong to the customer in every service type.
You now know the ideas behind the cloud. The module check comes next. After it, we look at where the cloud really is.
* Which one is an operational expense?|A monthly bill for the servers you used|The purchase of ten servers|The construction of a server room|You pay as you use it, and you do not own the machines.
* What is the difference between scaling up and scaling out?|Up means a stronger server, out means more servers|Up means more servers, out means a stronger one|There is no difference|Scaling out also helps when one server fails.
* Which service type gives you a virtual machine that you update yourself?|IaaS|PaaS|SaaS|With infrastructure as a service, the operating system is your job.
* Which task is always yours, whatever service you use?|Control who can access your data|Replace broken disks|Protect the building|Data and access stay with the customer.
* A factory keeps control systems on site and uses public cloud for reports. What is this?|Hybrid cloud|Public cloud only|SaaS|The two sides work together, so it is a hybrid cloud.
# Where the cloud lives and how to use it|Azure • What are availability zones?|https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview
## Regions, zones and edge locations
= nest|Buildings inside zones inside regions|Region: a geographic area, such as Frankfurt or Ireland|Availability zone: separate power, cooling and network|Data centre: one or more buildings|Your server
The cloud has real addresses. A region is an area of the world where a provider runs data centres. You choose a region when you create most resources, and your data stays there unless you or a service feature you select copies it somewhere else.
Inside a region there are usually several availability zones. Each zone has its own power, cooling and network, so a fire or a power cut should affect only one of them.
= cards|What a zone protects you from|One server fails: use a second server|One building fails: use a second zone|One region fails: use a second region
Zones in one region are far enough apart to avoid the same accident, but near enough for very fast connections, usually within 100 kilometres. That is why most systems use two or three zones in one region. A second region costs more and is harder to run, so you add it only for a clear reason.
Not every Azure region has availability zones, so check before you choose.
= steps|How to choose a region|Law: must the data stay in a country?|Distance: where are most customers?|Services: is everything you need offered there?|Price: compare the regions that are left
Work through the questions in this order. A legal rule removes regions at once, so it comes first. Price comes last, because a cheap region is useless if your customers wait too long or a service is missing.
Green Basket sells in Germany, so Frankfurt is a natural first choice. Both AWS and Azure offer a region there.
= flow|Edge locations bring content closer|Customer in Madrid|Edge location: a copy of the photo nearby|Region: the original in Frankfurt
Providers also run many small sites called edge locations. They keep copies of popular files close to people. The first visitor waits for the original, and the next ones get the copy. A service that does this is called a content delivery network, or CDN. On AWS it is Amazon CloudFront. On Azure it is Azure Front Door.
= table|Special cases to know|Term;Meaning|Region pair (Azure);Two regions in the same geography, used by some services for copies|Sovereign cloud;Separate cloud for special rules, for example government|Local Zone (AWS);A small extension of a region near a large city
Do not assume that every region has a partner. Many newer Azure regions have none, and they rely on zones instead. When you plan for a disaster, look up your region in the documentation.
= ask|Green Basket wants to survive a power cut in one building without high extra cost. What is the best first step?|Use two or more zones in one region|Use a second region on another continent|Buy a larger server|Zones have separate power. They protect against a local failure at lower cost and effort than a second region.
You know where your servers will be. Next, you need an account to put them in.
## Accounts, subscriptions and groups
= table|How each provider organises things|Purpose;AWS;Azure|Whole company;Organization;Microsoft Entra tenant|Group of accounts;Organizational unit;Management group|Unit for billing and access;Account;Subscription|Folder for resources;Tags or resource groups;Resource group
A resource is anything you create, such as a server, a disk or a network. Both providers give you boxes to sort them. The names are different, but the purpose is the same. Boxes make it clear who pays, who has access and what belongs together.
= nest|The Azure hierarchy|Management group: rules for many subscriptions|Subscription: billing and limits|Resource group: things that live and die together|Resource: server, disk, database
In Azure, every resource belongs to exactly one resource group, and every resource group to one subscription. Settings flow down. If you give someone read access to a subscription, that person can read everything in it.
A resource group is also a handy tool for practice. Delete the group, and everything inside is deleted as well. This is useful at the end of a lab and dangerous in production.
= nest|The AWS hierarchy|Organization: one bill for all accounts|Organizational unit: for example “Production”|Account: a strong wall around resources|Resource: server, disk, database
On AWS, the account is the most important wall. People in one account cannot reach another account unless both sides allow it. That is why companies use several accounts, for example one for production and one for tests.
AWS Organizations joins the accounts. The company gets one bill, and central rules can limit what every account may do.
= cards|Why test and production must be apart|Mistakes: a wrong command hits only the test system|Access: more people may enter the test system|Cost: you see what each one costs
Imagine a new colleague who deletes a database to try something. In a separate test account this is a lesson. In production it is a disaster. Green Basket therefore creates two boxes on the first day, although it has only two technical people.
= ask|Which Azure box should you delete to remove a server together with its disk and network after a lab?|The resource group|The management group|The tenant|All parts of the lab are in one resource group, so one deletion removes them.
Next, you learn the different ways to give orders to the cloud.
## Console, command line and code
= table|Ways to control the cloud|Way;AWS;Azure;Good for|Web page;Management Console;Azure portal;Learning and looking|Commands;AWS CLI;Azure CLI, Azure PowerShell;Repeating small tasks|In the browser;AWS CloudShell;Azure Cloud Shell;Commands without installing|Program code;SDKs;SDKs;Your own applications
Whatever you use, the result is the same. Each click, command and program sends a request to the provider’s API. An API is a fixed list of requests that a service understands. The provider checks who you are and whether you are allowed to do it, and then acts.
= flow|Every action takes the same road|You click or type a command|API: receives the request|Check: who are you, may you do this?|Resource is created
On Azure, the central door is called Azure Resource Manager. Because everything goes through the API, everything can be controlled and written down in one place. You will use this fact in the security module.
= cards|Infrastructure as code (IaC)|Describe: write down the system you want|Create: a tool builds exactly that|Repeat: the test system equals production|Review: see each change before it happens
Clicking is fine for the first server. It is not fine for the twentieth, because nobody remembers every setting. With infrastructure as code, a text file describes the network, the servers and the rules. A tool reads the file and builds them.
AWS offers CloudFormation. Azure offers ARM templates and Bicep, a shorter language for the same purpose. Terraform is a popular tool that works with many providers.
= table|Click or code?|Situation;Better choice|First look at a new service;Web page|Three identical environments;Code|Urgent question: “is the server running?”;Web page or command|A network that must be rebuilt after a disaster;Code
A good rule: if you will do it more than twice, or if somebody else must understand it later, write it as code.
= ask|What is the main benefit of infrastructure as code?|You can build the same system again without mistakes|It makes servers run faster|It replaces the need for passwords|The file is a precise description, so each copy is the same and each change can be reviewed.
One question is still open. How do you start without a surprising bill?
## Start your own account safely
= table|Free offers for beginners|Provider;Offer for new customers|AWS;100 US dollars in credits, and up to 100 more for certain tasks. The free plan ends after 6 months or when the credits are used|Azure;200 US dollars in credits for 30 days, some services free for 12 months, others always free
Offers change, so read the current page before you sign up. Both providers usually ask for a payment card to check your identity. “Free” always has limits. A large server or a forgotten database can cost real money once the credits or limits are used up.
= steps|The first ten minutes in a new account|Turn on multi-factor sign-in for the main user|Create a separate user or role for daily work|Set a budget with an email alert|Choose one region and stay in it|Write down how to delete everything
The first user of an account can do everything, including closing it. On AWS it is the root user. On Azure, the person who signs up becomes a Global Administrator. Protect this user with a second factor and do not use it for daily work.
= say|A budget is a smoke alarm|It tells you that something is burning. It does not put out the fire.
A budget sends a message when your cost passes a limit. It does not stop your servers. The cost data also arrives late. On AWS the budget information is updated up to three times a day, so a message can come many hours after the money is spent.
The free plan on AWS and the spending limit of the Azure free account protect you better while you learn. Before you move to a paid plan, make sure that you know how to delete your resources.
= cards|Things that beginners forget|Disks: may stay after you delete the server|Public addresses: can cost money every hour|Backups: grow quietly|Other regions: resources you do not see on the page
When you finish a lab, open the cost page on the next day as well. If the cost still grows, something is still running. Check the regions too, because many AWS pages show only one region at a time.
= ask|Your budget alert arrives. What happened to your servers?|Nothing. They are still running|They were stopped|They were moved to a cheaper size|A budget informs you. You decide what to stop.
You are ready to use the cloud. In the next module, Green Basket starts its first server.
* What is an availability zone?|A separate location in a region with its own power, cooling and network|A group of users|A time window for updates|Separate infrastructure means that a local accident affects one zone only.
* Which question comes first when you choose a region?|Is there a legal rule about where the data must be?|Which region has the nicest name?|Which region is cheapest?|A legal rule can remove regions from the list, so you check it before price.
* Which Azure box holds resources that belong together and can be deleted as one?|Resource group|Tenant|Availability zone|Every Azure resource is in exactly one resource group.
* Which tool describes Azure resources as code?|Bicep|CloudFormation|Amazon CloudFront|Bicep and ARM templates are for Azure. CloudFormation is for AWS.
* What should you do with the AWS root user?|Protect it with MFA and use it only when nothing else works|Use it every day because it has all rights|Share it with the team|The root user can do everything, so daily work belongs to a user or role with fewer rights.
# Compute: running your programs|AWS • What is Amazon EC2?|https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html
## Virtual machines
= say|Your first server in the cloud|A virtual machine is a complete computer that you rent. You choose the size, the system and the place.
On AWS the service is called Amazon EC2, and one machine is an instance. On Azure it is called Azure Virtual Machines. In both cases you get a computer with its own operating system, and you may install what you like.
It is the most flexible kind of compute. It is also the one that gives you the most work, because the operating system is your job.
= cards|What you choose|Image: the operating system to start with|Size: processor and memory|Disk: how much storage, how fast|Network: which network and which rules|Key: how you will sign in
An image is a ready-made copy of a system disk, for example Ubuntu Linux or Windows Server. On AWS it is called an AMI. You can also make your own image, with your program already installed. New servers then start with everything in place.
On Azure, a virtual machine needs a few helpers that are created with it: a disk, a network interface and a place in a virtual network.
= table|Families of sizes|Family;Balance;Example of use|General purpose;Processor and memory in balance;Web server, small database|Compute optimised;More processor;Calculations, game servers|Memory optimised;More memory;Large databases, caches|Storage optimised;Very fast local disks;Search, big data|With GPU;Special processors;Machine learning, graphics
Each family has many sizes. If you do not know what you need, start with a small general purpose size. Measure for a week or two, then change. Choosing the size that fits the real load is called rightsizing, and it is one of the easiest ways to save money.
Some small sizes are burstable. They are cheap, run slowly most of the time and can work fast for short periods. They are good for tests and quiet websites.
= flow|The life of a virtual machine|Create|Running: you pay for compute|Stopped: compute cost ends|Deleted: gone
Stopping and deleting are different. A stopped machine keeps its disk, and you still pay for the disk. On Azure, look for the state “Stopped (deallocated)”. If you only shut down the system from inside, Azure keeps the hardware reserved and goes on charging.
Test servers are often needed only in working hours. Switching them off at night and at weekends can save more than half of their compute cost.
= ask|A test server on Azure is shut down from inside Windows, but the compute cost continues. Why?|The machine is stopped but not deallocated|Azure always charges for a whole month|The network rules are wrong|Stop the machine in the Azure portal or with the CLI so that the hardware is released.
One server is a start. The next lesson makes sure that the shop survives when it fails.
## More servers, one address
= flow|A load balancer shares the work|Customers|Load balancer: one address|Server 1: in zone A|Server 2: in zone B
With two servers, customers need one address for both. A load balancer has this address. It receives every request and passes it to one of the servers.
AWS calls its family Elastic Load Balancing. Azure has Azure Load Balancer and Application Gateway. You will learn the differences in the networking module.
= steps|What happens when a server fails|The load balancer asks each server “are you well?”|Server 1 does not answer|The load balancer stops sending customers to it|Server 2 takes all requests|A new server starts and joins
The question is called a health check. Usually the load balancer opens a small page every few seconds. If the page fails several times, the server is taken out.
Choose the page with care. A page that only says “hello” can work while the shop itself is broken. A better page also tests whether the application can do its job.
= cards|A group that repairs and grows itself|Minimum: never fewer than 2|Desired: what is needed now|Maximum: never more than 8|Rule: add one when CPU is above 60%
On AWS this is an Auto Scaling group. On Azure it is a Virtual Machine Scale Set. You describe one server as a template, and the service creates copies.
The minimum protects your service. The maximum protects your wallet. Without a maximum, an error or an attack could start hundreds of servers.
= table|How many servers are enough?|Situation;Zones;Servers;Left after a zone fails|All in one zone;1;4;0|Half in each;2;4;2|Spread more widely;3;6;4
Suppose Green Basket needs four servers at dinner time. In the first row, one accident stops everything. In the second row, half of the power is left, which is too little. In the third row, four servers remain, and the customers notice nothing.
Count the servers that remain after a failure, not the ones you start with.
= ask|You need 4 servers to handle the load. How many do you need in 2 zones, so that one zone may fail?|8|4|5|Each zone must be able to carry everything alone. That is 4 in each zone, so 8 together.
Next, we look at a lighter way to pack programs.
## Containers
= flow|“It works on my computer”|Program|Box: with everything it needs|Test server: opens the box|Production: opens the same box
A program needs the right version of its runtime and many small libraries. If one of them differs on the server, it can fail. A container packs the program together with everything it needs. The same box runs on a laptop, on a test server and in production.
The packed box is called an image. A running copy of it is called a container. Docker is the best-known tool for making images.
= table|Virtual machine or container?|Question;Virtual machine;Container|Contains its own full operating system?;Yes;No, it shares the core of the host|Start time;Often a minute or more;Often a few seconds|Size;Gigabytes;Often much smaller|How strongly separated?;Very strongly;Less strongly
A virtual machine is like a house. A container is like a flat in a building. Flats share walls and pipes, so there is room for many more of them. For customers who must not trust each other, a house is the safer choice.
= cards|Why you need an orchestrator|Start: place 40 containers on 5 servers|Heal: restart the ones that fail|Grow: add more when it gets busy|Update: replace old with new, step by step
A few containers can be managed by hand. For many containers you need a program that looks after them. It is called an orchestrator. Kubernetes is the most widely used one. It is powerful, but it takes time to learn, so a small team should not start with it only because it is famous.
= table|Container services|Purpose;AWS;Azure|Store images;Amazon ECR;Azure Container Registry|Run containers simply;Amazon ECS with Fargate;Azure Container Apps, Container Instances|Kubernetes, managed;Amazon EKS;Azure Kubernetes Service (AKS)
AWS Fargate is not a separate orchestrator. It is a way to run containers without looking after the servers below them. Azure Container Apps offers a similar comfort.
= ask|What is the main reason to put a program in a container?|It runs the same way in every place|It no longer needs any security updates|It never fails|The container brings its libraries along. You must still update the image when a security problem is found.
The next lesson goes one step further and hides the servers completely.
## Functions and managed platforms
= flow|A function waits for an event|Event: a photo is uploaded|Function starts|Makes a small copy|Function ends
A function is a small piece of code that runs when something happens. The event can be a web request, a new file, a message or a time of day. AWS Lambda and Azure Functions are the main services.
If a hundred photos arrive at once, the provider runs many copies next to each other. If no photo arrives, nothing runs.
= cards|Strengths and limits|No servers to update|Pay only while it runs|Time limit: 30 minutes at most on Lambda|Cold start: the first call can be slower
Functions are excellent for short jobs that happen now and then. They are a poor choice for work that runs for hours without a break. There a server or a container is often cheaper and simpler.
The limits of Azure Functions depend on the plan you choose, so look them up before you design a long job.
= cards|Platforms for web applications|Azure App Service: bring code, get a website|AWS Elastic Beanstalk: bring code, it creates the servers|You still do: code, settings, access and data
With a platform service you upload the code of your web application. The platform supplies the runtime, HTTPS and scaling. App Service also offers deployment slots. You start the new version next to the old one, test it, and then swap them.
= table|Which compute service fits?|Need;First choice|Old program that needs a special system setting;Virtual machine|Web application by a small team;Managed platform|Many small services by several teams;Containers|Short task after an event;Function|Desktop for remote staff;Azure Virtual Desktop, Amazon WorkSpaces
There is often more than one right answer. Ask three questions. How much control do we need? How long does the work run? Who will look after it? Choose the option with the least work that still does what you need.
= ask|Every night at 02:00, a report is made in 3 minutes. Which choice has the least work and cost?|A function with a timer|A virtual machine that is always on|A Kubernetes cluster|The work is short and rare. A function costs nothing in the other 23 hours and 57 minutes.
Green Basket now has a place to run its programs. The next two modules connect it to the world.
* Who installs system updates on a normal virtual machine?|The customer|The provider|Nobody, it happens by law|A virtual machine is IaaS, so the operating system is your job. Tools can help you with it.
* What does a health check decide?|Whether a server receives requests|How much a server costs|Who may sign in|A server that fails the check gets no more customers until it is well.
* Why set a maximum size for an autoscaling group?|To limit the cost if something goes wrong|To make servers start faster|Because zones have only eight servers|Without a limit, an error or attack could start a very large number of servers.
* What does a container share with other containers on the same host?|The core of the operating system|Its private files|Its password|That is why containers are small and start fast.
* A job runs for six hours every night. Which service is a poor fit?|AWS Lambda|A virtual machine|A container|A normal Lambda function can run for 30 minutes at most.
# Networking basics|Microsoft Learn • Fundamentals of computer networking|https://learn.microsoft.com/en-us/training/modules/network-fundamentals/
## IP addresses
= cards|An IPv4 address|203.0.113.25|Four numbers, each from 0 to 255|32 bits in total|Every device in a network needs its own
An IP address is the number that lets a packet find its goal. The older version, IPv4, has four numbers with dots between them. A computer sees each number as eight bits, which are eight switches that can be 0 or 1. That is why the highest number is 255.
There are about four billion IPv4 addresses, and they are not enough for all devices. IPv6 is the newer version with a practically endless supply. It looks like this: 2001:db8::25.
= table|Private and public addresses|Range;Kind|10.0.0.0 to 10.255.255.255;Private|172.16.0.0 to 172.31.255.255;Private|192.168.0.0 to 192.168.255.255;Private|Most other addresses;Public
Private addresses work only inside a network. Millions of homes use 192.168.1.1 at the same time, and nothing goes wrong, because these addresses never travel on the internet. A public address exists only once in the world.
A server in the cloud always has a private address. It gets a public one only if you ask for it or if the network is set up that way.
= flow|NAT: many devices, one public address|Laptop: 192.168.1.20|Router: swaps the address|Website: sees 203.0.113.25
How can your laptop reach a website if private addresses do not travel? Your router replaces the private address with its own public one and remembers who asked. When the answer comes back, it passes it to the right device. This is called network address translation, or NAT.
Note the side effect. A stranger on the internet cannot start a conversation with your laptop, because the router does not know whom it is for. You will use the same idea for cloud servers.
= ask|Which address is private?|10.4.7.19|8.8.8.8|203.0.113.25|All addresses that start with 10 are private.
Next, you learn how to write a whole group of addresses in one short form.
## Address ranges and the slash
= table|What the number after the slash means|Range;Fixed bits;Addresses|10.0.0.0/8;8;16,777,216|10.0.0.0/16;16;65,536|10.0.1.0/24;24;256|10.0.1.0/28;28;16
A range is written as an address, a slash and a number. This form is called CIDR. The number tells you how many bits, counted from the left, are fixed. The rest can change.
In 10.0.1.0/24, the first 24 bits are fixed. These are the first three numbers. Only the last one can change, from 0 to 255. That makes 256 addresses.
= say|One rule to remember|A larger number after the slash means a smaller network. Each step of one cuts the size in half.
So a /25 has 128 addresses, a /26 has 64 and a /27 has 32. In the other direction, a /23 has 512.
To calculate it yourself, subtract the number from 32. A /26 leaves 6 bits. Two to the power of six is 64.
= steps|Is 10.0.1.77 in the range 10.0.1.0/26?|A /26 has 64 addresses|The range goes from 10.0.1.0 to 10.0.1.63|77 is higher than 63|The answer is no. It is in the next range, 10.0.1.64/26
Practise this until it feels easy. You will need it when you write a security rule for “our office only”, or when a server cannot reach another one and you must know whether both are in the same range.
A single address is written with /32. The range 0.0.0.0/0 has no fixed bits at all, so it means every address.
= table|Plan before you build|Network;Range;Room for|Whole shop network;10.20.0.0/16;65,536 addresses|Web servers, zone A;10.20.1.0/24;256|Web servers, zone B;10.20.2.0/24;256|Database, zone A;10.20.11.0/24;256
Choose a large range for the whole network and cut it into smaller pieces. Leave gaps, because you will need more pieces later. Write the plan down where everyone can find it.
Never use the same range in two networks that you may want to connect one day. If both sides use 10.20.1.0/24, a packet cannot know where to go. This mistake is easy to avoid on day one and very expensive to repair.
= ask|How many addresses does a /27 have?|32|27|64|32 minus 27 leaves 5 bits. Two to the power of five is 32.
Now let us see how messages are carried between these addresses.
## Protocols, ports and conversations
= table|Two ways to send data|Question;TCP;UDP|Does it check that everything arrived?;Yes;No|Does it keep the order?;Yes;No|Typical use;Web pages, email, databases;Calls, games, DNS
A protocol is a set of rules for a conversation. TCP is careful. It sets up a connection, numbers the packets and sends missing ones again. UDP simply sends. If one piece of sound is lost in a phone call, it is better to go on than to wait.
= flow|TCP starts with a handshake|Client: “Can we talk?” (SYN)|Server: “Yes, can you hear me?” (SYN-ACK)|Client: “Yes” (ACK)|Data flows
Two typical errors tell you a lot. “Connection refused” means that a computer answered, but nothing is listening on that port. “Timeout” means that no answer came at all. Often a firewall silently drops the packets, or there is no way back.
= cards|A conversation has two directions|There: from 10.20.1.5 port 51422|To: 10.20.11.8 port 5432|Back: from 10.20.11.8 port 5432|To: 10.20.1.5 port 51422
The client chooses a random high port for itself, here 51422. The server uses its known port. For the answer, both sides change places. If the way back is blocked, the client sees a timeout, although the request arrived.
Some firewalls remember a conversation and let the answer through on their own. They are called stateful. Others look at each packet alone and need a rule for each direction. They are called stateless. You will meet both kinds in the next module.
= steps|Find a network problem in order|Name: does DNS give the right address?|Route: is there a way there and back?|Rules: does a firewall allow the port?|Service: is the program listening?|Application: what does the log say?
Work through the list from the top. Many people start by changing firewall rules, because it is easy. If the name points to the wrong server, no rule will help, and you have opened a door for nothing.
= ask|You see “connection refused”. What do you know?|A computer answered, but it does not accept the connection on that port|The name could not be found|The internet connection is down|Something sent an answer, so the way there and back works. Look at the program and the port next.
One subject is left before we build a network in the cloud.
## DNS and the web in more detail
= table|Common DNS records|Record;Points to;Example|A;An IPv4 address;shop → 203.0.113.25|AAAA;An IPv6 address;shop → 2001:db8::25|CNAME;Another name;www → shop.greenbasket.example|MX;The mail server;Mail for greenbasket.example|TXT;Free text;Proof that you own the name
DNS is a worldwide directory. The owner of a name creates records in it. Amazon Route 53 and Azure DNS are services that hold these records for you.
Each record has a time to live, or TTL. It says how long others may remember the answer. If you plan to move a website, lower the TTL one or two days before. Then the world learns the new address faster.
= flow|Four kinds of answers from a web server|200: here is the page|301 or 302: it has moved|403 or 404: not allowed, not found|500 or 503: the server has a problem
Each web answer begins with a number. Codes that start with 4 point to the request. The page does not exist, or you may not see it. Codes that start with 5 point to the server side. The first digit therefore tells you whom to ask.
= flow|How HTTPS begins|Browser: “Who are you?”|Server: shows its certificate|Browser: checks name, date and issuer|Both: agree on a secret key
If the certificate is out of date, browsers show a warning and most customers leave. AWS Certificate Manager and Azure services can renew certificates for you. Use this, because forgotten certificates cause many avoidable outages.
= ask|A web page answers with code 503. Where do you look first?|At the server and what is behind it|At the customer’s password|At the spelling of the page name|Codes from 500 to 599 mean a problem on the server side. For example, there may be no healthy server.
You have the tools of a network engineer. Now use them in the cloud.
* How many addresses are in 10.0.1.0/24?|256|24|1,024|Eight bits can change, and two to the power of eight is 256.
* Which network is larger?|A /16|A /24|They are equal|A smaller number after the slash leaves more bits free, so the network is larger.
* What does 0.0.0.0/0 mean?|Every address|No address|Your own computer|No bit is fixed, so every IPv4 address fits.
* What does a timeout often mean?|Packets are dropped or have no way back|The password is wrong|The page has moved|No answer arrived at all. Rules and routes are typical causes.
* Which DNS record gives the IPv4 address of a name?|A record|MX record|TXT record|An A record maps a name to an IPv4 address.
# Building a network in the cloud|AWS • What is Amazon VPC?|https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html
## Your private network
= say|A network of your own|A virtual network is a private area in the cloud. Nothing gets in or out unless you make a way for it.
On AWS it is called a virtual private cloud, or VPC. On Azure it is a virtual network, or VNet. It belongs to one region. You choose its address range, and only your resources are in it.
Green Basket takes 10.20.0.0/16, as we planned in the last module.
= nest|Region, network, subnet, server|Region: Frankfurt|Virtual network: 10.20.0.0/16|Subnet: 10.20.1.0/24|Server: 10.20.1.5
A subnet is a part of the network with its own piece of the address range. You use subnets to group things that need the same rules. Web servers go into one, databases into another.
= table|A difference that matters|Question;AWS;Azure|Where is a subnet?;In exactly one zone;Across all zones of the region|How do you use two zones?;Create a subnet in each zone;Choose the zone for each resource|Addresses kept by the provider;5 in each subnet;5 in each subnet
This surprises many people who move from one provider to the other. On AWS you need at least two web subnets for two zones. On Azure one subnet can hold servers from several zones.
A /24 has 256 addresses, and the provider keeps five, so 251 are left for you. Count this in when you plan small subnets.
= table|Subnets of Green Basket on AWS|Purpose;Zone A;Zone B;Reached from the internet?|Load balancer;10.20.1.0/24;10.20.2.0/24;Yes|Application;10.20.11.0/24;10.20.12.0/24;No|Database;10.20.21.0/24;10.20.22.0/24;No
Only the load balancer needs to talk to customers. The application and the database stay in private subnets. If somebody makes a mistake in one rule, there is still no direct way in from the internet.
= ask|Your AWS application should run in two zones. How many application subnets do you need at least?|2|1|It does not matter|On AWS a subnet lives in one zone, so you need one for each zone.
The network exists, but it has no doors yet. That comes next.
## Routes and gateways
= table|A route table is a list of signs|Goal;Way|10.20.0.0/16;Stay in this network|0.0.0.0/0;Internet gateway
When a packet leaves a server, the network looks at its goal and reads the route table. Each line says “for these addresses, go this way”. If two lines fit, the more exact one wins. That is the line with the larger number after the slash.
A packet for 10.20.21.8 fits both lines here. The first one is more exact, so it stays inside.
= flow|A public subnet on AWS|Server with a public address|Route: 0.0.0.0/0 to the internet gateway|Internet gateway: the door|Internet
An internet gateway connects a VPC with the internet. A subnet with a route to it is called a public subnet. A server in it can be reached from outside if it also has a public address and the security rules allow it. All three are needed.
Azure works a little differently. There is no internet gateway for you to create. You control access with public addresses, routes and security rules.
= flow|A way out, but no way in|Private server: needs an update|NAT gateway: uses its own public address|Internet: update server|Answer: comes back the same way
Private servers must often download updates. A NAT gateway makes this possible. The server can start a conversation with the internet, but nobody outside can start one with the server. It is the same idea as the router at your home.
On AWS a public NAT gateway sits in a public subnet. On Azure you attach a NAT gateway to the subnets that use it. New Azure subnets are private by default, so plan a way out from the start.
= table|Which way does it need?|Resource;Way in;Way out|Load balancer;Yes, from customers;Yes|Application server;Only from the load balancer;Through NAT|Database;Only from the application;Usually none
NAT gateways cost money for each hour and for the data they process. For large amounts of data to storage services there are cheaper private ways. You will see them in the last lesson of this module.
= ask|A server in a private subnet must download updates, but nobody should reach it from the internet. What do you add?|A NAT gateway and a route to it|A public address for the server|A second database|NAT lets the server start connections and keeps strangers out.
Doors are in place. Next come the guards.
## Security groups and network rules
= flow|A guard at each server|Request: port 443 from a customer|Security rule: is this allowed?|Yes: the server gets it|No: dropped without an answer
Both providers let you write rules that say which traffic is allowed. Each rule names a source, a protocol and a port. On AWS a security group is attached to a server or another resource. On Azure a network security group, or NSG, is attached to a subnet or to a network interface.
= table|AWS and Azure compared|Question;AWS security group;Azure NSG|Attached to;Resource;Subnet or network interface|Kinds of rules;Only “allow”;“Allow” and “deny”|Order;All rules count together;Lowest priority number first|Remembers conversations?;Yes;Yes
Both are stateful. If a request is allowed in, the answer may leave without its own rule.
AWS also has network ACLs. They work for a whole subnet, can deny traffic and do not remember conversations. Most beginners leave them open and use security groups.
= table|Rules for Green Basket|Goes to;Port;Allowed source|Load balancer;443;Everyone (0.0.0.0/0)|Application;8080;Load balancer only|Database;5432;Application only
Read the table from top to bottom. Each layer accepts traffic only from the layer in front of it. On AWS you can name another security group as the source. On Azure you can use application security groups. The rule then still fits when servers come and go and their addresses change.
= cards|Mistakes that cause real trouble|Port 22 or 3389 open to everyone|Database port open to everyone|A “temporary” rule that nobody removes|Opening all ports to find an error
Programs search the whole internet for open doors, all day long. A new server with an open remote control port is often found within minutes or hours.
You do not need an open port to control a server. AWS Systems Manager Session Manager and Azure Bastion let you connect in a safer way.
= ask|Which source should the database rule allow?|Only the application servers|Every address, because the password protects it|The whole internet, but only at night|Allow the smallest group that needs access. A password is a second layer, not a reason to open the door.
The network is safe. The next lesson brings customers in quickly.
## Load balancers, CDN and DNS
= table|Two kinds of load balancers|Question;Works with connections;Works with web requests|What does it see?;Address and port;Name, path and more|AWS;Network Load Balancer;Application Load Balancer|Azure;Azure Load Balancer;Application Gateway|Good for;Very high speed, any TCP or UDP;Websites and APIs
Experts say layer 4 for the first kind and layer 7 for the second. The numbers come from the OSI model, a list of seven network layers. A layer 7 load balancer can read a web request. It can send /photos to one group of servers and /orders to another.
Green Basket has a website, so it chooses the second kind.
= flow|A CDN keeps copies nearby|Customer|Edge location: has a copy? Send it|If not: ask the origin|Origin: load balancer or storage
A content delivery network answers many requests before they reach your servers. Pages become faster, and your servers have less work. Amazon CloudFront and Azure Front Door are the main services.
Be careful with personal pages. A shopping basket must never be kept as a shared copy, or another customer might see it. Copy photos and styles, not private data.
= table|DNS can direct customers|Method;What it does|Simple;Always gives the same address|Weighted;Sends 10% to a new version|Latency;Chooses the region that answers fastest|Failover;Uses a second site if the first one fails
Amazon Route 53 and Azure Traffic Manager can do this. They only answer the question “which address?”. The traffic itself does not pass through them. Because others remember DNS answers for a while, a change does not reach everybody at once.
= flow|The complete way of a request|DNS: finds the address|CDN: sends copies or passes on|Load balancer: picks a healthy server|Application: does the work|Database: keeps the order
You can now explain each step of this picture. If a customer reports a problem, walk along this line and ask at each station whether the request arrived there.
= ask|You want to send /photos and /orders to different servers. Which load balancer do you need?|One that understands web requests (layer 7)|One that sees only addresses and ports (layer 4)|A NAT gateway|The path is part of the web request, so the load balancer must be able to read it.
One question remains. How do you connect networks with each other?
## Connecting networks privately
= table|Connect to your office|Way;Over the internet?;Remark|Site-to-site VPN;Yes, encrypted;Ready quickly, speed can vary|AWS Direct Connect;No, private line;Steady speed, takes longer to order|Azure ExpressRoute;No, private line;Steady speed, takes longer to order
A VPN builds an encrypted tunnel between two networks. A private line does not use the public internet. It is not automatically encrypted, so add encryption if your rules demand it. Many companies use a private line for normal work and a VPN as a spare.
= flow|Peering joins two networks|Network A: 10.20.0.0/16|Peering|Network B: 10.30.0.0/16
Peering lets two virtual networks talk to each other with private addresses. It works between two networks only and is not passed on. If A is joined to B, and B to C, then A still cannot reach C.
With many networks, use a central hub instead. AWS offers Transit Gateway. Azure offers Virtual WAN, or a hub network that you build yourself. Remember that the address ranges must not overlap.
= flow|A private way to a cloud service|Application server: private|Private endpoint: an address in your network|Storage or database service
Many cloud services, such as storage, have a public endpoint. That is an address on the internet, protected by sign-in. A private endpoint gives the service an address inside your own network, so the traffic does not need a public way.
On AWS look for VPC endpoints and AWS PrivateLink. On Azure look for Private Endpoint and Private Link. After you create one, decide whether the public way should be closed as well.
= ask|Network A is peered with B, and B with C. Can A reach C through B?|No, peering is not passed on|Yes, always|Only at night|Each pair needs its own peering, or you use a central hub.
You have built a complete network on paper. Take the module check, and later try the network simulator.
* What makes a subnet public on AWS?|A route to an internet gateway|A name that starts with “public”|A size of /24|The route decides. A server in it still needs a public address and an open rule to be reached.
* What does a NAT gateway do?|It lets private servers start connections to the internet|It lets customers reach private servers|It stores copies of web pages|Traffic can start from the inside only.
* Two routes fit a packet. Which one is used?|The more exact one, with the larger number after the slash|The one that was created first|Both at the same time|This is called longest prefix match.
* Which guard remembers a conversation and lets the answer out?|A stateful one, such as an AWS security group or Azure NSG|A stateless one, such as an AWS network ACL|None of them|Stateful means that it knows which answer belongs to which request.
* Why must two networks you want to connect have different ranges?|Otherwise a packet cannot know which side is meant|Otherwise the connection is slower|Because the provider charges more|The same address would exist on both sides.
# Storage: keeping files safe|Azure • Introduction to Azure Storage|https://learn.microsoft.com/en-us/azure/storage/common/storage-introduction
## Block, file and object storage
= cards|Three ways to store data|Block: a disk for one server|File: a shared folder for many servers|Object: a huge store reached over the web
Green Basket has three needs. A server needs a disk for its operating system. The office team needs a shared folder. The website needs a place for thousands of product photos. Each need fits a different kind of storage.
= table|Compare the three|Kind;Think of;AWS;Azure|Block;A hard disk in a computer;Amazon EBS;Azure managed disks|File;A shared drive in the office;Amazon EFS, Amazon FSx;Azure Files|Object;A cloakroom with numbered tickets;Amazon S3;Azure Blob Storage
Block storage is fast and is normally connected to one server. File storage has folders and can be opened by many computers at once. Object storage keeps each file as one piece, together with a name and some facts about it. You hand in a file, get a “ticket”, and use the ticket to get the file back.
= flow|How object storage is organised|Account: AWS account or Azure storage account|Bucket (S3) or container (Blob)|Object: photos/apple.jpg
An object has a key, which is its full name. The key photos/apple.jpg looks like a folder and a file, but in basic object storage there are no real folders. The slash is only part of the name.
You do not change a small part of an object. You upload a new version of the whole file. That is why object storage is excellent for photos, videos, backups and logs, but not for the disk of a database.
= table|Which one fits?|Need;Choice|Disk for a database on a virtual machine;Block|Folder shared by several Linux servers;File|Millions of photos for a website;Object|Backups for seven years;Object, in an archive class
Some servers also have a temporary local disk. It is very fast, but its content can be lost when the machine stops. Use it only for data that you can create again.
= ask|A website must show two million product photos to customers worldwide. Which storage fits best?|Object storage|Block storage|A temporary disk|Object storage grows without planning, is reached over the web, and works well with a CDN.
Next, you learn how to pay less for data that nobody opens.
## Storage classes and lifecycle
= say|Hot or cold?|Data that you open often should be cheap to read. Data that you hardly ever open should be cheap to keep.
You cannot have both at the same time. Storage classes, called access tiers on Azure, let you choose. In cold classes the price for keeping data falls, but reading it costs more. In archive classes you may also wait for hours.
= table|Classes on both platforms|Use;Amazon S3;Azure Blob|Often;Standard;Hot|About once a month;Standard-IA;Cool|A few times a year;Glacier Instant Retrieval;Cold|Almost never, waiting is fine;Glacier Flexible Retrieval, Deep Archive;Archive|Not known;Intelligent-Tiering;Smart tier
The names on each line are similar, but not equal. Always compare price, waiting time and minimum storage time in the documentation of your provider.
= table|Minimum storage time|Class;Days you pay for at least|S3 Standard-IA;30|S3 Glacier Flexible Retrieval;90|S3 Glacier Deep Archive;180|Azure cool;30|Azure cold;90|Azure archive;180
If you delete an object earlier, you still pay for the whole minimum time. Cold storage is therefore wrong for files that live for a few days only. This detail explains many surprising bills.
= flow|A lifecycle rule moves data for you|Day 0: order receipt, hot|Day 30: move to cool|Day 180: move to archive|After 10 years: delete
You write the rule once, and the storage service follows it every day. Without a rule, old files remain in the most expensive class for ever, because nobody has time to sort them.
Ask your legal or finance team how long records must be kept. Deleting too early can be a bigger problem than paying for storage.
= ask|A temporary report is deleted after 5 days. Which class is a bad idea?|An archive class|The standard or hot class|Both are the same|You would pay for 90 or 180 days, although the file lived for only 5.
Now you know how to store data cheaply. The next lesson is about not losing it.
## Copies, backups and durability
= cards|Two words that are often mixed up|Durability: will my data still exist?|Availability: can I reach it right now?
Amazon S3 is designed for a durability of 99.999999999%, which people call eleven nines. This means that losing an object because of broken hardware is extremely unlikely. Availability is lower. There may be minutes in a year when you cannot reach your data, although it is safe.
= table|Azure redundancy options|Name;Copies;Protects from|LRS, local;3 in one data centre;Broken disk or server|ZRS, zone;3 zones in one region;Loss of a zone|GRS, geo;Region plus a second region;Loss of a region|GZRS, both;3 zones plus a second region;Loss of a zone or a region
You choose the option when you create a storage account. More copies cost more. Copies to a second region arrive with a delay, so the newest changes can be missing after a disaster.
On AWS, the S3 Standard class keeps data in at least three zones. A copy in another region needs replication, which you switch on yourself. An EBS disk lives in one zone only.
= say|A copy is not a backup|If you delete a file by mistake, the mistake is copied too, and at once.
Redundancy protects you from broken machines. It does not protect you from people, faulty programs or attackers. For that you need older versions of the data, stored in a way that the same mistake cannot reach.
= cards|Protection from mistakes|Versioning: keep old versions of each file|Soft delete: a bin that keeps things for some days|Snapshot: a picture of a disk at one moment|Backup service: AWS Backup, Azure Backup
Use at least two of them for important data. Keep one backup in another account or subscription, so an attacker who controls the first account cannot delete everything.
And test it. A backup that nobody has ever restored is only a hope. Restore one file every month and write down how long it took.
= ask|A colleague deletes the photo folder by mistake. The storage has copies in three zones. Are the photos safe?|Not because of the copies. You need versions, soft delete or a backup|Yes, two other zones still have them|Yes, eleven nines protect from everything|The deletion is carried out in all copies. Only an older version helps.
The last lesson in this module is about moving data and keeping it private.
## Moving data and keeping it private
= table|Tools to move data|Need;AWS;Azure|A few files by hand;Console, AWS CLI;Portal, Storage Explorer, AzCopy|Regular copies from the office;AWS DataSync;Azure File Sync, AzCopy|Move servers;AWS Application Migration Service;Azure Migrate|Very large amounts, slow line;Ask for current offline options;Azure Data Box
Before you choose a tool, calculate the time. 10 terabytes over a line with 100 megabits per second need more than nine days, even if the line does nothing else. For such cases a provider can send you a device. You fill it and send it back.
= steps|How long does an upload take?|10 terabytes are 80,000,000 megabits|Divide by 100 megabits per second|That is 800,000 seconds|Divide by 86,400 seconds per day: about 9.3 days
The trap is the difference between bytes and bits. Files are measured in bytes, lines in bits, and one byte has eight bits. Multiply by eight first. Real transfers are slower than the calculation, so add some time.
= cards|Keep storage private|Block public access for the whole account|Give access to roles, not to everyone|Share with links that end after some minutes|Encrypt: both providers do it by default
New S3 buckets are private, and public access is blocked by default. Leave it like that. If the public must see photos, put a CDN in front and allow only the CDN to read the bucket.
A link with an end time is a presigned URL on AWS and a shared access signature, or SAS, on Azure. Anyone who has the link can use it until it ends, so keep the time short.
= table|Who should see it?|Data;Access|Product photos;Everyone, through the CDN|Invoices;One customer, with a short-lived link after sign-in|Backups;The backup role only|Logs;The security team, read only
Sort your data into groups before you create storage. Use separate buckets or containers for public and private data. Then a mistake with a photo rule can never open the invoices.
= ask|How should a customer download an invoice?|With a link that ends after a few minutes, given after sign-in|From a public bucket with a secret file name|By email to everyone|Secret names are not protection, because names can be guessed, shared or found in logs.
Files are safe. The next module is about data that changes every second.
* Which storage works like a disk in one server?|Block storage|Object storage|Archive storage|Amazon EBS and Azure managed disks are block storage.
* What does a lifecycle rule do?|It moves or deletes objects automatically when they reach a certain age|It repairs broken disks|It encrypts network traffic|The rule saves money without manual work.
* Which Azure option keeps three copies in one data centre only?|LRS|ZRS|GZRS|Locally redundant storage does not survive the loss of the building.
* Why is redundancy not a backup?|Mistakes and deletions are copied as well|Copies are always out of date|Copies cannot be read|You need an older state of the data to undo a mistake.
* What is a presigned URL or SAS?|A link that gives limited access for a limited time|A public folder|A type of disk|Whoever has the link can use it, so keep the time short.
# Databases, messages and data services|AWS • Choosing an AWS database service|https://docs.aws.amazon.com/databases-on-aws-how-to-choose/latest/databases-on-aws-how-to-choose/databases-on-aws-how-to-choose.html
## Relational databases
= table|Tables that belong together|Order;Customer number;Total|1001;17;24.50|1002;17;8.90|1003;23;41.00
A relational database stores facts in tables and connects them. Customer 17 has two orders. The name and address of customer 17 are kept once, in the customers table. If the customer moves, you change one row.
You ask questions in a language called SQL. “Show all orders of customer 17” is one short sentence in SQL.
= flow|All or nothing: a transaction|Take 1 apple box from stock|Save the order|Record the payment|Confirm all, or undo all
Imagine that the system fails after the second step. The stock is lower and the order exists, but there is no payment. A transaction prevents this. The database confirms all steps together, or it undoes everything.
Relational databases are very good at this. That is why banks and shops use them for money and stock.
= table|Managed relational databases|AWS;Azure;Remark|Amazon RDS;Azure Database for PostgreSQL or MySQL;Well-known open databases|Amazon RDS for SQL Server;Azure SQL Database, SQL Managed Instance;For Microsoft SQL|Amazon Aurora;Azure Database services with extra capacity;Built for the cloud
You could install a database on a virtual machine. Then backups, updates and repairs are your job. A managed service does these for you. You create the tables, control the access and choose the size.
Choose your own installation only if you need something that the managed service does not allow.
= flow|Two kinds of extra copies|Main database: takes all writes|Standby in another zone: takes over if the main one fails|Read copy: answers questions, reduces load
These two are often mixed up. A standby is for safety. In the classic RDS Multi-AZ setup with one standby, you cannot read from it. A read copy, or read replica, is for speed. It can be a little behind, so a new order may appear there a moment later.
= ask|Reports slow down the shop. Which copy helps?|A read replica for the reports|A standby in another zone|A larger backup|The reports read from the replica, and the main database has more time for orders.
Not all data fits into tables. That is the next lesson.
## NoSQL and caches
= cards|Four kinds of NoSQL databases|Key-value: ask with a key, get a value|Document: each entry has its own form|Graph: people and how they are connected|Wide column: huge tables, spread over many servers
NoSQL means “not only SQL”. These databases give up some abilities of relational ones, such as free questions over many tables. In return they can grow very large and stay fast.
= table|Relational or NoSQL?|Situation;Better choice|Orders, stock and payments;Relational|Shopping baskets of a million visitors;Key-value|Products with very different details;Document|New questions every day;Relational
Amazon DynamoDB is a key-value and document database. Azure Cosmos DB supports several kinds. Both can spread data over regions.
The most important decision is the key. In DynamoDB it is the partition key. If all requests ask for the same key, one part of the database is overloaded while the rest is idle.
= flow|A cache remembers answers|Application: asks for the price list|Cache: has it? Answer in a moment|If not: ask the database, then keep a copy
A cache holds common answers in memory. It is much faster than a database and takes load away from it. Amazon ElastiCache and Azure Managed Redis are such services.
The hard question is how long an answer stays correct. A price list may be five minutes old. The number of items in stock may not.
= cards|Ask before you choose|What does the data look like?|Which questions will you ask?|How many requests per second?|Must every reader see the newest value?
Many projects choose a database because it is modern. It is better to write down the five most common questions first. If you cannot foresee them, start with a relational database, because it can answer almost anything.
= ask|You store baskets and always look them up by customer number. There are millions of them. What fits well?|A key-value database|A graph database|An archive|One key gives one basket. That is exactly what key-value databases are built for.
Next, you learn how parts of a system can talk without waiting for each other.
## Messages and events
= flow|Without a queue|Shop: “Send the email!”|Email service: is down|Shop: waits, then fails|Customer: cannot order
Here a small problem stops something important. The email is nice to have, but the order is the business. The two parts are tightly coupled, which means that one cannot work without the other.
= flow|With a queue|Shop: puts a note in the queue|Customer: sees “Thank you”|Queue: keeps the note|Email service: works when it is ready
A queue is a waiting line for messages. The shop leaves a note and goes on. The email service takes the notes one by one. If it is down for an hour, the notes wait. This is called loose coupling, and it is one of the main ideas of cloud design.
Amazon SQS and Azure Service Bus are queue services. Azure also has simple Storage queues.
= table|Queue, topic or event?|Kind;Who gets the message?;AWS;Azure|Queue;One worker;Amazon SQS;Service Bus queue|Topic;Every subscriber;Amazon SNS;Service Bus topic|Event router;Whoever has a rule for it;Amazon EventBridge;Azure Event Grid|Stream;Many readers, in order, can read again;Amazon Kinesis;Azure Event Hubs
Use a queue for work that must be done once. Use a topic when several systems want to know the same thing. For example, a new order interests the warehouse, the email service and the accounting system.
= cards|Two rules for messages|A message can arrive twice: make sure that doing it twice is harmless|A message can be broken: move it aside after a few tries
Most queues promise “at least once”. If a worker fails just before it reports success, the message comes again. Check the order number first, so a customer is not charged twice.
Messages that fail again and again go to a dead-letter queue. Put an alarm on it, because every message there is a problem that somebody must look at.
= ask|The warehouse and the accounting system both need to know about each new order. What do you use?|A topic|One simple queue|A cache|With one queue, only one of them would get each message. A topic sends a copy to each subscriber.
The last lesson gives you an overview of analytics and artificial intelligence.
## Analytics and AI services
= table|Two different jobs|Question;Shop database;Data warehouse|Typical task;Save one order;Compare sales of three years|How much data at once;A few rows;Millions of rows|Who uses it?;Customers and staff;Analysts and managers
A shop database answers many small questions very quickly. A data warehouse answers a few very large ones. If you run large reports on the shop database, customers will feel it. So companies copy the data into a separate system.
= flow|The road of data|Collect: orders, clicks, sensors|Store: a data lake with raw files|Prepare: clean and combine|Analyse: ask questions|Show: charts for people
A data lake is a large object store for raw data of all kinds. A warehouse holds cleaned data in tables. Many companies use both.
On AWS you will meet Amazon S3, AWS Glue, Amazon Athena and Amazon Redshift. On Azure you will meet Data Lake Storage, Data Factory, Microsoft Fabric and Power BI.
= cards|Three levels of AI services|Ready-made: send a photo, get a description|Models by request: use a large language model|Build your own: train with your data
Ready-made services recognise text, speech and pictures. Amazon Rekognition and Azure’s Vision service are examples. Amazon Bedrock and Microsoft Foundry give access to large language models. Amazon SageMaker AI and Azure Machine Learning are for teams that train their own models.
Start at the first level. Most companies never need to train a model.
= cards|Before you use AI with customer data|Purpose: which decision does it support?|Privacy: which data leaves your system?|Check: who looks at wrong answers?|Cost: how much for each request?
A model can be wrong and still sound sure. Never let it decide alone about money, health or jobs. Tell people when they are talking to a machine. Read how the provider uses the data that you send.
= ask|Management wants to compare the sales of five years every Monday. Where should this run?|In a data warehouse with copied data|On the shop database during business hours|In a message queue|Large questions belong in a system built for them, away from the customers.
You know where data lives. The next module decides who may touch it.
* What does a transaction guarantee?|All steps are done, or none|Each query is fast|Data is copied to another region|A half-finished order can never remain in the database.
* What is the purpose of a standby database in another zone?|To take over if the main one fails|To answer reports|To lower the price|A standby is for availability. A read replica is for load.
* What does a cache reduce?|The number of requests to the database|The number of customers|The size of the backup|Frequent answers come from memory.
* What is the benefit of a queue between two services?|One can keep working while the other is down|Messages are never repeated|No monitoring is needed|The queue keeps the messages until the receiver is ready.
* Which service gives access to large language models on AWS?|Amazon Bedrock|Amazon Redshift|AWS Glue|Redshift is a data warehouse, and Glue prepares data.
# Identity: who may do what|AWS • Security best practices in IAM|https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html
## Two questions at every door
= flow|Who are you, and what may you do?|Authentication: prove who you are|Authorisation: check what you may do|Action: allowed or denied
Think of a hotel. At the desk you show your passport. That is authentication. You receive a card that opens your room but not the others. That is authorisation. The two words look alike, but they are separate steps, and either one can fail.
If you see “sign-in failed”, look at the first step. If you are signed in and see “access denied”, look at the second.
= table|Ways to prove who you are|Kind;Example;Weak point|Something you know;Password;Can be guessed, stolen or shared|Something you have;Phone app, security key;Can be lost|Something you are;Fingerprint, face;Cannot be changed
Multi-factor authentication, or MFA, asks for two different kinds. A thief with your password still cannot sign in without your phone or key. Turn it on for every person, and first of all for administrators.
Two passwords are not two factors, because both are something you know.
= cards|Better than passwords|Single sign-on (SSO): one sign-in for many systems|Passkey or security key: nothing to type, hard to steal|Conditional Access: more checks when something looks unusual
With single sign-on, people have one account. When someone leaves the company, you close one account, not fifteen. AWS offers IAM Identity Center for this. Azure uses Microsoft Entra ID.
Conditional Access is a feature of Microsoft Entra ID. It can say: “From the office, sign in as usual. From an unknown country, ask for a second factor or say no.”
= table|Names you should know|Purpose;AWS;Azure|People of the company;IAM Identity Center;Microsoft Entra ID|Permissions in the cloud;AWS IAM;Azure RBAC|Customers of your app;Amazon Cognito;Microsoft Entra External ID|Classic Windows domain, managed;AWS Managed Microsoft AD;Microsoft Entra Domain Services
Microsoft Entra ID was called Azure Active Directory until 2023, and you will still find the old name in many texts.
= ask|You are signed in, but you cannot delete a server. Which step said no?|Authorisation|Authentication|DNS|The system knows who you are. You do not have the permission.
Next, you see how permissions are written down.
## Users, roles and policies
= table|The AWS words|Word;Meaning|User;One person or program with lasting sign-in data|Group;Several users with the same permissions|Role;A set of permissions that can be used for a limited time|Policy;The text that says what is allowed
A user is like an employee with a badge. A role is like a jacket marked “Fire safety”. Whoever is allowed to wear it has certain powers while wearing it, and gives it back afterwards.
AWS recommends temporary access through roles, both for people and for programs.
= flow|Read an AWS policy as a sentence|Effect: allow|Action: read objects|Resource: the photo bucket|Condition: only with encryption
A policy is a small text in JSON format. Do not be afraid of the brackets. It always answers the same questions. Allow or deny? What action? On which resource? Under which condition?
Two rules decide the result. Without an “allow”, the answer is no. If there is a “deny” that fits, the answer is no, whatever else is allowed.
= flow|Azure RBAC is also one sentence|Who: a person, group or program|Role: for example Reader|Scope: for example one resource group
RBAC means role-based access control. You make an assignment from three parts: who, which role, and where. Three basic roles are Reader, Contributor and Owner. A Contributor can create and change things, but cannot give access to others.
Rights flow down. Someone who is Reader on a subscription can read every resource group in it. Choose the smallest scope that is enough.
= say|Least privilege|Give each person and each program only the permissions that they need, and only for as long as they need them.
This is the most important rule in this module. It is not about trust. A stolen account can do only what its owner may do. The less that is, the smaller the damage.
Start with few permissions. Add one when someone really needs it. The other way round never works, because nobody complains about having too many rights.
= ask|A new colleague should look at costs and servers, but change nothing. Which Azure role fits?|Reader|Contributor|Owner|Reader can see resources. Contributor and Owner can change them.
People are only half of the story. Programs need access too.
## Access for programs
= say|Never write a password into a program|Code is copied, shared and stored for years. A secret in it is no longer a secret.
A program on a server wants to read photos from storage. The simple idea is to create a key and write it into the code. Later the code is uploaded to a public website by mistake. Automatic programs search for such keys all the time and use them within minutes.
= flow|The better way|Server: has an identity from the platform|Asks for a temporary pass|Uses it to read photos|The pass expires, a new one follows
On AWS you attach an IAM role to the server or function. On Azure you turn on a managed identity. The program never sees a lasting password. There is nothing to steal from the code and nothing to change by hand every few months.
= table|Where secrets go if you really need them|Need;AWS;Azure|Password for an outside service;AWS Secrets Manager;Azure Key Vault|Encryption keys;AWS KMS;Azure Key Vault|Normal settings, not secret;Parameter Store;App Configuration
Sometimes a password cannot be avoided, for example for an old partner system. Then keep it in a service made for secrets. Access to it is controlled and recorded, and you can change it in one place.
= steps|A key was published by mistake. What now?|Make the key invalid at once|Check the records: was it used?|Remove anything a stranger created|Replace the key with a role|Write down how it happened
Do not start by deleting the file from the website. Others may already have a copy. The first step is always to make the key useless.
= ask|A function on AWS must read one bucket. What do you give it?|A role that may read this bucket|An access key in the code|The root user|The role gives temporary access with exactly the right permission.
The last lesson shows how to keep access tidy over the years.
## Keeping access under control
= flow|People change|Joins: gets rights for the job|Moves: gets new rights, old ones must go|Leaves: all access ends the same day
Most companies are good at the first step and bad at the second. After ten years and four jobs, a person can open everything. Give rights to groups that match a job, not to single persons. When someone changes jobs, you change the group.
= cards|Regular checks|Who has administrator rights?|Which accounts were not used for 90 days?|Which keys are older than planned?|Which guests still have access?
Put these four questions in the calendar, for example every three months. Both providers have reports that show the last use of an account or permission. If a right has not been used for months, remove it and see whether anyone notices.
= cards|Extra care for powerful roles|Few people: two or three, not twenty|Only when needed: rights for one hour|Emergency account: tested, locked away, watched
Microsoft Entra Privileged Identity Management can give an administrator role for a short time after a request. On AWS, short sessions with roles have a similar effect.
Keep an emergency way in case the normal sign-in system fails. Send an alert whenever it is used.
= flow|Zero Trust in three sentences|Verify clearly: check every request|Least privilege: only what is needed|Assume breach: plan as if someone is already inside
In the past, everyone inside the office network was trusted. Today people work from home, and attackers get in through one careless click. Zero Trust means that the place alone proves nothing. Every request is checked, wherever it comes from.
= ask|A person moves from the warehouse to the accounting team. What is often forgotten?|To remove the old permissions|To create a second password|To buy a new server|New rights are requested at once, because work stops without them. Nobody asks for old rights to be removed.
You can now control who comes in. The next module protects everything else.
* Which one is authentication?|You prove who you are with a passkey|You are allowed to read a file|A server gets an address|What you may do afterwards is authorisation.
* In AWS, one policy allows an action and another one denies it. What is the result?|Denied|Allowed|It depends on which is newer|An explicit deny always wins.
* Which three parts make an Azure role assignment?|Who, role and scope|Name, price and region|Port, protocol and source|Someone gets a role at a certain place.
* How should a program on Azure get access to storage?|With a managed identity|With a password in the code|With the account of a developer|The platform handles the sign-in, and no secret is stored in the program.
* What does least privilege mean?|Only the permissions that are needed|No permissions for new staff|The same rights for everyone|It limits the damage if an account is misused.
# Security and governance|Microsoft Learn • Azure identity, access and security|https://learn.microsoft.com/en-us/training/modules/describe-azure-identity-access-security/
## Defence in depth
= nest|Layers of protection|Buildings and people|Identity and access|Network|Servers and applications: updated and tested|Data: encrypted, with backups
A castle has a ditch, a wall, a gate and a locked treasure room. If one layer fails, the next one still holds. This idea is called defence in depth.
In the cloud, the provider protects the buildings. All other layers need your decisions.
= table|One attack, several chances to stop it|Step of the attacker;Layer that can stop it|Steals a password;Second factor|Signs in from an unusual place;Conditional checks|Tries to open the database;Network rule, least privilege|Copies the data;Alert on unusual activity|Deletes everything;Backup in another account
No single tool is perfect. Ask about each layer: “If this fails, what happens next?” If the answer is “then everything is open”, you have found your next task.
= cards|Three goals of security|Confidentiality: only the right people can read it|Integrity: nobody changes it unnoticed|Availability: it is there when you need it
These three are often called the CIA triad. Every security measure serves at least one of them. Encryption helps the first, checksums and version history help the second, and extra servers and backups help the third.
The goals can compete. Data that is locked away perfectly is of no use to the shop.
= table|Protection for websites|Threat;AWS;Azure|Flood of traffic (DDoS);AWS Shield;Azure DDoS Protection|Harmful web requests;AWS WAF;Azure Web Application Firewall|All traffic of a network;AWS Network Firewall;Azure Firewall
In a DDoS attack, thousands of computers send traffic until your service is overloaded. A web application firewall, or WAF, reads web requests and blocks typical attacks, for example database commands hidden in a search field.
A security group cannot do this. It sees the port, not the content.
= ask|An attacker hides a database command in the search field of the shop. Which tool looks at this content?|A web application firewall|A security group|A NAT gateway|The request uses the normal port 443, so rules for ports let it pass.
The next lesson makes data unreadable for strangers.
## Encryption and keys
= flow|What encryption does|Text: “Invoice 1001”|Key: a long secret number|Result: x7Fq9…|With the key: “Invoice 1001”
Encryption changes data so that it looks like nonsense. Only someone with the right key can change it back. If a thief gets the data but not the key, the data is worthless.
So the question “is it encrypted?” is only the beginning. The better question is “who can use the key?”.
= table|Two places to encrypt|Place;Protects from;How|In transit;People who listen on the way;HTTPS (TLS)|At rest;Someone who gets the disk or file;Storage encryption, usually on by default
Data in transit is travelling. Data at rest is stored. You need both. HTTPS does nothing for a stolen backup, and disk encryption does nothing for a password sent over an open connection.
= table|Who holds the key?|Option;Your work;Your control|Key of the provider;None;Low|Your key in AWS KMS or Azure Key Vault;You set the rules;High|Your own special hardware;A lot;Highest
For most data, the first or second option is right. Your own key lets you decide who may use it, see each use in the records, and turn it off.
With this power comes a danger. If you delete the key, the data is lost for good. The services therefore offer a waiting period before a key is really deleted. Do not switch it off.
= cards|What encryption does not solve|A user with too many rights: sees the readable data|A stolen password: opens the door properly|A public bucket: is decrypted for everyone
When an authorised person opens a file, the service decrypts it automatically. That is how it should be. But it also means that encryption cannot repair bad access rules. The two must work together.
= ask|All files in a bucket are encrypted at rest, but the bucket is public. Can strangers read the files?|Yes, if the service decrypts them for every allowed reader|No, encryption stops everyone|Only at night|Public access makes everyone an allowed reader. With some key types the request fails, but you should never rely on that.
You have closed the doors. Now you need to notice when somebody tries them.
## Watching for attacks
= table|Who did what, and when?|Question;AWS;Azure|Who changed a resource?;AWS CloudTrail;Azure Activity Log|Which network traffic was there?;VPC Flow Logs;Virtual network flow logs|Who signed in?;CloudTrail, Identity Center;Microsoft Entra sign-in logs
Do you remember that every action goes through the API? Because of this, the provider can write each one down. If a server disappears, the records tell you which account deleted it, at what time and from which address.
Records are useful only if they still exist when you need them. Store them for long enough, in a place where an attacker cannot delete them.
= table|Tools that search for problems|Purpose;AWS;Azure|Detect suspicious behaviour;Amazon GuardDuty;Microsoft Defender for Cloud|Find weak points in software;Amazon Inspector;Microsoft Defender for Cloud|See all findings in one place;AWS Security Hub;Defender for Cloud, Microsoft Sentinel
These services compare events with known patterns. For example, a server suddenly talks to an address that is known for attacks. They tell you about it. Somebody must still read the message and act.
Defender for Cloud also gives a secure score. Use it as a list of tasks, not as proof that you are safe.
= steps|What to do in an incident|Notice: an alert or a call|Limit: isolate the server or account|Find out: read the records|Repair: remove the cause, restore clean data|Learn: change what made it possible
The second step comes before a full explanation. A server that may be attacked is cut off from the network first, but not deleted, because it holds evidence.
Decide before anything happens who leads, who informs customers and who may switch systems off. At three in the morning is a bad time for this discussion. In many countries, a leak of personal data must be reported within a short legal time limit.
= cards|A good alert|Is rare: only when someone must act|Is clear: what, where, since when|Has an owner: one named team|Has a guide: the first three steps
Too many alerts are as bad as none. People stop reading them. If an alert needed no action three times in a row, improve it or delete it.
= ask|A database was deleted last night on AWS. Where do you look for the person or program that did it?|AWS CloudTrail|AWS Budgets|Amazon CloudFront|CloudTrail records calls to the AWS API, including who made them.
The last lesson is about rules that work for a whole company.
## Rules, law and compliance
= cards|Four kinds of control|Guide: “Please use encryption”|Prevent: creation without encryption is refused|Detect: a report shows what is not encrypted|Correct: the setting is repaired automatically
Governance means setting rules and making sure that they are followed. A document with rules is a good start, but people are busy and forget. In the cloud, a rule can be checked by a machine.
= table|Tools for company rules|Purpose;AWS;Azure|Set limits for accounts;Service control policies;Azure Policy|Check settings all the time;AWS Config;Azure Policy|Prevent accidental deletion;Deletion protection on many services;Resource locks|Know and protect sensitive data;Amazon Macie;Microsoft Purview|Set up many accounts well;AWS Control Tower;Azure landing zones
Do not mix up Azure Policy and Azure RBAC. RBAC asks “may this person do it?”. Azure Policy asks “is this setting allowed at all?”. An owner may create servers, but the policy can still refuse a server in the wrong region.
= table|Resource locks on Azure|Lock;You can still;You cannot|Delete lock;Read and change;Delete|Read-only lock;Read;Change or delete
A lock applies to everyone, even to owners. To delete the resource, an authorised person must remove the lock first. This short pause has saved many production systems.
A read-only lock can have side effects, because some actions that look like reading need write access in the background. Test it before you use it widely.
= cards|Compliance: proof that you follow the rules|Provider shows reports: AWS Artifact, Microsoft Service Trust Portal|You show your part: settings, access, records|Law depends on country and business
Certificates of the provider cover the provider’s part of shared responsibility. They do not make your shop compliant. If you handle personal data of people in the EU, the GDPR applies to you. If you handle card payments, look at PCI DSS.
Ask a legal expert about the law. Your technical task is to know which data you have, where it is, who can see it and when it is deleted.
= ask|Nobody in the company should be able to create resources outside Europe. Which Azure tool fits?|Azure Policy|A resource lock|A Reader role|The policy checks the allowed regions for each new resource, whoever creates it.
Green Basket is well protected. Next, it has to keep running every day.
* What is the idea of defence in depth?|Several layers, so one failure does not open everything|One very strong firewall|Security only for the database|Each layer gives another chance to stop an attack.
* Which kind of encryption protects data on its way?|TLS, used by HTTPS|Disk encryption|A backup|Encryption at rest protects stored data.
* What happens if you permanently delete your own encryption key?|The data encrypted with it cannot be read any more|The data becomes public|Nothing changes|Without the key, nobody can decrypt the data, not even the provider.
* Which Azure service refuses a resource with a forbidden setting?|Azure Policy|Azure Advisor|Azure Monitor|Advisor gives recommendations. Policy can refuse.
* A server may be under attack. What is a good first action?|Isolate it from the network and keep the evidence|Delete it at once|Wait until the attack is over|Isolation limits the damage, and the records stay available.
# Running systems reliably|AWS • The pillars of the Well-Architected Framework|https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html
## Monitoring
= cards|Three kinds of signals|Metric: a number over time, such as CPU 63%|Log: a line of text about one event|Trace: the way of one request through all parts
Metrics tell you that something is wrong. Traces show you where. Logs tell you why. Together they are called observability.
On AWS the main service is Amazon CloudWatch, with AWS X-Ray for traces. On Azure it is Azure Monitor. Its Log Analytics searches logs, and Application Insights looks into applications.
= table|Four numbers for every service|Number;Question|Latency;How long do customers wait?|Traffic;How many requests arrive?|Errors;How many requests fail?|Saturation;How full are the parts?
These are often called the four golden signals. If you can watch only four things, take these. A processor at 90% is not a problem if customers are served quickly. An error rate of 5% is a problem, even if all processors are calm.
= say|Averages hide pain|If 95 customers wait 0.2 seconds and 5 wait 20 seconds, the average is about 1.2 seconds. It looks fine, but five customers have left.
Use percentiles. The 95th percentile, or p95, is the time within which 95% of the requests are answered. The remaining 5% wait longer. When you look at p95 or p99, you see the unhappy customers too.
= flow|From signal to action|Metric: errors above 2% for 5 minutes|Alarm: sends a message|Person or program: acts|Note: what helped?
Choose a limit that means something to customers. Wait a few minutes before the alarm starts, so a short peak does not wake anyone. Some actions can be automatic, such as starting another server.
= ask|Customers complain about slow pages. The average time looks good. What do you look at?|A high percentile such as p95|The number of regions|The colour of the graph|The average hides the slowest requests. The percentile shows them.
You can see problems now. The next lesson helps you to survive them.
## Availability and recovery
= table|What do the nines mean?|Availability;Possible downtime in 30 days|99%;7 hours 12 minutes|99.9%;43 minutes|99.95%;22 minutes|99.99%;4 minutes
Providers promise a certain availability in a service level agreement, or SLA. If they miss it, you may ask for a credit on your bill. The credit does not bring back lost orders. An SLA is a promise about money, not a guarantee.
= table|How parts add up|Design;Calculation;Result|Web and database both needed, 99.9% each;0.999 × 0.999;About 99.8%|Two servers, one is enough, 99% each;1 − 0.01 × 0.01;99.99%
Parts that are all needed make the whole weaker. Spare parts make it stronger. The second line is true only if the servers fail independently. Two servers in the same zone, with the same faulty update, will fail together.
= cards|Two questions for a disaster|RTO: how long may we be offline?|RPO: how much data may we lose, in time?
RTO means recovery time objective. RPO means recovery point objective. Ask the business, not the technicians. For the shop, one hour offline may be acceptable, but losing the orders of a whole day is not.
If you make a backup every night, you can lose almost 24 hours of data. That is your real RPO, whatever the document says.
= table|Four ways to prepare for the loss of a region|Way;What runs in the second region;Speed;Cost|Backup and restore;Nothing, only backups;Hours;Lowest|Pilot light;The data is copied, servers are off;Less than hours;Low|Warm standby;A small working copy;Minutes;Higher|Active-active;Everything;Almost no break;Highest
Choose the cheapest one that meets RTO and RPO. Then practise it. A plan that nobody has tried usually fails at a small detail, such as a missing password or a DNS setting.
= ask|The business says: “We may lose at most 15 minutes of orders.” Which value is this?|RPO|RTO|SLA|RPO is about data that may be lost. RTO is about the time until the service is back.
Many failures do not come from hardware but from changes. That is the next lesson.
## Safe changes
= flow|From idea to customer|Change the code|Automatic tests|Test system|Small group of customers|Everyone
Many outages begin with a change made by people. The answer is not fewer changes. Small and frequent changes are safer than one large change each year, because you know at once which one caused the problem.
A chain of automatic steps from code to customer is called a CI/CD pipeline.
= table|Ways to release a new version|Way;How it works;Way back|All at once;Replace everything;Slow|Rolling;Server by server;Medium|Blue-green;New system next to the old one, then switch;Very fast|Canary;5% of customers first, then more;Very fast
The canary has its name from mining, where birds warned people about gas. A small part of the traffic warns you about a bad version. Decide before the release which number will make you stop, for example more than 1% errors.
= cards|Work that machines should do|Install updates on many servers|Restart a service that stopped|Create a test system in the morning|Remove it in the evening
AWS Systems Manager and Azure Update Manager can install updates on many machines. Automation is faster, never tired, and does each step the same way. Test it on a few machines first, because a mistake is also repeated very quickly.
= steps|After a failure: learn, do not blame|Write down what happened, minute by minute|Ask why it was possible, several times|Choose two or three improvements|Give each one an owner and a date
If people are punished for mistakes, they will hide them. Then the company learns nothing. Good teams ask how the system let one person break so much, and they repair the system.
= ask|A new version shows errors for the first 5% of customers. What now?|Stop and send everyone back to the old version|Continue, 95% have no problem|Delete the database|This is exactly why the release was small. Go back first, then search for the cause.
One big topic is left. How do existing systems get to the cloud?
## Good design and migration
= table|What good systems have in common|Pillar;Question|Operational excellence;Can we run and improve it?|Security;Is it protected?|Reliability;Does it survive failures?|Performance efficiency;Does it use the right resources?|Cost optimisation;Do we avoid waste?|Sustainability;Do we use little energy? (AWS)
AWS and Azure both publish a Well-Architected Framework. It is a list of questions and advice for good systems. AWS has six pillars. Azure has five main pillars and covers sustainability separately.
The pillars compete with each other. A second region improves reliability and raises the cost. Good design means choosing on purpose and writing down why.
= table|Seven ways to treat an old system|Way;Meaning|Retire;Switch it off, nobody needs it|Retain;Leave it where it is for now|Rehost;Move it without changes (“lift and shift”)|Relocate;Move the whole platform at once|Repurchase;Buy a finished product instead|Replatform;Small improvements, such as a managed database|Refactor;Rebuild it for the cloud
They are often called the 7 Rs. Start with “retire”. In many companies a surprising number of systems are no longer used, and the cheapest migration is the one you do not have to do.
= steps|A calm migration|Make a list: systems, data, connections|Decide on one of the seven ways for each|Build a safe base: accounts, network, access|Move a small, unimportant system first|Move in groups, check after each one|Switch off the old one
The connections are the hard part. If you move a program and leave its database behind, each request must travel a long way. Move things together that talk to each other a lot.
AWS and Microsoft each publish a Cloud Adoption Framework. It helps a company with planning, people and rules, not only with technology.
= cards|People change too|New skills: training before the move|New tasks: less hardware, more automation|New costs: each team sees its bill
Many cloud projects fail because of people, not because of technology. If the server team hears about the plan from the newspaper, it will not help. Include these people early. Their knowledge of the old systems is needed.
= ask|You replace your own database server with a managed one, but the application stays almost the same. What is this called?|Replatform|Rehost|Retire|A small improvement on the way to the cloud is replatforming. Rehosting would change nothing.
The system runs well. In the last module, you make sure that it is affordable.
* Which signal shows the way of one request through many services?|A trace|A metric|A budget|Traces connect the steps of a single request.
* Two parts with 99.9% availability are both needed. What is the total?|About 99.8%|99.99%|99.9%|You multiply the values, so the total is lower than each part.
* What does RTO describe?|How long a service may be offline|How much data may be lost|How many servers run|The amount of data that may be lost is the RPO.
* Which release method sends a small share of customers to the new version first?|Canary|All at once|Backup and restore|The small share warns you before everyone is affected.
* What does rehost mean?|Move a system without changing it|Buy a finished product|Rebuild it from the beginning|It is also called lift and shift.
# Cost, support and your next steps|Microsoft Learn • Describe cost management in Azure|https://learn.microsoft.com/en-us/training/modules/describe-cost-management-azure/
## What you pay for
= cards|Four main parts of a bill|Compute: time that servers or functions run|Storage: amount and class of data|Data transfer: mainly data going out|Extras: addresses, requests, support
Data that comes into the cloud is usually free. Data that goes out to the internet usually costs money. Traffic between regions costs money too, and on AWS often also between zones.
Prices differ from region to region. The same server can cost more in one city than in another.
= table|Work out a small example|Part;Calculation;Points per month|2 servers, always on;2 × 730 hours × 0.10;146|100 GB of photos;100 × 0.02;2|500 GB sent to customers;500 × 0.09;45|Total;;193
These are example prices in points, not real ones. Look at the method. A month has about 730 hours. Always write down the quantity, the unit and the price for each line. Then you can see at once which line matters. Here it makes no sense to spend a week on saving storage.
= table|Tools before and after|When;AWS;Azure|Before you build;AWS Pricing Calculator;Azure Pricing Calculator|While it runs;AWS Cost Explorer;Microsoft Cost Management|Get a warning;AWS Budgets;Budgets in Cost Management|Get advice;AWS Trusted Advisor, Compute Optimizer;Azure Advisor
A calculator gives you an estimate. It knows only what you enter. Forgotten lines, such as data transfer or backups, are the usual reason for a wrong estimate. Compare the first real bill with it and correct your assumptions.
= flow|Tags show who caused a cost|Resource: server 17|Tag: project = shop|Tag: owner = web team|Report: cost for each project
A tag is a small label with a name and a value. Without tags, the bill says “servers: 4,000”. With tags, it says which project and which team. Decide on three or four required tags and use Azure Policy or AWS tag policies to check them.
On AWS you must activate a tag for cost reports. On Azure, resources do not automatically take over the tags of their resource group.
= ask|Which traffic usually costs money?|Data from the cloud to the internet|Data uploaded into the cloud|Both are always free|Large downloads and videos can be an important part of the bill. A CDN can help.
Next, you learn how to pay less for the same server.
## Ways to pay less
= table|Ways to pay for servers|Way;Idea;Good for|Pay as you go;No promise, full price;New or changing work|Reservation or savings plan;Promise 1 or 3 years, lower price;Work that always runs|Spot;Unused capacity, can be taken away;Work that may be interrupted|Dedicated host;A whole machine for you;Special licences or rules
You can mix them. Green Basket needs two servers all the time and up to six at dinner. It makes a promise for two, pays the normal price for the extra ones, and uses spot capacity for the monthly report.
= cards|Spot capacity|Large discount|Can end with a short warning: 2 minutes on AWS, about 30 seconds on Azure|Good: calculations that can start again|Bad: the only database of the shop
Azure calls them Spot Virtual Machines, AWS calls them Spot Instances. Your program must save its progress often. If it can go on from the last saved point on another machine, you can save a lot of money.
= steps|Save money in this order|Switch off what nobody uses|Choose the right size|Run only when needed|Pick the right storage class|Then make a promise for 1 or 3 years
The order is important. If you make a promise first, you have promised to pay for waste. Clean up, measure for a few weeks, and promise only the part that always runs.
= cards|Licences you already own|Bring your own licence (BYOL)|Azure Hybrid Benefit: for Windows Server and SQL Server|Included licence: pay by the hour
If your company already pays for certain licences, you may be able to use them in the cloud. Licence rules are complicated and change. Ask the licence expert of your company before you count on the saving.
= ask|A database runs day and night and will be needed for three years. What is cheapest in most cases?|A commitment for 1 or 3 years|Pay as you go|Spot capacity|The load is steady, so a promise is safe. Spot could take the database away at any time.
Money is under control. But who helps you when something breaks?
## Support and trusted information
= table|Paid help|Provider;Plans|AWS;Basic (included), Business Support+, Enterprise, Unified Operations|Azure;Basic (included), Developer, Standard, Professional Direct
Basic support helps with bills and accounts and includes the documentation. For technical help with your own system, you need a paid plan. The higher the plan, the faster the first answer, and the more advice you get.
Plans and prices change. AWS introduced new names in December 2025, so older books and videos show different ones.
= table|Is it us or them?|Question;AWS;Azure|Is there a problem at the provider?;AWS Health Dashboard;Azure Service Health|What should we improve?;AWS Trusted Advisor;Azure Advisor|What is happening in our system?;Amazon CloudWatch;Azure Monitor
When something fails, look at the health page early. It can save you hours of searching in your own system. But do not wait for it either. Often the problem is yours, and the page stays green.
= cards|Good sources|Official documentation: first choice|AWS re:Post and Microsoft Q&A: questions and answers|Architecture centres: tested designs|Release notes: what is new
The cloud changes every week. Check the date of each article you read. If a blog and the documentation disagree, trust the documentation. When you ask a question, write what you expected, what happened and what you have already tried.
Never publish account numbers, keys or customer data in a question.
= ask|Your website is down, and you see no error on your side. Which AWS page shows known problems of AWS services?|AWS Health Dashboard|AWS Pricing Calculator|AWS Artifact|The Health Dashboard shows events at AWS and which of them affect your account.
Only one lesson is left. It brings everything together.
## Put it all together
= flow|The complete Green Basket system|Customer: HTTPS|CDN and WAF: at the edge|Load balancer: two zones|Application: private subnets|Database: standby in a second zone
Look at this picture again. On the first day, it would have been a row of strange words. Now you can explain why each part is there, what happens when it fails, and who may talk to it.
Around the picture there are more parts. A queue decouples the emails. Object storage keeps the photos. Alarms watch the errors. Backups lie in another account. A budget warns the team.
= table|Explain each decision|Decision;Reason|Two zones;Survive a power cut in one building|Private subnets;No direct way to the data|Managed database;Two people cannot run everything|Autoscaling with a maximum;Dinner time without a surprise on the bill|Role for the server;No password in the code
In an interview, a list of service names does not impress anyone. A decision with a reason does. Use this form: “We chose this because … The price of this choice is … We would change it if …”.
= steps|Explain the system in two minutes|Start with the customer and the need|Follow one request from left to right|Say what happens if one part fails|Say how it is protected|End with the largest cost
Practise it aloud. Record yourself with your phone and listen. If you use a word that you cannot explain, go back to that lesson. This is the best test of your knowledge.
= cards|Where to go from here|AWS in Practice: build it on AWS|Azure in Practice: build it on Azure|Cloud Troubleshooting Workshop: find faults|Exams: AWS Cloud Practitioner or Azure Fundamentals (AZ-900)
This course covers the main ideas of both beginner exams. Before you book an exam, read the official exam guide and take an official practice test, because each exam also asks about details of one provider.
Now do the labs and simulators, make the project your own, and take the final check.
= ask|Which answer would convince an interviewer most?|“We use two zones, because one power cut must not stop the orders. It costs one more server.”|“We use EC2, S3, RDS, VPC, SQS and IAM.”|“We always use the newest services.”|It names the decision, the reason and the price of the choice.
Congratulations. You have finished all lessons.
* Which data transfer usually costs money?|From the cloud out to the internet|From your office into the cloud|Between two programs on one server|Incoming data is usually free of charge.
* Which work is right for spot capacity?|A calculation that can start again from a saved point|The only database of a shop|A server that must never stop|Spot machines can be taken away after a short warning.
* What should you do before you buy a 3-year commitment?|Remove waste and choose the right size|Delete all tags|Move to a second region|Otherwise you promise to pay for resources that you do not need.
* What is a tag?|A label with a name and a value on a resource|A kind of server|A security alarm|Tags help you to find resources and to divide costs.
* Where do you look for planned work and problems at Azure that affect you?|Azure Service Health|Azure Pricing Calculator|Azure Policy|Service Health shows events for the services and regions that you use.
? Green Basket needs six servers before holidays and two on other days. Which cloud benefit fits best?|Elasticity|Data residency|Bring your own licence|Elastic systems grow and shrink with demand.
? Which statement about shared responsibility is true?|The customer always controls data and access|The provider always updates the customer’s virtual machines|SaaS customers have no responsibility|Data, accounts and access stay with the customer in every model.
? A team wants to run its own web code but does not want to look after operating systems. What should it choose first?|A managed platform such as Azure App Service or Elastic Beanstalk|Virtual machines|A dedicated host|The platform manages the system below the application.
? Which design survives the loss of one data centre building at the lowest effort?|Servers in two availability zones|Two servers in one zone|One very large server|Zones have separate buildings, power and cooling.
? What does an edge location do?|It keeps copies of content close to users|It stores the only copy of a database|It manages user passwords|CDN services use edge locations to shorten the way.
? You must build the same test environment every Monday. What helps most?|Infrastructure as code|A longer password|A larger server|A template builds the same environment each time.
? A server handles 100 requests per second. You expect 300 and use three zones. What is the smallest number of servers that keeps full service if one zone fails?|5, spread as 2, 2 and 1|3, one in each zone|4, spread as 2, 1 and 1|In the worst case you lose 2 servers. The other 3 handle exactly 300 requests per second.
? Which service starts code when a file arrives and charges only for the running time?|AWS Lambda or Azure Functions|Amazon EC2 or Azure Virtual Machines|Amazon EBS or Azure managed disks|Functions react to events and cost nothing while they wait.
? How many addresses does 10.20.1.0/26 contain?|64|26|128|32 minus 26 leaves 6 bits, and two to the power of 6 is 64.
? Which address is in the range 10.20.1.0/25?|10.20.1.100|10.20.1.200|10.20.2.5|A /25 covers 128 addresses, here from 10.20.1.0 to 10.20.1.127.
? A private server can reach the internet for updates, but nobody can reach it from outside. Which part makes this possible?|A NAT gateway|A public IP address on the server|An open rule for port 22|NAT allows connections that start inside.
? On AWS, a subnet belongs to …|one availability zone|all zones of a region|several regions|On Azure, a subnet covers all zones of the region.
? A web page loads, but an order fails with code 500. What does the code suggest?|A problem on the server side|A wrong page name|A DNS problem|Codes from 500 to 599 come from the server side.
? What is the safest way to give remote control of a server to an administrator?|A session service without an open port|Port 22 open to everyone with a long password|Port 3389 open to everyone at night|AWS Systems Manager Session Manager and Azure Bastion avoid an open port.
? A load balancer must send /photos and /orders to different groups. Which kind is needed?|Layer 7, such as an Application Load Balancer or Application Gateway|Layer 4, such as a Network Load Balancer|A VPN gateway|Only layer 7 can read the path of a web request.
? Several Linux servers need the same folder at the same time. What fits?|File storage|A block disk of one server|An archive tier|Amazon EFS and Azure Files can be opened by many servers.
? A backup must be kept for seven years and is almost never opened. What is the cheapest suitable place?|An archive class of object storage|The hot class|A disk on a running server|Archive classes have a low price for keeping data, and waiting is acceptable here.
? Someone overwrote an important file in object storage. What helps?|Versioning|More copies in other zones|A larger bucket|An older version can be restored. Copies would hold the same mistake.
? Money must move from one account to another, completely or not at all. Which feature is needed?|A transaction|A cache|A CDN|A transaction confirms all steps or undoes them.
? Reports make the shop database slow. What is the best first step?|Let the reports read from a read replica|Delete old customers|Open the database to the internet|A replica takes the reading work away from the main database.
? The email system is often down, and then orders fail. What improves the design?|A queue between orders and email|A stronger password|A second DNS name|The order can finish, and the message waits.
? A person can sign in but may not open a file. What is missing?|Permission (authorisation)|Proof of identity (authentication)|A public IP address|The identity is known, but the action is not allowed.
? Why is a role better than an access key in the code?|It gives temporary access and leaves no secret in the code|It is faster to type|It never needs any permissions|A key in the code can be copied and used by strangers.
? Which principle says “check every request, wherever it comes from”?|Zero Trust|Lift and shift|Economies of scale|A place in the office network is not proof of anything.
? What protects a website from harmful content inside normal web requests?|A web application firewall|A security group|A route table|The WAF reads the request. Rules for ports do not.
? Where do you find out which account deleted a resource on Azure?|Activity Log|Pricing Calculator|Azure DNS|The Activity Log records changes to resources.
? A backup is made every 24 hours. What is the realistic RPO?|Up to 24 hours|A few seconds|Zero|Everything since the last backup could be lost.
? Which number shows customers who wait very long?|The 99th percentile of the response time|The average response time|The number of servers|The average hides a small group of very slow requests.
? A company replaces its own mail server with a finished online product. Which migration way is this?|Repurchase|Rehost|Retain|It buys a product instead of moving the old one.
? What is the best order to reduce cost?|Remove waste, choose the right size, then commit|Commit for three years, then measure|Add servers, then remove tags|A commitment for oversized servers locks in the waste.
@ Follow a web request on your own computer|See DNS, HTTPS, status codes and latency with your own eyes. You do not need a cloud account.|25|Free. You use only your browser and tools that are already on your computer.|A computer with Windows, macOS or Linux and an internet connection. On Windows, open PowerShell. On macOS or Linux, open the Terminal.
+ Ask DNS for an address|Type nslookup example.com and press Enter. This asks the DNS server of your network for the address of the name.|One or more addresses under the name example.com. Write one of them down and decide whether it is IPv4 or IPv6.
+ Read the answer of a web server|Type curl -I https://example.com and press Enter. In older versions of Windows PowerShell, type curl.exe instead of curl. The command asks only for the header of the page.|A first line with the code 200, which means that the page was found.
+ Ask for a page that does not exist|Type curl -I https://example.com/no-such-page and compare the first line.|A code that starts with 4. The server works, but it cannot give you this page.
+ Look at a certificate|Open https://example.com in your browser. Click the symbol next to the address and open the details of the connection or certificate.|The name of the website, who issued the certificate, and the date on which it ends.
+ Watch one page load|In Chrome or Edge, press F12 and choose Network. Reload the page. Click the first line and open Timing.|A list of requests with a code, a size and a time for each. Find the time the browser waited for the server.
+ Explain it|In your notes, write five sentences. Describe the way from the name to the page and use the words DNS, IP address, port 443, certificate and status code.|A short text that a friend without technical knowledge can understand.
@ Set up a safe practice account|Create the four protections that every new cloud account needs, on AWS or on Azure.|35|The protections in this lab are normally free. Cloud providers can ask for a payment card when you open an account. Read the current terms before you agree.|Your own practice account on AWS or Azure. Create it yourself on the official website and never share its sign-in data. If you do not want an account yet, read the steps and answer the questions in your notes.
+ Protect the first user|AWS: sign in as the root user, open Security credentials and add a multi-factor device. Azure: open your Microsoft account or Microsoft Entra security information and add an authenticator app or passkey.|At the next sign-in, the system asks for your second factor.
+ Create access for daily work|AWS: open IAM Identity Center or IAM and create a person who is not the root user, also with a second factor. Azure: open your practice subscription, choose Access control (IAM) and look at who has the Owner role.|On AWS, you can sign in without the root user. On Azure, you can name every person who is an Owner.
+ Set a budget|AWS: open Billing and Cost Management, then Budgets, and create a monthly cost budget with a small amount. Azure: open Cost Management, then Budgets, and do the same for your subscription. Add your email address for a message at 50% and at 100%.|The budget is in the list with its limit and your two alerts. Remember that it sends a message and does not stop anything.
+ Choose your region|Choose one region for practice. Use the questions from the lesson about regions: law, distance, services, price.|The name of the region is in your notes with one reason.
+ Find the cost page|AWS: open Cost Explorer or the Bills page. Azure: open Cost analysis. Look for the cost by service.|You can say what this month has cost so far. Put a reminder in your calendar to look again in one week.
+ Write your clean-up rule|Write down how you will remove everything after a lab. Azure: delete the resource group. AWS: delete each resource and check the region.|A short list that you can follow after each lab.
@ Start a web server on AWS|Start a virtual machine, see that the firewall blocks it, open one port and remove everything again.|35|A small virtual machine and its public address cost a few cents for an hour or use a little of your credits. Do the clean-up step on the same day.|A practice account on AWS with a default VPC, which new accounts have. Sign in as your daily user, not as root. Choose your region and open AWS CloudShell. Do all steps in one session, because the commands remember values.
+ Find your default network|Every new AWS account has a small ready-made network in each region. The first command stores its ID, and the second one shows it.|An ID that starts with vpc-. If you see None, this region has no default network. Choose another region.
> MYVPC=$(aws ec2 describe-vpcs --filters Name=is-default,Values=true --query 'Vpcs[0].VpcId' --output text)
> echo $MYVPC
+ Create a guard|This creates a security group without any rule for incoming traffic. So at first nobody can get in.|An ID that starts with sg-.
> SG=$(aws ec2 create-security-group --group-name tcm-web --description "Practice web server" --vpc-id $MYVPC --query GroupId --output text)
> echo $SG
+ Write a start script|The server runs this script once, when it starts for the first time. It installs a web server and creates a page.|Four lines of text. The first one is #!/bin/bash.
> printf '#!/bin/bash\ndnf install -y httpd\necho "Hello from Green Basket" > /var/www/html/index.html\nsystemctl enable --now httpd\n' > start.sh
> cat start.sh
+ Start the server|The first command finds the newest Amazon Linux image. The second one starts a small server. The third one waits until it is ready, which can take several minutes.|An ID that starts with i-. After the wait, the prompt returns without an error.
> AMI=$(aws ssm get-parameter --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 --query Parameter.Value --output text)
> ID=$(aws ec2 run-instances --image-id $AMI --instance-type t3.micro --security-group-ids $SG --metadata-options HttpTokens=required --user-data file://start.sh --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=tcm-web}]' --query 'Instances[0].InstanceId' --output text)
> echo $ID
> aws ec2 wait instance-status-ok --instance-ids $ID
+ Try to open the page|The first command stores the public address. The second one asks for the page and gives up after 5 seconds.|A timeout. The server is running, but the security group drops your request. This is exactly what a timeout often means.
> IP=$(aws ec2 describe-instances --instance-ids $ID --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)
> curl --max-time 5 http://$IP
+ Open one port|This allows port 80 from every address. For a public practice page this is fine. A real shop would use HTTPS on port 443 and a load balancer.|The text “Hello from Green Basket”. You can also open http:// and the address in your browser. Did you have to change anything on the server?
> aws ec2 authorize-security-group-ingress --group-id $SG --protocol tcp --port 80 --cidr 0.0.0.0/0
> curl --max-time 5 http://$IP
+ Clean up|Delete the server, wait until it is gone, and then delete the security group. On the next day, look at the cost page.|The last command shows terminated, and the group is deleted without an error.
> aws ec2 terminate-instances --instance-ids $ID
> aws ec2 wait instance-terminated --instance-ids $ID
> aws ec2 delete-security-group --group-id $SG
> aws ec2 describe-instances --instance-ids $ID --query 'Reservations[0].Instances[0].State.Name' --output text
@ Start a web server on Azure|Do the same on Azure and compare the two providers. One resource group makes the clean-up easy.|35|A small virtual machine, its disk and its public address cost a few cents for an hour or use a little of your credit. Do the clean-up step on the same day.|A practice subscription on Azure. Open Azure Cloud Shell in the portal and choose Bash. Do all steps in one session, because the commands remember values.
+ Create a box for everything|All parts of this lab go into one resource group. You can replace the region with one near you.|The answer contains “Succeeded”.
> az group create --name tcm-foundations --location germanywestcentral
+ Write a start file|Azure gives this file to the server at its first start. It installs a web server and creates a page.|Five lines. The first one is #cloud-config.
> printf '#cloud-config\npackages:\n  - nginx\nruncmd:\n  - echo "Hello from Green Basket" > /var/www/html/index.html\n' > start.yml
> cat start.yml
+ Start the server|This creates the virtual machine with a disk, a network, a public address and a network security group. The option NONE means that no port is opened. If the size is not available, delete the group and use another region in the first step.|An answer with “powerState”: “VM running” and a public address.
> az vm create --resource-group tcm-foundations --name tcm-web --image Ubuntu2404 --size Standard_B2ats_v2 --admin-username learner --generate-ssh-keys --public-ip-sku Standard --nsg-rule NONE --custom-data start.yml
+ Try to open the page|The first command stores the public address. The second one asks for the page and gives up after 5 seconds.|A timeout, because the network security group allows nothing from the internet.
> IP=$(az vm show --show-details --resource-group tcm-foundations --name tcm-web --query publicIps --output tsv)
> curl --max-time 5 http://$IP
+ Open one port|This adds a rule for port 80. If the page does not appear at once, wait two minutes and try again, because the server may still be installing the web server.|The text “Hello from Green Basket”.
> az vm open-port --resource-group tcm-foundations --name tcm-web --port 80
> curl --max-time 5 http://$IP
+ Compare the providers|In your notes, make a table with the words of both platforms: image, size, guard, public address, start script, clean-up.|Six lines. You can explain which steps were the same and which were easier on one side.
+ Clean up|Delete the resource group with everything in it. This can take several minutes. On the next day, look at the cost page.|The last command shows false. The group no longer exists.
> az group delete --name tcm-foundations --yes
> az group exists --name tcm-foundations
% cf-service|Choose the right kind of service|Green Basket has two technical people. Together they have 10 hours per month to look after servers. Choose how each part should run.
% cf-address|Plan the addresses|The shop needs a network with subnets for the load balancer, the application and the database in each zone. Each subnet must hold 200 servers. The office already uses 10.0.0.0/16 and will be connected later.
% cf-access|Close the open doors|A security check found several problems in the shop. Fix them, but make sure that the team and the application can still work.
! The shop is slow every evening at six. The processors of the two servers are at 95%. In the morning they are at 10%. A manager says: “Buy the largest server for three years, then we have peace.”|Add servers automatically in the evening and remove them at night|Buy the largest server for three years|The load is high for a few hours only. Autoscaling follows the demand, and you do not pay for the peak all day.|The new servers start, but some customers lose their shopping basket when they click “Pay”. The basket is kept in the memory of the server that they reached first.|Store the baskets in a shared cache or database|Send every customer to the first server|Any server must be able to handle any request. A shared place for the baskets makes this possible.
! A customer calls. They can open the shop at home, but not in their office. The shop works for everyone else. A colleague wants to restart all servers.|Ask for the exact error and test name, route and port step by step|Restart all servers|The shop works for others, so the servers are fine. The difference is on the way between this office and the shop.|In the office, the name of the shop leads to an old address. The website moved yesterday, and the DNS record still had a TTL of two days.|Explain the wait, keep the old address working and lower the TTL before the next move|Tell the customer to buy a new computer|Others remember the DNS answer until the TTL ends. Lowering it before a move makes the change faster.
! A developer shows you a message. An AWS access key was in code that has been public on the internet for 20 minutes. The developer has already deleted the file.|Make the key invalid at once, then check how it was used|Nothing more, because the file is deleted|Programs find public keys within minutes. Deleting the file does not make the key useless.|The records show that a stranger started six large servers in a region that you never use. You have stopped them. What do you do so that it cannot happen again?|Give the program a role and add checks for secrets before code is published|Create a new key and put it into the code again|With a role there is no lasting key that could be published. The check stops other secrets.
! The team moved its first system to the cloud. After a month, the bill is twice as high as planned. The finance team wants to stop the whole project.|Look at the cost by service and by tag to find the largest line|Move everything back at once|First find out what causes the cost. A decision without this knowledge is only a guess.|Most of the money goes to eight test servers that run day and night. They are used on weekdays from 8 to 18 o’clock.|Switch them off automatically outside working hours and check their size|Buy a three-year commitment for all eight|They are needed for about 50 of the 168 hours in a week. A commitment would lock in the waste.
~ Put the way of a web request in order|DNS finds the address of the name|The browser and the server agree on encryption|The load balancer passes the request to a healthy server|The application reads the database and answers|A name must become an address before any connection can start.
~ Put the first steps in a new cloud account in order|Protect the first user with a second factor|Create access for daily work|Set a budget with alerts|Start the first server|Protection comes before the first resource, because a stolen new account can become very expensive.
~ Put the steps of an incident in order|Notice the problem through an alert|Isolate the server that is affected|Find the cause in the records|Restore clean data and learn from it|Limit the damage first. The search for the cause needs time, and the attack could go on.
~ Put the steps to reduce cost in order|Find the largest line on the bill|Remove what nobody uses|Choose the right size|Commit for one or three years|A commitment comes last, so you do not promise to pay for waste.
~ Order these from the smallest to the largest|Subnet|Virtual network|Region|Global network of the provider|A subnet is part of a virtual network, which belongs to one region of the provider.
$ Plan the cloud system for Green Basket|Green Basket delivers groceries in Germany. It has 40,000 customers, 50 orders an hour on normal days and up to 600 before holidays. There are 20,000 product photos. Personal data must stay in the EU. The shop may be offline for one hour at most and may lose at most 15 minutes of orders. Two people look after the technology. Choose AWS or Azure.|Write a plan of two to four pages. 1. Draw the way of a request from the customer to the database, with region, zones and subnets. 2. Make a table with one line for each part: service, reason, and what happens if it fails. 3. List who may talk to whom, with ports. 4. Explain who can sign in and how programs get access. 5. Describe backups and how you meet one hour and 15 minutes. 6. List the four largest costs and one way to reduce each.|Start with the needs, not with service names. The data location decides the region. The two people decide how much you manage yourselves. The 15 minutes decide the backups of the database.|One good answer on Azure uses Germany West Central with a virtual network of 10.20.0.0/16. Front Door with a web application firewall receives customers and passes them to App Service, which runs in at least two zones and grows from two to six instances. The code uses a managed identity. Azure Database for PostgreSQL is reached through private access only and has a standby in another zone and backups that can be restored to a point in time. Photos are in Blob Storage behind the CDN, and invoices are in a separate private container. Emails go through a Service Bus queue. Azure Monitor sends alerts for errors, slow pages and failed orders. The team uses multi-factor sign-in and has no open remote control port. A copy of the backups is kept in a second EU region. Every three months the team restores the database and measures the time. The largest costs are the application, the database, Front Door and data transfer. On AWS, the same design could use Frankfurt with CloudFront, AWS WAF, an Application Load Balancer, ECS with Fargate, RDS for PostgreSQL Multi-AZ, S3 and SQS.|My region fits the rule about personal data, and I say why|No single server or zone can stop the shop|The database cannot be reached from the internet|Each part accepts traffic only from the part in front of it|People use a second factor, and programs have no password in the code|My backups meet 15 minutes and one hour, and I describe a test|Two people can really run this system|I name the largest costs and a way to reduce each one
: API|A fixed list of requests that a service understands. Every action in the cloud goes through an API.
: Authentication|Proving who you are.
: Authorisation|Checking what you may do.
: Autoscaling|Adding and removing servers automatically as the load changes.
: Availability zone|A separate location in a region with its own power, cooling and network.
: Backup|An older copy of data that helps after mistakes, attacks and failures.
: Cache|A fast store for answers that are needed again and again.
: CDN|A network of edge locations that keeps copies of content close to users.
: CIDR|A short way to write an address range, such as 10.20.0.0/16.
: Container|A package with a program and everything it needs to run.
: DNS|The system that finds the address for a name.
: Durability|How safe data is from being lost.
: Elasticity|Growing and shrinking automatically with demand.
: Encryption|Changing data so that only someone with the key can read it.
: Function (serverless)|A small piece of code that runs when an event happens. You do not manage servers.
: High availability|A system keeps working when a part of it fails.
: Hybrid cloud|A connected mixture of own systems and public cloud.
: IaaS, PaaS, SaaS|Three service types. The provider manages more with each step.
: IAM role|A set of permissions that can be used for a limited time, without a lasting password.
: Infrastructure as code|Text files that describe a system so that a tool can build it.
: Least privilege|Give only the permissions that are needed.
: Load balancer|One address that shares requests between several healthy servers.
: MFA|Sign-in with two different kinds of proof.
: NAT gateway|Lets private servers start connections to the internet but not the other way round.
: Object storage|A store for complete files with a name, reached over the web. Examples are Amazon S3 and Azure Blob Storage.
: Port|A number that says which service on a server you want.
: Private endpoint|An address inside your own network for a cloud service.
: Queue|A waiting line for messages between two parts of a system.
: Region|A geographic area where a provider runs data centres.
: Resource group|An Azure folder for resources that belong together.
: RPO|How much data may be lost, measured in time.
: RTO|How long a service may be offline.
: Security group, NSG|Rules that say which network traffic may reach a resource.
: Shared responsibility|The provider protects the cloud itself. You protect what you put in it.
: Subnet|A part of a virtual network with its own address range.
: Tag|A label with a name and a value, for example owner = web team.
: Virtual machine|A complete computer that runs as software on a larger machine.
: Virtual network (VPC, VNet)|Your private network in the cloud.
: Zero Trust|Check every request, wherever it comes from.
