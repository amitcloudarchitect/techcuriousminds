Cybersecurity & Security Operations Foundations|Security Analyst|Beginner|Familiarity with signing in to workplace applications|Review a contractor access request, specify evidence and handle a revoked device without disrupting unrelated staff.
# Decide access per resource|NIST • SP 800-207 Zero Trust Architecture|https://csrc.nist.gov/pubs/sp/800/207/final
## Identify the resource at risk
A contractor needs yesterday’s aggregate inventory count. A ticket asks for access to the warehouse network. The network contains handheld scanners, supplier records and an export application. Granting reachability across the whole network exposes resources unrelated to the job. Rewrite the ticket as a subject, action, resource and duration.

A better request names the contractor account, read access to a daily summary, a managed device and a contract end date. Include the business owner who can confirm the need. The summary itself deserves inspection. A report labelled aggregate may still include customer identifiers in an export tab.

Zero trust treats network location as insufficient evidence for implicit trust. A request from headquarters still needs an access decision. Likewise a remote employee may be eligible when identity, device evidence and the requested operation meet policy. The network remains useful context alongside other signals.

Draw the smallest path to the report. Mark where identity is verified, where the decision happens and which component blocks an unauthorised request. If a direct route to the underlying data bypasses that component, the diagram reveals a gap to close before release.
> Named contractor → report gateway → daily summary only
## Separate a decision from enforcement
Think of a policy engine as the component deciding whether a subject can perform an operation. A policy enforcement point permits or blocks the interaction. A policy administrator helps translate decisions into connection setup or termination. These are logical responsibilities that may be combined in a deployment.

For the warehouse, evaluate three inputs. Is the contract active? Does the device have a recent compliant status? Is the operation a summary read? Our example policy requires all three. A valid login with a stale device record fails that rule even if the device was compliant last month.

Decide how to handle missing evidence before an outage occurs. For sensitive exports pause access and provide a support route when posture cannot be checked. If a low-risk public status page needs different availability, give it a separate policy. Never silently treat an unknown device as compliant.

Capture a trace identifier and a reason category with the decision. Limit logs to what the review needs. Raw login secrets and report contents create additional exposure. Check a disallowed operation through the application and verify the enforcement point actually blocked it.
## Respond to a change in trust
A managed laptop is reported lost during an active session. Waiting for the next password prompt can leave the report available. Identify the device, affected sessions and time of the report. Follow the organisation's authorised incident process to revoke the affected access and request a fresh policy decision.

Compare the time the loss was recorded with the time the enforcement point stopped serving requests. A console showing a policy update is only evidence of configuration. Use a controlled test session to verify enforcement and check that a different authorised device still works. This measures the impact of containment.

Review access records for the relevant period. A successful download establishes delivery to a session. It cannot by itself prove who read the document. Document confirmed facts separately from unresolved questions and route possible disclosure to the responsible team.

Restore access through a replacement device only after validating ownership, current posture and business need. Record who approved restoration. Retain a short timeline of detection, decision, enforcement and recovery for the next exercise.
? Which grant fits the contractor task?|Read daily inventory totals|Access the entire warehouse network|The task only requires the summary.
? Does an office network prove entitlement?|No|Yes|Location alone cannot establish authorisation.
? Which component blocks a disallowed request?|Enforcement point|Report author|The enforcement point controls the interaction.
? Does an old posture record meet a fresh-evidence rule?|No|Yes|Compliance must be current under this policy.
? What proves the revoked session lost access?|A controlled denial at the enforcement point|A saved policy edit|Configuration alone cannot show execution.
! A contractor asks for supplier details as well.|Request a separate owner decision|Expand the summary role for everyone|The new resource has a different purpose.|A support log shows the full report.|Limit logged fields and follow incident policy|Copy the log to the whole team|The log itself may expose protected data.
~ Contain a lost laptop|Identify affected sessions|Revoke device access|Confirm enforcement|Approve a compliant replacement|Recovery follows verification of containment.
$ Draft an access review|One contractor, one managed device, one summary and a seven-day contract.|Define conditions, a denied export test and a revocation drill.|Give the reviewer an observable outcome.|Permit summary reads only during contract with fresh device evidence. Reject detailed export. Verify session denial on loss while another authorised device remains usable.|Scoped resources|Explicit evidence freshness|Verified containment
: Posture|Evidence about a device’s current security condition.
: Enforcement point|Component controlling access to the resource.
