# 99 · Deferred

Out of scope for now. Recorded here so it stops coming back in every planning conversation: each is a real decision, just
not one for now.

## The maintainer's own car — started

Now an active area: [`14-maintainer-car.md`](14-maintainer-car.md), with its design in
[`design/maintainer-car.md`](../design/maintainer-car.md). A complete backup of the CMU first, then persistent SSH, then
customization. What is known about the car stays in `research/MAINTAINER-CAR.md`; no page is written for it.

## Benchmarks of our own on the CMU

- [ ] Small benchmark applications written by us to run on the maintainer's car, of both kinds: **web**, inside the unit's
      Opera, and **native**, as a Wayland client. Asked for by the author as something to weigh later, not now. Belongs to
      the customization phase of [`14`](14-maintainer-car.md).

## Italian

- [ ] Worth doing once the English text is stable. It needs a `locales` key and moves no file. First decide how a safety
      warning and its translation are kept in step (VIS-Q2).

## The ID7 successor

- [ ] A tool to run the tweaks on 74.x without ID7's open doors. Designed in
      [`design/id7-successor.md`](../design/id7-successor.md), with six points to settle before any code. Not before the
      task about the car has begun.

## An offline copy of the site

- [ ] "Save this guide for offline use", network first, with the date of the copy in sight. Paper covers a garage without
      signal, and an old safety text that looks current is a new risk. Worth picking up if readers say that paper is not
      enough. The design is in [`13e`](13e-review-delivery.md) `#11`.

## Hosting the firmware

- [ ] The site hosts nothing. Mazda's server covers North America. For Europe and ADR the one source still alive is a pair of
      Google Drive bundles shared on 124spider.org; every other public folder is dead or empty, and transfer limits on 2.3 GB files stop readers before a takedown does. If this is ever reopened, a
      torrent is the one kind of mirror that does not depend on a host. Whatever is chosen is one row in `links.ts`.

## Smaller things

- [ ] A guide for contributors: how somebody with another car, or with a forum login, can close an open question. The short
      version is on `/reference/open-questions`.
- [ ] A host that resists takedowns (DEL-Q1). The site holds no binaries, so the exposure is low.
- [ ] VitePress 2, after its release.
- [ ] Tell the author of MZD-AIO that `trevelopment.win` changed hands, with an issue on its repository.
