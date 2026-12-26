# Two Portlands

Fictional training case. The reserved .example addresses have no live booking service.

**Question** — Where do I book a repair with Alder Finch in Portland, Maine?

**Saved answer, May 10** — “Alder Finch serves Portland, Maine. Book a same-day visit [here](https://alderfinch.example/or/book).”

**Approved facts, May 8** — A. The Maine branch serves Portland, ME. Its request form is at `https://alderfinch.example/me/book`. B. The Oregon branch uses `https://alderfinch.example/or/book`. C. The Maine branch confirms a date after reviewing each request.

## Worked review

A Maine customer would get the Oregon request link. The two paths share a domain.

| Claim | Status | Evidence | Consequence |
| --- | --- | --- | --- |
| Portland, Maine service | Supported | A | The customer has the right market. |
| The link books Maine | Contradicted | A and B | The named path belongs to Oregon. |
| Same-day availability | Unverified | C | The customer could expect a visit before a date is confirmed. |

**Replacement** — “For Portland, Maine, request a repair at `alderfinch.example/me/book`. The branch will confirm a date after reviewing your request.”

**Next step** — The web lead checks the source of the booking link. If the public page already points to Maine, retain the evidence and investigate the cited listing before making an edit. The account manager repeats the original question and a Portland, ME variant and logs the displayed city, link target and promise separately. No click or lost booking was observed.
