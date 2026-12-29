Cloud Troubleshooting Workshop: Networks & Access|Cloud Engineer|Intermediate|The Cloud Foundations course, or the same knowledge of networks and access|Trace a checkout request across network and identity boundaries. Build a release review that explains exactly what each test proves.
# Choose a network path|AWS • Route tables|https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Route_Tables.html
## Read the address before the diagram
A checkout worker at 10.4.7.19 needs to reach a till at 10.4.8.5. A drawing places both in the same blue rectangle labelled “production”. Does that tell you they share a subnet? A subnet is a range of addresses with a common prefix. A diagram can group systems by ownership while their addresses group them by network. Write both facts down independently.

An IPv4 address has four eight-bit parts. The number after the slash in 10.4.7.0/24 says how many bits stay fixed. Twenty-four fixed bits leave eight variable bits. Here the first three parts must be 10, 4 and 7. The last part can range from 0 to 255. This counts addresses, not usable hosts. Providers reserve some addresses. In this example the till is outside that range.

Now change the range to 10.4.0.0/16. Both addresses fit. The same two endpoints can share the larger virtual network while occupying different smaller subnets. The familiar three-number shortcut only works at a /24 boundary. For 10.4.7.0/25, the highest bit of the last part also stays fixed. Values 0 through 127 belong to this block. The address ending in 128 starts the next block.

Try allocating two /25 blocks to separate teams. Draw one line covering 0 through 255 and mark 128 as a boundary. A proposed third block starting at 64 would overlap the first if it covered 64 through 127. Overlap becomes especially costly when connecting two companies. A router needs a way to tell which side owns an address. Reserve room for growth and record the owner of each block before accepting a design.
> 10.4.0.0/16 → 10.4.7.0/24 → 10.4.7.0/25
## Select the winning route
A route is a destination prefix paired with a target. Think of the prefix as the set of addresses that the entry can handle. For an ordinary outbound packet, start with the route table associated with the sending subnet. Copy the destination address exactly as the router sees it. If a proxy creates a second connection, repeat this exercise for that new source.

Consider a connected site with a general route to a central router for 10.0.0.0/8 and a more specific path to a partner for 10.9.0.0/16. A parcel scanner sends to 10.9.5.10. Cross out any entry that cannot contain that address. Both remain. For these different matching prefixes choose the longest. Sixteen fixed bits describe a smaller set than eight, so the partner path wins. Neither the row order nor the human-friendly target name decides.

Suppose the partner circuit fails. A matching entry pointing at a broken target can still attract traffic. Never promise fallback merely because a wider entry exists. Check the effective table and the state of the selected target. Equal prefixes and propagated routes require provider-specific priority rules beyond this example.

Run a paper test before changing production. Select one destination inside the proposed range and another just outside. Predict the next hop for each before and after the change. If the outside destination also moves, investigate whether you accidentally changed a wider prefix. This two-address comparison catches designs that make one customer happy by diverting everyone else.
> 10.9.5.10 → matches /8 and /16 → partner via /16
## Work backwards from a missing reply
The store sees a timeout. The till records the request. Both can be true because a conversation needs a return path. Start with the strongest observation. If a log line contains the same unique order identifier and timestamp, it provides evidence that the application saw that request. It tells you much less about the reply.

Make two rows on paper. In the outbound row put the worker address under source and the till under destination. For the return row use the source actually observed by the till as the new destination. A translating gateway might have replaced the original source. In that case the till needs a path to the translated address and the gateway needs valid translation state.

For a simpler case assume no translation. The worker sends from 10.4.7.19 to 10.9.5.10. The till network has a route for 10.4.8.0/24 and no default. It knows a neighbouring range, but the worker lives in 10.4.7.0/24. Ask the network owner to confirm the intended return target before proposing a narrow route. Opening a port cannot supply a missing next hop.

