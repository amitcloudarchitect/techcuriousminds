API Design & HTTP Foundations|Backend Engineer|Beginner|Read a URL and a JSON object|Design a booking contract that handles lost responses without creating duplicate reservations.
# Design for a lost response|IETF • RFC 9110 HTTP Semantics|https://www.rfc-editor.org/rfc/rfc9110.html
## Model the booking resource
A travel site lets a customer reserve seat 14. Think first about the object a customer will return to. A reservation has a stable identifier, a seat, a traveller reference and a lifecycle. A seat number alone does not identify a reservation across flights or dates. Give each reservation its own address.

A client can request GET /reservations/R7 to retrieve a representation. A representation is the data sent about the resource at this moment. The same address can return a pending state now and a confirmed state later. A lookup should never serve as the instruction to make a purchase. Browsers and intermediaries may repeat safe requests.

For creation, let the server assign an identifier when a client submits a POST to the collection. A successful creation can return 201 with a Location header pointing at the new resource. If acceptance only places work on a queue, use an explicit pending state and give the caller a way to check it. Returning a confirmation message before checking availability creates an obligation the system may be unable to fulfil.

Write down what a retrying client knows. It has the original intent and perhaps the identifier it supplied. If the response was lost, it may have no server identifier at all. This small fact changes the design of retries.
> POST /reservations → 201 Created → Location: /reservations/R7
## Separate effects from responses
A timeout only says the caller stopped waiting. A request could be queued, committed or lost. Consider a sequence where the server reserves the seat, writes R7 and sends a response. The connection closes before delivery. Treating that timeout as proof of failure risks creating a second booking.

An idempotent method has the same intended effect for repeated identical requests as for one. Deleting a resource might return a success first and a missing-resource response later. The resulting absence is consistent. Responses and diagnostic log entries may differ.

A PUT to a client-chosen reservation URI can express replacement of the desired state. That requires a contract in which the client is authorised to choose the identifier and supply the representation. Simply changing the verb on a server that appends a row each time leaves the implementation wrong.

A POST does not carry a general retry guarantee. When designing an operation that supports retries, publish the rules. Include how the client identifies one intent, when the identity expires and how conflicting submissions are handled.
## Give retries a durable identity
Imagine an application-defined request key generated when a customer confirms. Store it with the authenticated account, a description of the requested flight and seat, and the booking outcome. Bind that record to the booking in one atomic operation. Two concurrent attempts must contend for the same unique account and key pair.

On a repeat, compare the payload with the recorded intent. An identical request can return the existing reservation. A different seat under the same key deserves a conflict under this contract. Reusing the key without comparison can accidentally deliver an old result to a customer making a different purchase.

An in-memory list on one server loses its protection when a retry reaches a second instance. Durable shared coordination matters. A separate email or payment service also needs its own replay strategy because a local transaction cannot guarantee delivery to another system.

Test two simultaneous requests, a replay after a restart and a changed seat using the original key. For each, count stored bookings and outbound notifications. Repeating a success message is poor evidence if there are two receipts.
? Which method should retrieve a booking safely?|GET|POST to create|A lookup must not request a new purchase.
? What can a client infer from a timeout?|Outcome unknown|No booking exists|The response may have been lost after commit.
? Must an idempotent operation return identical status codes?|No|Yes|The intended effect is the defining property.
? What should two workers share for retry handling?|A durable uniqueness constraint|Separate in-memory lists|Workers can otherwise both create a booking.
? Same request key, different seat. Which outcome fits this contract?|Conflict|Silent replay|The new payload describes a different intent.
! The browser loses the response after paying.|Look up the original intent|Start a second purchase|The first request may have succeeded.|The record exists but the confirmation email is missing.|Check notification delivery separately|Create another reservation|The email and booking have different effects.
~ Replay a booking|Authenticate caller|Locate account and key|Compare requested seat|Return matching outcome|Scope the lookup before returning an existing result.
$ Specify a replay-safe booking API|Two workers receive key K7 for seat 14. Later the client sends seat 15 with K7.|Write request examples, response decisions and a concurrency invariant.|Consider which fields must be unique across workers.|One account and key pair owns one booking. Replay seat 14 returns it. Seat 15 conflicts.|Stable resource address|Atomic uniqueness|Explicit conflict handling
: Idempotence|Repeating an identical request preserves its intended effect.
: Representation|Data describing a resource at a particular time.
