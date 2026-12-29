SQL & Data Modelling Foundations|Data Engineer|Beginner|Read a spreadsheet with column headings|Reconcile a sales dashboard with the original orders. Explain the difference between missing detail and duplicated revenue.
# Joins and the grain of a report|PostgreSQL • Joins Between Tables|https://www.postgresql.org/docs/current/tutorial-join.html
## Decide what one row represents
An order file lists A at ₹600 and B at ₹400. The item file lists two rows for A and none for B. Before calculating anything, finish the sentence “One row represents …” for each file. Analysts call this the grain. Orders have one row per purchase. Items have one row per purchase line. An order identifier can uniquely identify an order while appearing repeatedly among items.

Write two totals on your reconciliation sheet. The original order count is two. The booked value is ₹1,000. Establish these controls before joining. They are independent facts against which to test a transformation. If you instead calculate the control from the transformed table, the same error may affect both sides.

For each order, count matching lines by hand. A has two and B has zero. An inner join on the order ID emits one result per matching pair. That produces A twice and loses B. A row count check alone passes because two rows still emerge. Summing the repeated order total produces ₹1,200.

For a diagnostic, group the joined rows by order and compare the distinct order set against the source. Missing identifiers and unexpectedly repeated identifiers point to different remedies. Keep a small example like this beside a reporting query. It exercises both failure modes even when the current production batch happens to contain only single-line orders.
> Orders: A 600, B 400     Lines: A pen, A pad
## Keep the missing orders visible
A left join retains every order when orders are on the left. Each matching item generates a row. For an order with no matches, the item columns contain nulls. Our example now has three rows. Summing order amounts at this stage gives ₹1,600. Keeping B solved one problem while leaving multiplication in place.

Instead produce one summary row per order in the item data. Count lines within each group. Join that result to orders so the right side can contribute at most one row per order. If the file is complete, replace a missing count with zero for display. If the feed is late, label it pending. A missing match alone cannot distinguish those business states.

The query below is a self-contained PostgreSQL example. The subquery builds counts before the join. The final output is A, 600, 2 and B, 400, 0. Add a second order worth 600 to test a tempting shortcut. SUM of distinct amounts would collapse different orders with the same price. Deduplicate by a business identifier when justified, never by a coincidental value.
> WITH orders(id,amount) AS (VALUES ('A',600),('B',400)), lines(id) AS (VALUES ('A'),('A')) SELECT o.id,amount,COALESCE(n,0) FROM orders o LEFT JOIN (SELECT id,COUNT(*) n FROM lines GROUP BY id) l ON o.id=l.id ORDER BY o.id;
## Put the filter in the right place
Suppose a manager needs every order and the count of shipped items. One line of A shipped and one is pending. B still has no rows. Filtering the joined table with WHERE status = 'shipped' discards the row for B because a missing status cannot satisfy that test. The query silently changes the population.

Filter the lines inside the summary subquery before grouping. Then left join the smaller summary back to orders. The expected shipped counts are one for A and zero for B, assuming a complete feed. The booked amount remains ₹1,000 because the report still measures all orders.

Write a separate query for the different request “only orders with a shipped item”. Name the populations clearly on the dashboard. Comparing totals between those views without that definition creates unnecessary incident investigations.

For a release checklist include an order with no items, an order with multiple shipped lines, a pending-only order and two orders sharing a price. Reconcile identifiers as well as totals. A report can tie financially while losing customers through offsetting errors.
? Which identifier repeats in the line file?|A|B|A appears once per line.
? What is the raw inner join sum?|1200|1000|Two rows each repeat 600.
? What happens to B in an orders-left join?|It survives with null line fields|It disappears|The left side is preserved.
? Why reject distinct prices as a fix?|Two orders can share a price|Prices must always differ|Price does not identify an order.
? Where should a shipped-only filter go to preserve every order?|Inside the line summary|In a final WHERE on matched status|Pre-filtering preserves the unmatched order population.
! The CFO sees 1200 instead of 1000.|Compare matches by order|Round every amount|Two matches repeat A.|The warehouse confirms the B file is late.|Label B pending|Declare no items sold|Missing input cannot establish a zero.
~ Repair the sales report|Record order controls|Aggregate lines by order|Left join summaries|Compare keys and revenue|A control computed after the join could inherit its defect.
$ Audit a sales report|A 600, B 400 and C 600. Two lines for A, one for C. B is awaiting a feed.|Predict the raw inner total. Produce an order-level report and a reconciliation note.|Track C separately despite its price.|Raw sum 1800. Correct sum 1600. A has two lines, B pending, C one.|Preserves three order IDs|Reconciles both sums|Distinguishes pending from zero
: Grain|What a single row represents.
: Left join|A join preserving the rows of the left input.