After a change, record the request identifier, elapsed time and returned result. A successful response for one endpoint leaves questions about other subnets and destination ports. Include a neighbouring subnet in your regression checks and keep a rollback record of the previous associations.
? Does 10.4.8.5 fit 10.4.7.0/24?|No|Yes|The third part is fixed at seven.
? How many address values fit a /25?|128|256|Seven variable bits give two to the seventh values.
? Which match wins for 10.9.5.10?|10.9.0.0/16|10.0.0.0/8|Both cover the destination. The longer prefix wins.
? A till sees a translated source. Where should its reply go?|The observed translated address|Always the original private address|The translation device maps the reply back.
? A more specific route has a failed target. What should you assume?|Traffic may still fail|The default always takes over|Prefix selection alone provides no health guarantee.
# Decide who may read|AWS • Policy evaluation logic|https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html
## Name the caller
A developer can open a receipt in a console. The billing worker cannot. Before changing permissions ask which identity made each request. A principal is the identity making a request. An application may use temporary credentials for an assumed role while its operator uses a separate human session. Even identical application code can therefore produce different decisions.

Capture a failed request ID and time without collecting any credentials. Ask the service owner for the recorded caller, action and resource. Compare them with the intended deployment record. A familiar role name can occur in multiple accounts. Include the account and the complete resource identifier in the comparison.

In a fictional deployment, production should use billing-reader. The audit record shows preview-reader. Granting preview access to production receipts would make this test pass while expanding the wrong trust boundary. Fix the workload binding instead. Repeat the same read, then check that the preview environment still cannot read production.

Separate two questions in your design review. Who can assume a role? What may a resulting session do? Trust rules address the first question. Permissions on the resulting request address the second. Changing data access cannot fix a failure that occurs before the worker gets a session.
> Deployment → temporary role session → request → decision
## Evaluate a permission boundary
Build a small decision table for the receipt service. Use columns for caller, action, resource and context. In this simplified same-account example only identity policies grant access. There are no independent resource grants. Start each row without permission. Look for an applicable allow and check for explicit denies. A deny that matches the request overrides a matching allow.

Allow the billing role to read ordinary receipts. A read of receipt 42 now has a grant. A write to the same file lacks a matching action. A read of a payroll file lacks a matching resource. These last two fail by implicit denial. Adding an explicit deny for private receipts blocks a private read even if the general receipt rule covers it.

Now imagine a permissions boundary that limits this role to reading. A boundary sets a ceiling for identity-based permissions. It cannot create a missing grant. If the role policy allows only listing and the boundary permits only reading, the overlap is empty. A common support mistake is to broaden the ceiling while leaving the actual grant unchanged.

For a real incident include organisation controls, session policies, resource policies and cross-account rules in the review. The table explains a limited case. Record its assumptions so a colleague knows when to consult the service's complete evaluation rules.
> Identity grant ∩ boundary ceiling → remove explicit denies
## Design a test that can fail
A useful access test proves the intended operation works and a neighbouring operation stays blocked. A happy-path test alone would also pass for an administrator. Start with synthetic receipts in an isolated test fixture. Choose a test subject with the same effective policy as the workload. Do not use real customer data or destructive operations to prove a point.

Write three predictions before running anything. The worker can read fixture A. It cannot read a fixture in payroll. It cannot replace fixture A. For the write case use a policy evaluation tool or a disposable test object with a recovery plan. Record the expected decision, actual decision and trace ID. If a negative test succeeds, stop rollout and identify the grant that matched.

Classify failures precisely. An expired session may prevent authentication. A wrong object name can cause an unexpected response. An unreachable endpoint cannot tell you whether a policy would have allowed the call. Check that your control request reached the intended service before interpreting a denial.

A release reviewer should be able to reconstruct what changed without seeing tokens. Keep redacted decision evidence, the policy version and the rollback owner. Repeat negative cases when a new team requests access to the same bucket.
? Who made a worker request?|The workload session recorded for it|Whoever last deployed the service|Deployment and runtime identities can differ.
? What can a role trust policy help decide?|Who may assume the role|Which subnet routes replies|Trust governs role assumption.
? A read grant and an applicable explicit deny both match. Result?|Denied|Allowed|Explicit denial takes priority.
? Does a boundary alone grant read access?|No|Yes|It limits grants within the simplified model.
? What detects a role with excessive write permissions?|A controlled negative write test|A second successful read|A broad write grant is invisible to a read-only test.
# Trace a connection|AWS • Security groups|https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html
## Separate the two connections
A browser connects to a gateway using HTTPS on TCP port 443. The gateway terminates the connection, interprets the request and starts another connection to a worker listening on 8080. The browser never contacts the worker directly. The two legs can use different ports, protocols and security settings.

