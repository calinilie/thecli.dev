---
title: Who owns a slow accounting system?
company: Visma e-conomic
weight: 2
topic: Reliability
description: At Visma e-conomic, I helped separate the job of responding to incidents from the responsibility for fixing their causes.
---
Our accounting software was getting slower and less reliable. Customers were angry. We had too little visibility into what was going wrong and too little clarity about who had to fix it.

I led platform and infrastructure at Visma e-conomic. I also took turns on call. The question that mattered to me was what happened after the person on call got the system working again.

## Who gets the call?

Our site reliability engineers could handle most operational problems with tooling and automation. Keeping that team on call made financial sense. We could pay a small group to operate the system around the clock.

But the people on call couldn’t know every corner of an accounting product. Some fixes required decisions only the engineers who understood that part of the product could make.

## Who owns the fix?

I assigned responsibility by component. We mapped each endpoint to a component and each component to a team. We improved monitoring and alerting. Each team owned service level objectives for its part of the system, along with the changes needed to meet them.

That left a business decision. What happens when a team has a feature to ship and a reliability problem to fix?

I wrote the business case, found sponsors and worked with leadership to agree on a rule. Reliability came first. The on-call team could restore service, and the product team had the backing to spend time on a lasting fix.

For a different side of life on that team, I wrote about [taking the SRE team to northern Italy for three days](/blog/hanging-out-with-team/).