Sketch each leg as source, destination, protocol and destination port. A client usually chooses a temporary source port. If the gateway connects from 51422 to 8080, the worker receives a packet addressed to 8080. Allowing inbound 51422 on the worker would target the wrong end. On the return packet the port roles reverse.

A service can be running while the gateway still cannot reach it. Imagine the worker listens only on its loopback interface. A local check succeeds but a remote connection to its private address fails. Check the configured listener address and port alongside the network policy. A reachable port alone also leaves application routing and authentication untested.

Write a handoff note that includes both connection legs. State where encrypted transport ends and whether the second leg needs separate transport protection. A diagram labelled only HTTPS at the edge hides that decision.
> Browser → gateway:443     Gateway → worker:8080
## Choose a narrow source
A security group is a set of allowed traffic rules attached to network interfaces. In this example the gateway and worker are in one AWS virtual network. Only interfaces associated with the gateway group should be able to start a connection to the worker service. Reference the gateway security group in the worker's inbound rule for TCP 8080.

Consider the alternative of allowing every address in the application subnet. A reporting job created in that subnet would then fall within the same source range. Group references let access follow intended membership as addresses change. This creates a governance requirement. Someone who can attach the gateway group can change which clients qualify.

Check every group attached to the worker. AWS combines their allowed rules. A second group permitting the whole subnet can defeat the intended restriction. Adding a narrower rule to the first group will leave that broader grant in place. Record the owner of the broad rule and check legitimate consumers before removing it.

Test the gateway and an unrelated fixture under controlled conditions. Verify the gateway reaches the expected application endpoint. For the fixture, confirm the denied connection was aimed at the correct address. A typo would produce a misleading pass for a negative case.
## Follow a reply through state
A stateful control remembers permitted connections. For an allowed incoming connection to a worker, the worker can send response traffic back under security group connection tracking. You do not need a broad outbound rule solely to permit replies. This matters when reviewing a proposal to open outbound access to every address.

Now suppose the worker sends a notification by opening a separate connection to a queue. The payload may refer to the same order, yet this is a new conversation. Check worker outbound permissions, the queue path and any receiving controls. Application relationships do not define network connection state.

An independent stateless filter along the path can still drop replies. For a paper exercise write the forward ports as 51422 to 8080. Reverse the pair for the reply. A stateless filter on the return path has to account for destination 51422 in this example. Do not generalise that one temporary port into a permanent production range.

To isolate the problem, compare a successful request with a failing one. Keep destination and application version fixed while varying the client group. Record whether a connection was established before debating service permissions.
? Which worker port receives a gateway request from 51422 to 8080?|8080|51422|The receiving port is the destination.
? Local checks pass but the service binds only to loopback. What fails?|Remote access to that listener|Local access to that listener|Loopback serves the local host.
? Which source best expresses gateway membership within this VPC?|The gateway security group|Every subnet member|A group reference follows associated interfaces.
? One attached group allows the whole subnet. Another allows only the gateway. Who qualifies?|The whole subnet|Only the gateway|The allow rules combine.
? Is a new queue connection covered by reply tracking?|No|Yes|It initiates a distinct connection.
# Decide whether to release|AWS • Health checks for Application Load Balancer target groups|https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html
## Define a meaningful probe
A probe is a small repeated request used to infer whether a target should receive traffic. A successful response tells you that the tested path satisfied the configured matcher at that instant. A static health file may prove the web server runs while checkout fails because the worker cannot load its pricing configuration.

Choose a failure that should remove one target. For a store, a missing local price table might make that instance unsafe to use. A readiness endpoint can check whether the current table loaded and return a failure status when it did not. Ensure the expected success status is narrow enough to exclude an error redirect or login page.

Decide what to do about shared failures separately. Every instance might depend on one order store. If a slow query blocks every health request, the probes can increase load precisely when the store needs relief. Keep the probe bounded and observe the shared service independently. A deliberately degraded storefront might still display products while clearly disabling ordering.

Build a small evidence matrix. For a healthy server with missing prices, predict a static check success, readiness failure and checkout failure. If your design predicts three successes, it cannot detect the failure you set out to catch.
## Count consecutive results
A single slow response can be transient. A threshold requires repeated observations before changing state. Assume a previously healthy target and a teaching policy of two consecutive failures to mark unhealthy, then three consecutive successes to restore it. These numbers are chosen for the exercise.

Walk through failure, success, failure, failure. The first failure starts a streak. Success clears it. The third result starts a fresh streak. The fourth completes it. The target becomes unhealthy at observation four. Two successes after that leave recovery incomplete. A third consecutive success restores eligibility in this model.

Choose a larger threshold and brief disturbances cause fewer transitions. The trade-off is that a broken target can remain eligible longer. A shorter interval increases the number of observations and probe requests. Actual detection time depends on when the fault began, response times and how different nodes observe it. Avoid promising an exact outage duration from a threshold alone.

One more operational detail matters. AWS Application Load Balancers can fail open when all registered targets are unhealthy across enabled zones. A health check is therefore a routing signal, never an authorisation boundary. Keep critical validation in the service.
> F S F F → unhealthy     S S S → healthy
## Make a release decision
A team upgrades the receipt worker. All targets report healthy. Two of ten controlled orders receive duplicate receipts. Should the release expand? Define the invariant first. For each accepted order there must be exactly one receipt. The two duplicates violate it even though every network test passes.

Pause the rollout. Record the build identifier, the time window and the affected synthetic order IDs. Compare one successful trace with a duplicate. Two requests might have reached the worker, or one request might have produced two writes. The distinction changes where to investigate. The evidence is insufficient to pick a cause yet.

Use a rollback plan that accounts for state. Sending traffic back to the previous build can prevent further damage while leaving duplicate records in storage. Assign a data owner to reconcile affected records. A safe release decision includes both the traffic action and a separate repair decision.

Before resuming, verify a normal order and a repeated delivery with the same identifier. Check the persisted result rather than relying on a browser message. In your portfolio, describe the broken invariant, the evidence you collected and the remaining uncertainty. That explanation is more valuable than a screenshot of a green dashboard.
? What does a static probe establish?|That path returned the expected response|All orders succeed|Checkout uses additional components.
? Which check spots a missing local price table?|Check the loaded configuration|Return a fixed success|Readiness must observe the relevant state.
? At threshold two, when does F S F F first trigger removal?|Observation four|Observation three|The success resets the first streak.
? Why keep access checks inside the application?|Traffic can still arrive during all-target failure|Health checks enforce identity|Fail-open routing may send traffic to unhealthy targets.
? Does routing back repair old duplicates?|No|Yes|Traffic rollback leaves persisted records to reconcile.
! The branch office sees orders but clients time out. The recorded client is 10.4.7.19.|Inspect the return route to 10.4.7.0/24|Expand the worker role|The request arrived. Permissions cannot supply the missing network path.|The reply arrives after the route correction, but a private receipt is denied.|Review the recorded principal and receipt policy|Revert the route|A service decision now identifies a different layer.
! A replacement worker passes local checks and fails gateway checks.|Compare listener address and incoming port|Change the public DNS name|The gateway already has a target. The local test may only use loopback.|The worker is reachable now. Two receipts appear per order.|Freeze rollout and reconcile order IDs|Lower the healthy threshold|A successful probe does not protect data correctness.
~ Order the review from intended access to validation|Identify the workload role|Specify action and resource|Predict allowed and denied cases|Compare actual decisions|A test needs an expected decision for a named caller.
~ Recover after a bad release|Pause traffic expansion|Capture affected order IDs|Restore the known good worker|Verify and reconcile saved receipts|Capture evidence before replacing workers. Rollback alone leaves old records intact.
$ Review a store opening|Gateway accepts 443. Worker listens on 8080. Billing can read ordinary receipts. Private reads must fail. The last release duplicated two of ten receipts.|Draw the two connections. Produce a caller and permission table. Write a release decision with two recovery checks.|Which observation would still be green during a duplicate write?|Allow only the gateway group to reach the worker port. Test ordinary and private reads separately. Hold rollout until repeated orders produce one receipt each and previous duplicates are reconciled.|Correct endpoints and ports|Positive and negative access evidence|A rollback owner and measurable recovery condition
: Prefix|Fixed leading bits shared by addresses in a range.
: Principal|Identity making a request.
: Listener|A service waiting for connections on an address and port.
: Readiness|A signal that a target can accept its intended workload.
